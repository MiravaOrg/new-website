---
title: "Arch Linux"
description: "Arch Linux on x86_64 is fully supported: the mirava CLI tests Arch mirrors and can switch Pacman to one, and check_mirrors.sh can place the fastest mirror…"
---

Arch Linux on x86\_64 is fully supported: the mirava CLI tests Arch mirrors and can switch Pacman to one, and `check_mirrors.sh` can place the fastest mirror first while keeping your existing mirrors as fallbacks.

## 1. Introduction

Arch installs software with Pacman, which reads its mirrors from `/etc/pacman.d/mirrorlist`. Each line looks like `Server = https://host/archlinux/$repo/os/$arch`; Pacman fills in `$repo` (`core`, `extra`, `multilib`) and `$arch` (`x86_64`) itself, and tries servers from top to bottom.

The two Mirava tools change that file differently:

|  | `mirava set pacman` | `check_mirrors.sh` |
| --- | --- | --- |
| What it writes | Replaces the whole file with one `Server` line | Adds a marked block at the top, keeps all other lines |
| Fallback mirrors | None | Your old mirrors stay below |
| Sync after writing | Runs `pacman -Sy` | Runs nothing; tells you to use `pacman -Syu` |
| Backup | `/etc/pacman.d/mirrorlist.mirava-bak` (overwritten on a second run) | `/var/backups/mirava/pacman-YYYYMMDD-HHMMSS/` |
| Mirror chosen | The one you name | The fastest measured |

Pacman must never refresh databases without upgrading (`pacman -Sy` then `pacman -S pkg`), because that causes partial upgrades. This guide always follows a mirror change with `sudo pacman -Syu`.

## 2. Supported versions and architectures

Arch is rolling, so there are no versions to choose. Official Arch Linux is x86\_64 only.

| Item | x86\_64 | ARM (Arch Linux ARM) |
| --- | --- | --- |
| mirava CLI binary | Yes | Yes (arm64 binary) |
| `mirava pacman status`, `package`, `speed` | Yes | No: the CLI probes only `x86_64` paths |
| `mirava set pacman` | Yes | No: it writes the x86\_64 layout |
| `check_mirrors.sh` apply | Yes | No: Arch Linux ARM is a derivative (`ID=archarm`) |

## 3. Install Mirava CLI

Arch includes `curl` and `tar`. If `sudo` is not set up, run the `sudo` lines as root after `su -`.

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

The checksum step must print `mirava-linux-amd64.tar.gz: OK`. Mirava is not in the official repos or the AUR.

Install the script:

```bash
sudo pacman -S --needed git python
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              arch
Version:            unknown
Codename:           unknown
Package manager:    pacman
Repository family:  Arch Linux
Auto-apply backend: yes
```

`Version: unknown` is normal on a rolling release.

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Arch Linux$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

The list has eight Arch entries in v3.4.1, for example `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` and `MobinHost Full -> https://mirror.mobinhost.com`. Arch mirrors usually live at `<host>/archlinux/`. Save the repository root:

```bash
MIRROR=https://repo.iut.ac.ir/archlinux
```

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

The CLI checks the `core/os/x86_64/` and `extra/os/x86_64/` directories. A failure prints `Error: ...` and exits with code 1.

## 7. Test download speed

```bash
mirava pacman speed "$MIRROR/" -t 15
```

Expected output:

```
Speed: 7.95 MB/s
URL: https://repo.iut.ac.ir/archlinux/
Package: 
Timeout: 15 seconds
Download Size: 8.12 MB
```

The test downloads `extra/os/x86_64/extra.db` (about 8 MB), so a fast mirror finishes before the timeout. To rank all Arch mirrors at once without changing anything:

```bash
~/Mirava/check_mirrors.sh --fastest "Arch Linux"
```

It prints a ranked table (Mbps) and asks `Apply '<name>' using the detected pacman backend? [y/N]`; answer `N` to only measure.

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

The CLI searches only the **`core`** repository. Packages in `extra` or `multilib` (for example `firefox` or `steam`) report `Status: ❌ NOT FOUND` even when the mirror has them. For those, check after switching with `pacman -Si firefox`.

## 9. Configure Pacman to use the mirror

Back up first:

```bash
sudo cp -a /etc/pacman.d/mirrorlist /root/mirrorlist.bak
```

### Method A (recommended): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

Type `y` at the prompt. The script confirms that `core.db` and `extra.db` exist for your architecture, then puts this block at the top of the mirrorlist:

```
# BEGIN MIRAVA SELECTED MIRROR
# IUT (Isfahan University of Technology)
Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
# END MIRAVA SELECTED MIRROR
```

It ends with `✅ Pacman mirror placed first; existing mirrors remain as fallbacks. Backup: /var/backups/mirava/pacman-...`. Then upgrade:

```bash
sudo pacman -Syu
```

### Method B: mirava set pacman (a mirror you choose)

```bash
sudo mirava set pacman "$MIRROR/"
```

Expected output:

```
Checking mirror https://repo.iut.ac.ir/archlinux/ ...
Mirror is up (status 200, path https://repo.iut.ac.ir/archlinux/core/os/x86_64/)
Backed up original to /etc/pacman.d/mirrorlist.mirava-bak
Wrote Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
✅ pacman mirror set to https://repo.iut.ac.ir/archlinux/
```

The command runs `pacman -Sy` itself. Finish with a full upgrade before you install anything:

```bash
sudo pacman -Syu
```

The new mirrorlist has only that one server, so if the mirror goes down Pacman has nowhere else to go.

## 10. Verify the new configuration

```bash
mirava get pacman
sudo pacman -Syu
```

`mirava get pacman` lists the active servers:

```
Servers (uncommented):
  Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
```

With Method A your old servers appear below it. During `pacman -Syu`, the `core`, `extra` and `multilib` downloads should come from your mirror.

## 11. Restore the original configuration

After Method B:

```bash
sudo mirava reset pacman
sudo pacman -Syu
```

Expected: `Restored /etc/pacman.d/mirrorlist from backup` and `✅ pacman mirrorlist restored`. If you ran `set pacman` twice, the backup holds the mirror line; use your own copy instead.

After Method A, or from your own copy:

```bash
sudo cp -a /root/mirrorlist.bak /etc/pacman.d/mirrorlist
sudo pacman -Syu
```

The script’s copy is also in `/var/backups/mirava/pacman-YYYYMMDD-HHMMSS/mirrorlist`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Error: writing /etc/pacman.d/mirrorlist requires root; re-run with sudo` | No root | Use `sudo` |
| `Error: mirror check failed (status 404, ...); mirror was NOT set` | URL is not the Arch root | Use the folder that contains `core/` and `extra/` |
| `pacman -Sy failed: ...` after `set pacman` | Mirror out of date or unreachable | `sudo mirava reset pacman` |
| `error: failed retrieving file 'core.db' from ...` | Mirror unreachable | Method A keeps fallbacks; with Method B, reset |
| Package reported `NOT FOUND` but exists | The CLI only searches `core` | Check with `pacman -Si` |
| Your mirrorlist changed back by itself | The `reflector` timer rewrote it | `systemctl disable --now reflector.timer`, or add the mirror to `/etc/xdg/reflector/reflector.conf` |
| `invalid or corrupted package (PGP signature)` | Outdated keyring | `sudo pacman -Sy archlinux-keyring && sudo pacman -Su` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page.
