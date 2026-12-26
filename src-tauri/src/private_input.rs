//! Private files supplying data and scripts to the existing privileged boundary.
//! This deliberately does not implement or authorize any mount operation.

use std::fs::{self, OpenOptions};
use std::io::{self, Write};
use std::os::unix::fs::{OpenOptionsExt, PermissionsExt};
use std::path::{Path, PathBuf};

pub(crate) struct PrivateInput {
    _directory: tempfile::TempDir,
    path: PathBuf,
}

impl PrivateInput {
    pub(crate) fn new(bytes: &[u8]) -> io::Result<Self> {
        // /tmp is the system temporary directory. Do not accept caller input
        // or TMPDIR for a path later consumed by elevated shell commands.
        let directory = tempfile::Builder::new()
            .prefix("lindy-input-")
            .tempdir_in("/tmp")?;
        fs::set_permissions(directory.path(), fs::Permissions::from_mode(0o700))?;
        let path = directory.path().join("input");
        let mut file = OpenOptions::new()
            .write(true)
            .create_new(true)
            .mode(0o600)
            .open(&path)?;
        file.set_permissions(fs::Permissions::from_mode(0o600))?;
        file.write_all(bytes)?;
        file.sync_all()?;
        Ok(Self {
            _directory: directory,
            path,
        })
    }

    pub(crate) fn path(&self) -> &Path {
        &self.path
    }
}

pub(crate) fn validate_block_id(id: &str) -> Result<(), String> {
    if id.is_empty()
        || id.len() > 64
        || !id.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
    {
        return Err("Invalid mapping ID: use 1–64 ASCII letters, digits, hyphens or underscores.".into());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn private_input_exact_bytes_modes_and_cleanup() {
        let bytes = b"inert test fixture\n";
        let (path, parent) = {
            let input = PrivateInput::new(bytes).expect("private fixture");
            let path = input.path().to_path_buf();
            let parent = path.parent().unwrap().to_path_buf();
            assert_eq!(fs::read(&path).unwrap(), bytes);
            assert_eq!(fs::metadata(&path).unwrap().permissions().mode() & 0o777, 0o600);
            assert_eq!(fs::metadata(&parent).unwrap().permissions().mode() & 0o777, 0o700);
            assert!(fs::symlink_metadata(&path).unwrap().file_type().is_file());
            (path, parent)
        };
        assert!(!path.exists());
        assert!(!parent.exists());
    }

    #[test]
    fn concurrent_inputs_do_not_alias_each_other() {
        let first = PrivateInput::new(b"first").unwrap();
        let second = PrivateInput::new(b"second").unwrap();
        assert_ne!(first.path(), second.path());
        assert_eq!(fs::read(first.path()).unwrap(), b"first");
        assert_eq!(fs::read(second.path()).unwrap(), b"second");
        let second_path = second.path().to_owned();
        drop(first);
        assert_eq!(fs::read(second_path).unwrap(), b"second");
    }

    #[test]
    fn mapping_ids_are_single_safe_components() {
        for valid in ["abc123", "old_Mapping-2", "x"] {
            assert!(validate_block_id(valid).is_ok());
        }
        for invalid in ["", ".", "..", "a/b", "a b", "a\nb", "a'b", "a;b", "a$z", "é"] {
            assert!(validate_block_id(invalid).is_err());
        }
        assert!(validate_block_id(&"a".repeat(64)).is_ok());
        assert!(validate_block_id(&"a".repeat(65)).is_err());
    }
}
