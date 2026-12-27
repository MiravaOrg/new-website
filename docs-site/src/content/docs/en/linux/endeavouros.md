---
title: "EndeavourOS"
description: "EndeavourOS is partly supported: it uses the Arch repositories, so the mirava CLI can test Arch mirrors and switch the Arch part of Pacman, while EndeavourOS’s…"
---

EndeavourOS is partly supported: it uses the Arch repositories, so the mirava CLI can test Arch mirrors and switch the Arch part of Pacman, while EndeavourOS’s own small repository stays on its own mirrors.

## 1. Introduction

EndeavourOS is Arch with a few extra packages. Pacman reads two mirror files:

- `/etc/pacman.d/mirrorlist` for the Arch repos (`core`, `extra`, `multilib`), in the Arch layout. Mirava can switch this one.
- `/etc/pacman.d/endeavouros-mirrorlist` for the `endeavouros` repo. No Mirava mirror carries it, so leave it alone.

What Mirava does here, from source:

- **`mirava set pacman`** works: it checks that `/etc/pacman.d` exists, verifies the mirror, replaces `mirrorlist` with one Arch server, and runs `pacman -Sy`.
- **`check_mirrors.sh`** recognizes EndeavourOS as an Arch derivative, benchmarks Arch mirrors, and refuses to apply (`Detected 'endeavouros' is a derivative/unsupported auto-apply target`).

## 2. Supported versions and architectures

| Item | x86\_64 | ARM |
| --- | --- | --- |
| mirava CLI binary | Yes | Yes (arm64) |
| `mirava pacman status`, `package`, `speed` | Yes, for Arch mirrors | No |
| `mirava set pacman` | Yes, Arch repos only | No |
| `check_mirrors.sh` | Benchmark only | No |

EndeavourOS is rolling. Its ARM edition uses Arch Linux ARM and is not supported.

## 3. Install Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
sudo pacman -S --needed git python
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

The checksum step must print `mirava-linux-amd64.tar.gz: OK`.

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              endeavouros
Version:            unknown
Codename:           unknown
Package manager:    pacman
Repository family:  Arch Linux
Auto-apply backend: no
```

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Arch Linux$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
MIRROR=https://repo.iut.ac.ir/archlinux
```

The first command lists the eight Arch mirrors; the second saves the Arch root of the one you want (the folder that contains `core/` and `extra/`).

## 6. Test mirror availability

```bash
mirava pacman status "$MIRROR/"
```

Expected output:

```
Status: ✅ OK
URL: https://repo.iut.ac.ir/archlinux/
Test Path: https://repo.iut.ac.ir/archlinux/core/os/x86_64/
Status Code: 200
```

## 7. Test download speed

```bash
mirava pacman speed "$MIRROR/" -t 15
~/Mirava/check_mirrors.sh --fastest "Arch Linux"
```

The CLI downloads `extra.db` and prints `Speed: <n> MB/s`; the script ranks every Arch mirror in Mbps. The script then asks `Apply ...? [y/N]`; answer `N`, since it will not apply on EndeavourOS.

## 8. Check package availability

```bash
mirava pacman package "$MIRROR/" linux
```

Expected output:

```
Status: ✅ EXISTS
URL: https://repo.iut.ac.ir/archlinux/
Package: linux
Version: 6.18.1.arch1-1
```

The CLI searches only the `core` repo; for packages in `extra`, check after switching with `pacman -Si <name>`.

## 9. Configure Pacman to use the mirror

Back up first, then switch the Arch mirrorlist:

```bash
sudo cp -a /etc/pacman.d/mirrorlist /root/mirrorlist.bak
sudo mirava set pacman "$MIRROR/"
sudo pacman -Syu
```

Expected output from `set`:

```
Checking mirror https://repo.iut.ac.ir/archlinux/ ...
Mirror is up (status 200, path https://repo.iut.ac.ir/archlinux/core/os/x86_64/)
Backed up original to /etc/pacman.d/mirrorlist.mirava-bak
Wrote Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
✅ pacman mirror set to https://repo.iut.ac.ir/archlinux/
```

Always finish with `sudo pacman -Syu`, because `set` runs only `pacman -Sy`. The `endeavouros` repo still uses `endeavouros-mirrorlist`; if those servers are unreachable, `pacman -Syu` reports an error for that repo only.

## 10. Verify the new configuration

```bash
mirava get pacman
```

Expected:

```
Servers (uncommented):
  Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
```

During `sudo pacman -Syu`, `core`, `extra` and `multilib` come from your mirror.

## 11. Restore the original configuration

```bash
sudo mirava reset pacman
sudo pacman -Syu
```

Expected: `Restored /etc/pacman.d/mirrorlist from backup` and `✅ pacman mirrorlist restored`. If you ran `set` more than once, the backup holds the mirror line, so restore your own copy: `sudo cp -a /root/mirrorlist.bak /etc/pacman.d/mirrorlist`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `error: failed retrieving file 'endeavouros.db'` | EndeavourOS servers unreachable | Not covered by Mirava; temporarily comment out the `[endeavouros]` section in `/etc/pacman.conf`, and restore it later |
| Mirrorlist changed back by itself | `reflector` or the EndeavourOS welcome app updated it | `systemctl disable --now reflector.timer`; avoid “Update mirrors” in the welcome app while using Mirava |
| `Error: writing /etc/pacman.d/mirrorlist requires root; re-run with sudo` | No root | Use `sudo` |
| `Detected 'endeavouros' is a derivative/unsupported auto-apply target` | You answered `y` in the script | Expected; use `mirava set pacman` |
| Package `NOT FOUND` but exists | The CLI searches only `core` | Use `pacman -Si` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page.
