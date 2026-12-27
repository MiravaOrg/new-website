---
title: "Pop!_OS"
description: "Pop!_OS can use Mirava to test and rank Ubuntu mirrors, but no Mirava tool switches Pop’s repositories."
---

Pop!\_OS can use Mirava to test and rank Ubuntu mirrors, but no Mirava tool switches Pop’s repositories: the switch is a manual edit of `system.sources`, shown below.

## 1. Introduction

Pop!\_OS is built on Ubuntu and installs software with APT. Its Ubuntu packages come from System76’s copy of the Ubuntu archive, configured in `/etc/apt/sources.list.d/system.sources` (deb822 format). Pop-specific packages come from `pop-os-release.sources` and `pop-os-apps.sources`; no Mirava mirror carries those, so they stay on System76’s servers.

Why the automatic switches do not work here:

- `mirava set ubuntu` passes its distro check (`ID_LIKE` contains `ubuntu`) and writes `/etc/apt/sources.list.d/mirava.sources`, but it only disables a file named `ubuntu.sources`, which Pop does not have. `system.sources` stays active, so APT keeps using both, and the mirror line carries only `main`. Do not use it on Pop!\_OS.
- `check_mirrors.sh` benchmarks Ubuntu mirrors for Pop’s codename and then refuses to apply: `Detected 'pop' is a derivative/unsupported auto-apply target`.

## 2. Supported versions and architectures

| Item | Pop!\_OS 22.04 and 24.04, x86\_64 | ARM64 builds |
| --- | --- | --- |
| mirava CLI binary | Yes (amd64) | Yes (arm64) |
| Test the Ubuntu base with `mirava ubuntu ...` | Yes | Yes, with `-a arm64`; ARM64 Ubuntu packages live in `ubuntu-ports` |
| Benchmark with `check_mirrors.sh` | Yes | Yes |
| Automatic switch | No | No |

Pop’s `/etc/os-release` uses the Ubuntu codename (`jammy` or `noble`), so you can use it directly with `-r`.

## 3. Install Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

On ARM64, use `mirava-linux-arm64.tar.gz` in the second and fifth lines. The checksum step must print `OK`.

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output on Pop!\_OS 24.04:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              pop
Version:            24.04
Codename:           noble
Package manager:    apt-get
Repository family:  Ubuntu
Auto-apply backend: no
```

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Ubuntu$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
MIRROR=https://mirror.shatel.ir
```

The first command lists the 60 Ubuntu entries; the second saves the host you want to try. Most mirrors serve Ubuntu at `<host>/ubuntu/`.

## 6. Test mirror availability

```bash
mirava ubuntu status "$MIRROR/ubuntu/"
```

Expected output:

```
Status: ✅ OK
URL: https://mirror.shatel.ir/ubuntu/
Test Path: https://mirror.shatel.ir/ubuntu/dists/noble/InRelease
Status Code: 200
```

A failure prints `Error: request to ... failed: invalid mirror`.

## 7. Test download speed

```bash
mirava ubuntu speed "$MIRROR/ubuntu/" -t 15
~/Mirava/check_mirrors.sh --fastest Ubuntu
```

The CLI prints `Speed: <n> MB/s`; the script prints a ranked table in Mbps and then asks `Apply ...? [y/N]`. Answer `N`; answering `y` only produces the derivative error.

## 8. Check package availability

```bash
mirava ubuntu package "$MIRROR/ubuntu/" curl -r noble -c main
```

Expected output:

```
Status: ✅ EXISTS
URL: https://mirror.shatel.ir/ubuntu/
Package: curl
Version: 8.5.0-2ubuntu10.6
```

Use `-r jammy` on Pop!\_OS 22.04. Pop’s own packages (for example `pop-shop`) are not on Mirava mirrors.

## 9. Configure APT to use the mirror (manual)

No Mirava command does this step on Pop!\_OS. Back up, look at the current address, then replace it:

```bash
sudo cp -a /etc/apt/sources.list.d/system.sources /root/system.sources.bak
grep URIs /etc/apt/sources.list.d/system.sources
```

The `grep` usually prints `URIs: http://apt.pop-os.org/ubuntu`. Replace that address with your mirror:

```bash
sudo sed -i -E "s#^URIs: .*#URIs: $MIRROR/ubuntu/#" /etc/apt/sources.list.d/system.sources
```

This changes only `system.sources`; the Pop release and apps repositories keep their own files.

## 10. Verify the new configuration

```bash
sudo apt update
```

The `Hit:` lines for `noble`, `noble-security`, `noble-updates` and `noble-backports` should show your mirror. Lines for `apt.pop-os.org/release` remain, which is expected.

## 11. Restore the original configuration

```bash
sudo cp -a /root/system.sources.bak /etc/apt/sources.list.d/system.sources
sudo apt update
```

If `mirava set ubuntu` was run on this machine before, also run `sudo mirava reset ubuntu`, which removes `mirava.sources` and restores `/etc/apt/sources.list` from its backup.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `W: Target Packages ... is configured multiple times` | `mirava set ubuntu` was run alongside `system.sources` | `sudo mirava reset ubuntu` |
| `Detected 'pop' is a derivative/unsupported auto-apply target` | You answered `y` in the script | Expected; nothing changed |
| `E: The repository ... does not have a Release file` | Wrong path after the edit | Restore the backup and retest with `status` |
| `Failed to fetch http://apt.pop-os.org/release/...` | System76’s servers unreachable | No Mirava mirror covers them; retry later |
| `sudo: mirava: command not found` | sudo path | `sudo "$(command -v mirava)" ...` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page.
