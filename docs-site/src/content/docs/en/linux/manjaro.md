---
title: "Manjaro"
description: "Manjaro is supported through check_mirrors.sh, which understands Manjaro’s branch-based mirror layout."
---

Manjaro is supported through `check_mirrors.sh`, which understands Manjaro’s branch-based mirror layout; the mirava CLI’s Pacman commands assume the Arch layout and must not be used to switch Manjaro.

## 1. Introduction

Manjaro uses Pacman like Arch, but its mirrors are laid out by branch: `Server = https://host/manjaro/stable/$repo/$arch`. Manjaro also generates `/etc/pacman.d/mirrorlist` with its own tool, `pacman-mirrors`.

What Mirava does on Manjaro, from source:

- **`check_mirrors.sh`** detects your branch (`stable`, `testing` or `unstable`) with `pacman-mirrors --get-branch`, checks that `<root>/<branch>/core/<arch>/core.db` exists on each mirror, and puts the fastest one at the top of the mirrorlist with your old mirrors kept below.
- **`mirava set pacman`** passes its `/etc/pacman.d` check but writes the Arch layout `.../$repo/os/$arch`, which does not exist on Manjaro mirrors. **Do not run it on Manjaro.**
- **`mirava pacman status`** fails on Manjaro mirrors for the same reason.

## 2. Supported versions and architectures

| Item | x86\_64 | ARM64 (Manjaro ARM) |
| --- | --- | --- |
| mirava CLI binary | Yes | Yes |
| CLI tests of Manjaro repos | No | No |
| `check_mirrors.sh` apply | Yes, all three branches | Not verified: Manjaro ARM mirrors use a separate `arm-stable` tree |

Manjaro is rolling; the branch, not a version number, decides which packages you get.

## 3. Install Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

The CLI is useful on Manjaro for language tools (end of this guide). Install the script, which does the system work:

```bash
sudo pacman -S --needed git python
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
pacman-mirrors --get-branch
```

Expected output:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              manjaro
Version:            unknown
Codename:           unknown
Package manager:    pacman
Repository family:  Manjaro
Auto-apply backend: yes
stable
```

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Manjaro$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

Six entries in v3.4.1, including `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` and `MobinHost Full -> https://mirror.mobinhost.com`. Manjaro mirrors usually live at `<host>/manjaro/`.

```bash
MIRROR=https://repo.iut.ac.ir/manjaro
BRANCH=$(pacman-mirrors --get-branch)
```

## 6. Test mirror availability

The CLI cannot test Manjaro’s layout, so check the database the script checks (manual curl):

```bash
curl -fsSI "$MIRROR/$BRANCH/core/x86_64/core.db" | head -1
```

`HTTP/1.1 200 OK` or `HTTP/2 200` means the mirror carries your branch.

## 7. Test download speed

```bash
~/Mirava/check_mirrors.sh --fastest Manjaro
```

The script validates `core.db` and `extra.db` for your branch on every Manjaro mirror, samples 1 MB twice from each valid one, and prints a ranked table in Mbps. It then asks `Apply '<name>' using the detected pacman backend? [y/N]`; answer `N` to only measure.

## 8. Check package availability

After switching (step 9), ask Pacman:

```bash
pacman -Si firefox
```

The `Repository` line and a version mean the package is available from your configured mirrors. The CLI’s `mirava pacman package` command reads Arch paths and reports false results on Manjaro.

## 9. Configure Pacman to use the mirror

Back up first:

```bash
sudo cp -a /etc/pacman.d/mirrorlist /root/mirrorlist.bak
```

Then run the script and type `y` at the prompt:

```bash
~/Mirava/check_mirrors.sh --system-repo
```

It writes this block above your existing servers:

```
# BEGIN MIRAVA SELECTED MIRROR
# IUT (Isfahan University of Technology)
Server = https://repo.iut.ac.ir/manjaro/stable/$repo/$arch
# END MIRAVA SELECTED MIRROR
```

and prints `✅ Pacman mirror placed first; existing mirrors remain as fallbacks. Backup: /var/backups/mirava/pacman-...`. It does not sync. Finish with:

```bash
sudo pacman -Syu
```

To use a specific mirror instead of the fastest, add the same `Server = $MIRROR/$BRANCH/$repo/$arch` line at the top of the mirrorlist with a text editor (manual).

## 10. Verify the new configuration

```bash
grep -A3 'BEGIN MIRAVA' /etc/pacman.d/mirrorlist
sudo pacman -Syu
```

The first command shows the Mirava block; `pacman -Syu` should download `core`, `extra` and `multilib` databases from your mirror.

## 11. Restore the original configuration

```bash
sudo cp -a /root/mirrorlist.bak /etc/pacman.d/mirrorlist
sudo pacman -Syu
```

The script’s copy is in `/var/backups/mirava/pacman-YYYYMMDD-HHMMSS/mirrorlist`. When international access works again, `sudo pacman-mirrors --fasttrack` also rebuilds the list from Manjaro’s own data, which removes the Mirava block.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Selected mirror is not a compatible Manjaro stable repository.` | The mirror lacks your branch | Pick another mirror or branch |
| `error: failed retrieving file 'core.db' ... /os/x86_64/` | `mirava set pacman` was run | `sudo mirava reset pacman`, or restore your backup |
| Mirava block disappeared | `pacman-mirrors` regenerated the file | Run the script again |
| `error: target not found` | Package not on your branch, or databases stale | `sudo pacman -Syu`, then retry |
| `No valid/reachable repository was found for 'Manjaro'` | No mirror reachable for your branch and architecture | Check network and DNS; retry later |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page.
