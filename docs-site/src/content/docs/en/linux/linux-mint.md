---
title: "Linux Mint"
description: "Linux Mint can use Mirava to test and rank mirrors, but no Mirava tool switches Mint’s repositories for you."
---

Linux Mint can use Mirava to test and rank mirrors, but no Mirava tool switches Mint’s repositories for you: both tools refuse or misbehave on Mint, so the switch is a manual edit, shown below.

## 1. Introduction

Mint is built on Ubuntu (or on Debian, for LMDE) and installs software with APT. Its repositories live in `/etc/apt/sources.list.d/official-package-repositories.list`, which has two kinds of lines:

- **Mint lines**, for example `deb http://packages.linuxmint.com wilma main upstream import backport`, using Mint’s own codename.
- **Base lines**, for example `deb http://archive.ubuntu.com/ubuntu noble main restricted universe multiverse`, using the Ubuntu codename.

Mirava can test and benchmark both kinds. Why the automatic switches are not safe on Mint:

- `mirava set ubuntu` passes its distro check (Mint lists `ubuntu` in `ID_LIKE`) but writes Mint’s codename (`wilma`) against an Ubuntu mirror. `apt-get update` then fails with a missing Release file, and the file stays written until you reset it. **Do not run it on Mint.**
- `check_mirrors.sh` detects Mint as an Ubuntu derivative, benchmarks Ubuntu mirrors using `UBUNTU_CODENAME`, and then refuses to apply: `Detected 'linuxmint' is a derivative/unsupported auto-apply target`.

## 2. Supported versions and architectures

| Item | Mint 21.x and 22.x (Ubuntu base), x86\_64 | LMDE 6 and later (Debian base) |
| --- | --- | --- |
| mirava CLI binary | Yes (amd64) | Yes (amd64) |
| Test the base archive | Yes, `mirava ubuntu ...` | Yes, `mirava debian ...` |
| Test Mint’s own repo | `status` fails (it probes Ubuntu and Debian suite names); `package` with `-r <mint codename>` not verified | Same |
| Benchmark with `check_mirrors.sh` | Yes: Ubuntu base and the `Mint` list entries | Yes: Debian base |
| Automatic switch | No | No |

Mint ships for x86\_64 only. Find your codenames with `grep CODENAME /etc/os-release`; on Mint 22 this prints `VERSION_CODENAME=wilma` (or your point release’s name) and `UBUNTU_CODENAME=noble`.

## 3. Install Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

The checksum line must print `mirava-linux-amd64.tar.gz: OK`. Then install the benchmark script:

```bash
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output on Mint 22:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              linuxmint
Version:            22
Codename:           noble
Package manager:    apt-get
Repository family:  Ubuntu
Auto-apply backend: no
```

`Auto-apply backend: no` confirms the script will benchmark but not change anything. It shows `noble` because it uses the Ubuntu codename for Ubuntu derivatives.

## 5. Find available mirrors

Ubuntu-base mirrors (60 entries) and Mint mirrors (two entries, tagged `Mint` and `LinuxMint`):

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Ubuntu$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (Mint|LinuxMint)$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

The second command prints `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` and `FreeDif -> https://mirror.freedif.org/` style lines. Mint mirrors usually serve the Mint repo at `<host>/linuxmint/` or `<host>/linuxmint-packages/`; open the host in a browser to confirm. Save your choices:

```bash
MIRROR=https://repo.iut.ac.ir
```

## 6. Test mirror availability

Test the Ubuntu base:

```bash
mirava ubuntu status "$MIRROR/ubuntu/"
```

Expected output:

```
Status: ✅ OK
URL: https://repo.iut.ac.ir/ubuntu/
Test Path: https://repo.iut.ac.ir/ubuntu/dists/noble/InRelease
Status Code: 200
```

For the Mint repo the CLI has no matching check, so test it with curl (manual, not a Mirava command). Replace `wilma` with your Mint codename:

