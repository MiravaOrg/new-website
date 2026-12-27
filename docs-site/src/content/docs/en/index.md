---
title: "Mirava cross-platform handbook"
description: "Step-by-step Mirava guides for every operating system: install the CLI, test mirrors in Iran, switch your package manager and undo the change."
---

Updated December 22, 2026

## How to use this handbook

Open the guide for your operating system (listed below) and follow it top to bottom. Every guide covers installing the CLI, finding and testing mirrors, switching the system package manager, verifying and undoing the change, and troubleshooting, with commands for that system only. Systems that behave the same share one guide (Rocky Linux and AlmaLinux, Windows 10 and 11, Apple Silicon and Intel Macs), and the language and container tools that work alike everywhere have one shared page. Support claims come from reading the official source code in the [MiravaOrg](https://github.com/MiravaOrg) GitHub organization, not from marketing text.

Mirava is a curated list of package mirrors hosted in Iran, plus two official tools that test those mirrors and switch your system to them. The two tools cover different ground, and most guides use both.

| Tool | What it is | Runs on | Can change system config for |
| --- | --- | --- | --- |
| [mirava CLI](https://github.com/MiravaOrg/mirava-cli) (`mirava`) v0.3.3, core v0.4.6 | Go binary that tests a mirror (status, package, speed) and switches a tool to it (set, get, reset) | Linux, macOS, Windows on x86\_64 and ARM64 | APT on Ubuntu and Debian, Pacman on Arch, npm, pip, Go, Cargo, Composer, Docker (Linux) |
| [check\_mirrors.sh](https://github.com/MiravaOrg/Mirava) v3.4.1 | Bash script that reads the mirror list, benchmarks every candidate for your distro and can apply the fastest one | Linux only | APT (Ubuntu, Debian), DNF/YUM (Fedora, Rocky, AlmaLinux, CentOS), Pacman (Arch, Manjaro), APK (Alpine), Zypper (openSUSE) |
| [mirrors\_list.yaml](https://github.com/MiravaOrg/Mirava/blob/main/mirrors_list.yaml) | The mirror list itself: 100 entries, each with a URL and the package types it serves | Read it anywhere, or browse [miravaorg.ir](https://miravaorg.ir) | Nothing; it is data |

Three rules apply to every guide:

1. **Test before you switch.** Every guide runs `status`, `package` and `speed` against a mirror before it changes any configuration.
2. **Back up by hand first.** The CLI’s own backup is overwritten if you run `set` twice (see each guide), so every guide makes its own copy before any change.
3. **Use a real repository URL.** Several list entries point to a documentation page (for example `https://liara.ir/mirrors`), not to a repository. Open the page, copy the repository address, and confirm it with `status`.

Commands in this handbook were read from the source at mirava-cli commit c8238e2 (11 Dec 2026), mirava-core v0.4.6 and Mirava v3.4.1. Expected outputs are the exact lines the source prints; speeds, versions and status codes will differ on your machine.

## Pick your guide

| Family | Package manager | Guides |
| --- | --- | --- |
| Debian and Ubuntu family | APT | [Ubuntu](/docs/en/linux/ubuntu/) · [Debian](/docs/en/linux/debian/) · [Linux Mint](/docs/en/linux/linux-mint/) · [Pop!\_OS](/docs/en/linux/pop-os/) · [Kali Linux](/docs/en/linux/kali/) |
| Arch family | Pacman | [Arch Linux](/docs/en/linux/arch/) · [Manjaro](/docs/en/linux/manjaro/) · [EndeavourOS](/docs/en/linux/endeavouros/) |
| Red Hat family | DNF | [Fedora](/docs/en/linux/fedora/) · [RHEL](/docs/en/linux/rhel/) · [Rocky Linux and AlmaLinux](/docs/en/linux/rocky-almalinux/) |
| Other Linux | Zypper, APK, Portage, Nix | [openSUSE](/docs/en/linux/opensuse/) · [Alpine Linux](/docs/en/linux/alpine/) · [Gentoo](/docs/en/linux/gentoo/) · [NixOS](/docs/en/linux/nixos/) |
| ARM boards | Depends on the distribution | [Linux on ARM](/docs/en/linux/arm/) |
| Windows | Winget, Chocolatey (not supported) | [Windows 10 and 11](/docs/en/desktop/windows/) · [Windows Server](/docs/en/desktop/windows-server/) |
| macOS | Homebrew (not supported) | [macOS (Apple Silicon and Intel)](/docs/en/desktop/macos/) |
| FreeBSD | pkg (manual only) | [FreeBSD](/docs/en/desktop/freebsd/) |
| Every system | npm, pip, Go, Cargo, Composer, Docker | [Language and container tools](/docs/en/language-tools/) |

The support matrix below says how far Mirava’s tools go on each system.

## Verified support matrix

Nine Linux distributions can have their system package manager switched by an official Mirava tool; every other system can still use the CLI to test mirrors and to switch language package managers. “Test” means `status`, `package` and `speed`; “switch” means a Mirava command rewrites the package manager’s configuration.

| System | Native package manager | Install mirava CLI | Test native repo with CLI | Switch native repo with CLI | Switch native repo with check\_mirrors.sh | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Ubuntu (x86\_64) | APT | Yes | Yes (`mirava ubuntu`) | Partial: `main` only, release pocket only | Yes, full (all pockets and components) | Supported |
| Ubuntu (ARM64) | APT (ubuntu-ports) | Yes | Yes | No: writes `/ubuntu`, ARM64 needs `/ubuntu-ports` | Yes (probes `ubuntu-ports`) | Supported via script |
| Debian | APT | Yes | Yes (`mirava debian`) | Partial: `main` only, no updates or security | Yes, full | Supported |
| Linux Mint | APT | Yes | Ubuntu base only | No: writes Mint’s codename, apt fails | Benchmark only | Test only |
| Pop!\_OS | APT | Yes | Ubuntu base only | No: leaves `system.sources` active | Benchmark only | Test only |
| Kali Linux | APT | Yes | No: status probes Debian suites only | No: breaks sources | Benchmark only (of Debian, not Kali) | Unsupported |
| Arch Linux (x86\_64) | Pacman | Yes | Yes (`mirava pacman`) | Yes, replaces the whole mirrorlist | Yes, keeps fallbacks | Supported |
| Manjaro | Pacman | Yes | No: Manjaro layout differs | No: writes the Arch layout | Yes (branch-aware) | Supported via script |
| EndeavourOS | Pacman | Yes | Arch repos only | Arch repos only | Benchmark only | Partial |
| Fedora | DNF | Yes | No (`yum`/`dnf` not implemented in core) | No | Yes | Supported via script |
| RHEL | DNF | Yes | No | No | No (detected as a derivative) | Unsupported |
| Rocky Linux, AlmaLinux | DNF | Yes | No | No | Yes | Supported via script |
| openSUSE Leap, Tumbleweed | Zypper | Yes | No | No | Yes | Supported via script |
| Alpine Linux | APK | Yes (static binary) | No | No | Yes | Supported via script |
| Gentoo | Portage | Yes | No | No | No | Unsupported |
| NixOS | Nix | Yes | No | No | No | Unsupported |
| Windows 10, 11, Server | Winget, Chocolatey | Yes (x64, ARM64) | No | No | No (Linux only) | Language tools only |
| macOS (Apple Silicon, Intel) | Homebrew | Yes | No | No | No (Linux only) | Language tools only |
| FreeBSD | pkg | Build from source only | No | No | No | Language tools only, unverified at run time |

Language and container tools are the same on every system where the CLI runs: npm, pip, Go modules, Cargo and Composer can be tested and switched everywhere; Docker can be switched on Linux only. See the [Language and container tools](/docs/en/language-tools/) page.

### How the native package managers differ

| Package manager | Used by | Mirror configuration lives in | Refresh command | How a mirror URL is shaped |
| --- | --- | --- | --- | --- |
| APT | Ubuntu, Debian, Mint, Pop!\_OS, Kali | `/etc/apt/sources.list` (classic) or `/etc/apt/sources.list.d/*.sources` (deb822, Ubuntu 24.04+, Debian 13+) | `sudo apt update` | `<host>/ubuntu` or `<host>/debian`, with `dists/<codename>/` under it |
| Pacman | Arch, Manjaro, EndeavourOS | `/etc/pacman.d/mirrorlist` | `sudo pacman -Syu` (never `-Sy` alone) | Arch: `<host>/archlinux/$repo/os/$arch`; Manjaro: `<host>/manjaro/<branch>/$repo/$arch` |
| DNF | Fedora, RHEL, Rocky, AlmaLinux | `/etc/yum.repos.d/*.repo` | `sudo dnf makecache --refresh` | Fedora: `<host>/fedora/linux/releases/<ver>/Everything/<arch>/os`; Rocky and Alma: `<host>/<distro>/<major>/BaseOS/<arch>/os` |
| Zypper | openSUSE | `/etc/zypp/repos.d/*.repo` | `sudo zypper refresh` | `<host>/opensuse/distribution/leap/<ver>/repo/oss` or `<host>/opensuse/tumbleweed/repo/oss` |
| APK | Alpine | `/etc/apk/repositories` | `sudo apk update` | `<host>/alpine/<branch>/main` |
| Portage | Gentoo | `GENTOO_MIRRORS` in `/etc/portage/make.conf` | `emerge --sync` | `<host>/gentoo` |
| Nix | NixOS | `nix.settings.substituters` in `/etc/nixos/configuration.nix` | `nixos-rebuild switch` | A binary cache URL |
| Homebrew | macOS | `HOMEBREW_*` environment variables | `brew update` | Not offered by any Mirava mirror |
| Winget, Chocolatey | Windows | Winget sources, Chocolatey sources | `winget source update` | Not offered by any Mirava mirror |
| pkg | FreeBSD | `/usr/local/etc/pkg/repos/*.conf` | `pkg update -f` | `<host>/freebsd-pkg/${ABI}/latest` style; check the mirror |

### Root, sudo and the mirava binary

Testing needs no privileges. Changing system files does:

- `mirava set` and `mirava reset` for `ubuntu`, `debian`, `pacman` and `docker` write under `/etc` and refuse to run unless the process is root (`writing ... requires root; re-run with sudo`).
- `mirava set` for `npm`, `pypi`, `go`, `cargo` and `composer` writes to your own user config. Do not use sudo for these, or the change lands in root’s config instead of yours.
- `check_mirrors.sh` calls `sudo` or `doas` itself when it needs to, so run it as your normal user.
- On Fedora, RHEL, Rocky and AlmaLinux, sudo’s `secure_path` leaves out `/usr/local/bin`, so `sudo mirava` prints `command not found`. Use `sudo "$(command -v mirava)" ...` there, and on any system where you see that error.

### Immutable and image-based systems

Immutable systems keep the OS read-only and change it through image tools, so mirror changes need special care:

- **Fedora Silverblue, Kinoite, CoreOS:** rpm-ostree reads `/etc/yum.repos.d/`, which stays writable. Mirava does not detect rpm-ostree; configure the repo by hand as shown in the Fedora guide.
- **openSUSE MicroOS, Aeon, Kalpa:** `check_mirrors.sh` treats them as openSUSE and writes `/etc/zypp/repos.d/mirava.repo`, which works because `/etc` is writable. Install packages afterwards with `sudo transactional-update pkg install <name>`.
- **NixOS:** configuration is declarative; Mirava has no Nix support. See the NixOS guide.
- **Ubuntu Core, SteamOS, Endless OS:** packages come from snaps, Flatpak or images; no Mirava tool applies.

### Mirror URL rule for the CLI

The CLI takes the repository URL, not the mirror’s home page, with one exception:

- `mirava ubuntu status`, `package` and `speed` take the Ubuntu archive itself, for example `https://mirror.example.ir/ubuntu/`.
- `mirava set ubuntu` and `mirava set debian` take the **host only** (`https://mirror.example.ir`) and append `/ubuntu` or `/debian` themselves. Their built-in check probes the host without that suffix, so it fails on almost every mirror. The Ubuntu and Debian guides show the safe pattern: verify the full URL with `status`, then run `set` with `--force`.
- A URL without `http://` or `https://` is treated as `https://`.

## Language and container tools

npm, pip, Go modules, Cargo, Composer and Docker work the same way on every system where the CLI runs, so they are explained once, in the [Language and container tools](/docs/en/language-tools/) page: what each `set` changes, how to back up, verify and restore, where each tool stores its setting on Linux, macOS and Windows, and the notes that apply to particular systems. The OS guides link there instead of repeating it.

## Unsupported package managers and sources

No official Mirava tool configures the package managers below; the guides that mention them give manual steps, marked as manual, so you know Mirava is not doing the work.

| Package manager or source | Status in Mirava | Evidence |
| --- | --- | --- |
| DNF, YUM (testing) | Not implemented in the CLI or core; switching works only through `check_mirrors.sh` | Core README lists `yum`, `dnf` as “not implemented yet” |
| Zypper, APK (testing) | Not in the CLI; switching works only through `check_mirrors.sh` | No `zypper` or `apk` command in mirava-cli |
| Portage (Gentoo) | Unsupported by both tools | Neither tool detects `emerge` |
| Nix (NixOS) | Unsupported by both tools; no Nix caches in the mirror list | Neither tool detects `nix` |
| Homebrew | Unsupported; no Homebrew mirrors in the list | No `brew` command; zero list entries tagged Homebrew |
| Winget, Chocolatey, Scoop | Unsupported | No Windows package manager command |
| FreeBSD pkg | Unsupported; four list entries carry FreeBSD files | No `pkg` command, no FreeBSD release binary |
| NuGet | Unsupported (listed as “not implemented yet”); mirrors exist in the list | Core README |
| Maven, Gradle, Yarn, Terraform, CRAN | Unsupported by the tools; mirrors exist in the list | No matching CLI command |
| Cargo mirrors | The CLI supports Cargo, but the list has no Cargo mirrors | Zero list entries tagged Cargo |
| Snap, Flatpak, AUR helpers | Unsupported | Not referenced in any Mirava tool |
| Arch Linux ARM, Manjaro and Kali repos in the CLI | Unsupported by the CLI’s `pacman` and `debian` commands | Status probes only `x86_64` Arch paths and Debian suite names |

The interactive [mirava-tui](https://github.com/MiravaOrg/mirava-tui) (`pip install mirava-tui`) also checks reachability and package availability, but it installs a command also named `mirava`. If both are installed, whichever comes first on your `PATH` wins; check with `mirava` (the CLI prints `mirava cli version 0.3.3 -- Core version v0.4.6`).

## Sources and how this was verified

- [mirava-cli](https://github.com/miravaOrg/mirava-cli), release v0.3.3 (same code as main at commit c8238e2, 11 December 2026)
- [mirava-core](https://github.com/miravaOrg/mirava-core) v0.4.6, the library the CLI uses
- [Mirava](https://github.com/MiravaOrg/Mirava): check\_mirrors.sh v3.4.1 and mirrors\_list.yaml (100 mirrors)
- [miravaorg.ir](https://miravaorg.ir), the public mirror list

Every support claim comes from reading that source code. Expected outputs are copied from the messages the code prints. The tools were not run on each operating system for this handbook: FreeBSD, 32-bit ARM and RISC-V builds were compiled but not run. If something you see differs from a guide, the source code wins; please report the difference in the [Mirava repository](https://github.com/MiravaOrg/Mirava/issues).
