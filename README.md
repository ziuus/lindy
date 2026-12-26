# Lindy

> *"Dual-boot made simple. Map Windows profile folders into your Linux desktop."*

**A desktop application for managing Linux filesystem mounts with automatic Windows partition detection and folder mapping.**

> Building this in the open — if it saves you time, a star helps others find it.
> Found a bug, or have an idea? [Open an issue](https://github.com/ziuus/lindy/issues).
> Questions and ideas? Say hello in [Discussions](https://github.com/ziuus/lindy/discussions).
> Bug reports with your dual-boot setup help most.

---

## Overview

Lindy helps Linux users in dual-boot environments access Windows profile folders through filesystem and bind mounts. It does not copy files, keep separate copies synchronized, or provide a backup. Mounted folders expose the same underlying files.

## Key Features

### 🚀 Smart Auto-Map
**One-click Windows partition detection and folder mapping**

- Automatically scans for Windows partitions (NTFS/exFAT)
- Detects Windows usernames and folder structures
- Creates complete folder mappings without manual configuration
- Mount configuration requiring appropriate permissions and careful review

### ⚙️ Manual Auto-Map
**Custom control for advanced users**

- Specify custom mount points and paths
- Manual Windows username override
- Choose specific folders to map

### 📁 Supported Folder Mappings

| Linux Folder | Windows Folder |
|--------------|----------------|
| Desktop | Desktop |
| Documents | Documents |
| Downloads | Downloads |
| Pictures | Pictures |
| Music | Music |
| Videos | Videos |


## Installation

**Safety status:** package availability is not a safety or compatibility endorsement. Lindy can change persistent Linux mount configuration. Recovery and compatibility tests remain incomplete; do not apply mount changes on important data. The private-input regression tests only verify temporary-file handling and mapping IDs, not authorization, fstab transaction correctness, mount safety, or data recovery. Keep independent backups and use only an isolated test system for evaluation.

See the [official Lindy release history](https://github.com/ziuus/lindy/releases) for archival package metadata; no current installer is recommended pending safety testing.

**Package availability (checked 25 December 2026):** the latest published tag is [v0.1.3](https://github.com/ziuus/lindy/releases/tag/v0.1.3), which has no attached installer packages. GitHub's generated source archives are not installers.

The newest published release with attached Linux x86-64 packages is [v0.1.2](https://github.com/ziuus/lindy/releases/tag/v0.1.2). The following older builds are listed for historical reference only, not recommended downloads:

| Format | Architecture | Archived package |
|--------|--------------|------------------|
| DEB | amd64 | `lindy_0.1.2_amd64.deb` |
| RPM | x86_64 | `lindy-0.1.2-1.x86_64.rpm` |
| AppImage | amd64 | `lindy_0.1.2_amd64.AppImage` |

Earlier releases remain in the release history. The repository's `docs/Installers/` files are v0.1.0 archives, preserved for history rather than recommended as current downloads. No ARM or Windows installer has been verified.

These package listings were checked against release metadata, not installed or tested on physical disks.

## System Requirements

- Linux desktop distribution
- **Dependencies**: `psmisc` (for fuser) and `polkit` (for pkexec)
- Windows partition (NTFS/exFAT) for dual-boot scenarios

## Development

### Prerequisites
- Node.js 18+ with pnpm
- Rust toolchain (latest stable)
- Tauri CLI

### Setup
```bash
# Install dependencies
pnpm install

# Development server
pnpm dev

# Build application
pnpm build
```

## License

This project is licensed under the MIT License.

---

*Lindy: Simplifying Linux mount management for the modern desktop user.*