```bash
curl -fsSI "$MIRROR/linuxmint/dists/wilma/Release" | head -1
```

`HTTP/1.1 200 OK` or `HTTP/2 200` means the Mint repo is there.

## 7. Test download speed

```bash
mirava ubuntu speed "$MIRROR/ubuntu/" -t 15
~/Mirava/check_mirrors.sh --fastest Ubuntu
~/Mirava/check_mirrors.sh --fastest Mint
```

The CLI prints `Speed: <n> MB/s` and `Download Size: <n> MB`. Each script run prints a ranked table (Mbps). For `Ubuntu` it also asks `Apply ...? [y/N]` and, if you answer `y`, fails safely with the derivative error, so answer `N`.

## 8. Check package availability

```bash
mirava ubuntu package "$MIRROR/ubuntu/" curl -r noble -c main
```

Expected output:

```
Status: ✅ EXISTS
URL: https://repo.iut.ac.ir/ubuntu/
Package: curl
Version: 8.5.0-2ubuntu10.6
```

Always pass `-r` with the Ubuntu codename (`noble` on Mint 22, `jammy` on Mint 21). Mint-only packages such as `mintupdate` live in Mint’s repo; the CLI’s lookup was not verified against a Mint repo, so check them after switching with `apt-cache policy mintupdate`.

## 9. Configure APT to use the mirror (manual)

No Mirava command does this step on Mint. Back up first:

```bash
sudo cp -a /etc/apt/sources.list.d/official-package-repositories.list /root/official-package-repositories.list.bak
```

Switch the Ubuntu base lines (this covers `noble`, `-updates`, `-backports` and `-security`):

```bash
sudo sed -i -E "s#https?://([a-z]+\.)?(archive|security)\.ubuntu\.com/ubuntu/?#$MIRROR/ubuntu/#g" /etc/apt/sources.list.d/official-package-repositories.list
```

If you confirmed a Mint repo in step 6, switch the Mint line too:

```bash
sudo sed -i -E "s#https?://packages\.linuxmint\.com/?#$MIRROR/linuxmint/#g" /etc/apt/sources.list.d/official-package-repositories.list
```

You can do the same in the **Software Sources** app (Main and Base mirror buttons) when it offers your mirror. The app rewrites this file when you change settings there, which replaces manual edits.

## 10. Verify the new configuration

```bash
sudo apt update
cat /etc/apt/sources.list.d/official-package-repositories.list
```

The `Hit:` lines should show your mirror for `noble`, `noble-updates`, `noble-backports` and `noble-security`, and for `wilma` if you switched the Mint line.

## 11. Restore the original configuration

```bash
sudo cp -a /root/official-package-repositories.list.bak /etc/apt/sources.list.d/official-package-repositories.list
sudo apt update
```

If someone already ran `mirava set ubuntu` on this machine, undo it first: `sudo mirava reset ubuntu` removes `/etc/apt/sources.list.d/mirava.sources` and restores `/etc/apt/sources.list` from `sources.list.mirava-bak`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `E: The repository '.../ubuntu wilma Release' does not have a Release file` | `mirava set ubuntu` was run on Mint | `sudo mirava reset ubuntu`, then follow step 9 |
| `Detected 'linuxmint' is a derivative/unsupported auto-apply target` | You answered `y` in the script | Expected; nothing changed |
| `E: The repository '.../linuxmint wilma Release' does not have a Release file` | The mirror has no Mint repo at that path | Restore the Mint line from your backup |
| Software Sources undid your edit | The app regenerates the file | Re-run the `sed` commands, or pick the mirror in the app |
| `Error: request to ... failed: invalid mirror` | Wrong path or not an Ubuntu archive | Try `<host>/ubuntu/` |
| `speed test of ... produced no usable sample` | Mirror lacks `ls-lR.gz` | Use `--fastest Ubuntu` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page.
