# Lindy

> *"Dual-boot made simple. One click to sync your Windows and Linux folders."*

**A desktop application for managing Linux filesystem mounts with automatic Windows partition detection and folder mapping.**

> Building this in the open — if it saves you time, a star helps others find it.
> Found a bug, or have an idea? [Open an issue](https://github.com/ziuus/lindy/issues).
> Questions and ideas? Say hello in [Discussions](https://github.com/ziuus/lindy/discussions).
> Bug reports with your dual-boot setup help most.

---

## Overview

Lindy simplifies filesystem mount management for Linux users in dual-boot environments, making it easy to access Windows partitions and user folders.

## Key Features

### 🚀 Smart Auto-Map
**One-click Windows partition detection and folder mapping**

- Automatically scans for Windows partitions (NTFS/exFAT)
- Detects Windows usernames and folder structures
- Creates complete folder mappings without manual configuration
- Secure mounting with proper permissions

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

Use the [official Lindy releases](https://github.com/ziuus/lindy/releases), not the repository's archived installer folder.

**Package availability (checked 25 December 2026):** the latest published tag is [v0.1.3](https://github.com/ziuus/lindy/releases/tag/v0.1.3), which has no attached installer packages. GitHub's generated source archives are not installers.

The newest published release with attached Linux x86-64 packages is [v0.1.2](https://github.com/ziuus/lindy/releases/tag/v0.1.2). These are older builds, not v0.1.3:

| Format | Architecture | Archived package |
|--------|--------------|------------------|
| DEB | amd64 | [lindy_0.1.2_amd64.deb](https://github.com/ziuus/lindy/releases/download/v0.1.2/lindy_0.1.2_amd64.deb) |
| RPM | x86_64 | [lindy-0.1.2-1.x86_64.rpm](https://github.com/ziuus/lindy/releases/download/v0.1.2/lindy-0.1.2-1.x86_64.rpm) |
| AppImage | amd64 | [lindy_0.1.2_amd64.AppImage](https://github.com/ziuus/lindy/releases/download/v0.1.2/lindy_0.1.2_amd64.AppImage) |

Earlier releases remain in the release history. The repository's `docs/Installers/` files are v0.1.0 archives, preserved for history rather than recommended as current downloads. No ARM or Windows installer has been verified.

**Safety:** these package listings were checked against release metadata, not installed or tested on physical disks. Lindy can change Linux mount configuration. Package availability alone is not a safety or compatibility endorsement. Keep important data backed up; use an isolated test system for mount changes until recovery and compatibility testing is complete.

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
