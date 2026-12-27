---
title: "Debian"
description: "Debian is fully supported: check_mirrors.sh switches the main archive and -updates to a Mirava mirror with all components, and the mirava CLI tests mirrors and…"
---

Debian is fully supported: `check_mirrors.sh` switches the main archive and `-updates` to a Mirava mirror with all components, and the mirava CLI tests mirrors and can make a quick, limited switch.

## 1. Introduction

Debian installs software with APT. Debian 13 (trixie) and later keep mirror addresses in `/etc/apt/sources.list.d/debian.sources` (deb822 format); Debian 12 (bookworm) and earlier use `/etc/apt/sources.list`. Pointing APT at a mirror inside Iran keeps `apt update` working when international links fail.

You will use two official tools:

- **mirava CLI** to test a mirror’s health, speed and packages, and to switch npm, pip, Go, Cargo, Composer and Docker.
- **check\_mirrors.sh** to benchmark every Debian mirror in the Mirava list and apply the fastest with `main contrib non-free` (plus `non-free-firmware` on Debian 12 and later).

The script keeps security updates on `security.debian.org`, the official host. The CLI’s `mirava set debian` writes only the release suite and `main`, with no `-updates` and no security line, so use it only as a short emergency switch.

## 2. Supported versions and architectures

| Item | x86\_64 (amd64) | ARM64 (arm64) |
| --- | --- | --- |
| mirava CLI binary | Yes | Yes |
| `mirava debian status`, `package`, `speed` | Yes | Yes; pass `-a arm64` to `package` |
| `mirava set debian` | Yes, limited to `main` | Yes, limited to `main` (Debian uses one archive for all architectures) |
| `check_mirrors.sh` apply | Yes | Yes |

The script works on any Debian whose `/etc/os-release` has `ID=debian` and a `VERSION_CODENAME`; it confirms the mirror carries your codename and `-updates` for your architecture first. The CLI’s `status` check probes the `stable`, `trixie` and `bookworm` suites. `mirava set debian` writes deb822 on Debian 13 and later and the classic format on 12 and earlier.

## 3. Install Mirava CLI

Debian does not install `sudo` for a root-password setup. If `sudo` is missing, become root with `su -` and run the commands without `sudo`, or install it once with `su -c 'apt install -y sudo && usermod -aG sudo YOURUSER'` and log in again.

For x86\_64:

```bash
sudo apt install -y curl ca-certificates
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

For ARM64, replace `amd64` with `arm64` in the third and sixth lines. The checksum step must print `mirava-linux-amd64.tar.gz: OK`.

If GitHub is blocked but an npm mirror works: `sudo apt install -y nodejs npm && sudo npm install -g mirava-cli --registry https://YOUR-NPM-MIRROR/`.

Install the script:

```bash
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
cd ~/Mirava
chmod +x check_mirrors.sh
```

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output on Debian 13:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              debian
Version:            13
Codename:           trixie
Package manager:    apt-get
Repository family:  Debian
Auto-apply backend: yes
```

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Debian$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

The list has 21 Debian entries in v3.4.1, for example `Shatel -> https://mirror.shatel.ir` and `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir`. Most mirrors serve Debian at `<host>/debian/`. Save the host you want to try:

```bash
MIRROR=https://repo.iut.ac.ir
```

## 6. Test mirror availability

```bash
mirava debian status "$MIRROR/debian/"
```

Expected output:

```
Status: ✅ OK
URL: https://repo.iut.ac.ir/debian/
Test Path: https://repo.iut.ac.ir/debian/dists/stable/InRelease
Status Code: 200
```

A failure prints `Error: request to https://.../debian/ failed: invalid mirror` and exits with code 1. Add `--dns` to compare how four DNS resolvers see the host.

## 7. Test download speed

```bash
mirava debian speed "$MIRROR/debian/" -t 15
```

Expected output:

```
Speed: 9.87 MB/s
URL: https://repo.iut.ac.ir/debian/
Package: 
Timeout: 15 seconds
Download Size: 148.04 MB
```

The CLI downloads the mirror’s `ls-lR.gz` for up to `-t` seconds. To rank every Debian mirror without changing anything:

```bash
~/Mirava/check_mirrors.sh --fastest Debian
```

It prints a `RANK  MIRROR  SPEED  TTFB  HTTP  PACKAGE ROOT` table (speeds in Mbps) and then asks `Apply '<name>' using the detected apt-get backend? [y/N]`; answer `N` to only measure.

## 8. Check package availability

```bash
mirava debian package "$MIRROR/debian/" curl -r trixie -c main -a amd64
```

Expected output:

```
Status: ✅ EXISTS
URL: https://repo.iut.ac.ir/debian/
Package: curl
Version: 8.14.1-2
```

Use your own codename with `-r` (`bookworm` on Debian 12) and `-a arm64` on ARM. Leave the flags out and the CLI picks the newest suite it finds, which may not be yours.

## 9. Configure APT to use the mirror

Back up first:

```bash
sudo mkdir -p /root/apt-backup
sudo cp -a /etc/apt/sources.list /etc/apt/sources.list.d /root/apt-backup/ 2>/dev/null; ls /root/apt-backup
```

### Method A (recommended): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

After the benchmark, type `y` at the prompt. The script checks `<codename>` and `<codename>-updates`, writes this to `debian.sources` (or the classic equivalent to `sources.list`), validates it with an isolated `apt-get update`, and rolls back on failure:

```
Types: deb
URIs: https://repo.iut.ac.ir/debian
Suites: trixie trixie-updates
Components: main contrib non-free non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg

Types: deb
URIs: https://security.debian.org/debian-security
Suites: trixie-security
Components: main contrib non-free non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg
```

Success prints `✅ Debian APT mirror applied. Backup: /var/backups/mirava/apt-YYYYMMDD-HHMMSS`. Unattended: `~/Mirava/check_mirrors.sh --apply-system-repo --yes`.

Because the security line stays on `security.debian.org`, validation fails when that host is unreachable; see troubleshooting.

### Method B (a specific mirror, by hand)

On Debian 13 and later:

```bash
sudo sed -i -E "s#https?://deb\.debian\.org/debian/?#$MIRROR/debian/#g" /etc/apt/sources.list.d/debian.sources
sudo apt update
```

On Debian 12 and earlier, run the same `sed` on `/etc/apt/sources.list`. If your mirror also carries `debian-security` and the official security host is unreachable, add `s#https?://(deb|security)\.debian\.org/debian-security/?#$MIRROR/debian-security/#g` to the expression.

### Method C (emergency only): mirava set debian

The command takes the host only and appends `/debian`, but its check tests the bare host, so verify first and then use `--force`:

```bash
mirava debian status "$MIRROR/debian/"
sudo mirava set debian "$MIRROR" --force
```

Expected output on Debian 13:

```
Disabled stock /etc/apt/sources.list.d/debian.sources (renamed to /etc/apt/sources.list.d/debian.sources.mirava-bak)
Wrote /etc/apt/sources.list.d/mirava.sources:
Types: deb
URIs: https://repo.iut.ac.ir/debian
Suites: trixie
Components: main
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg
✅ debian mirror set to https://repo.iut.ac.ir
```

On Debian 12 it prints `Backed up original to /etc/apt/sources.list.mirava-bak` and `Wrote deb https://repo.iut.ac.ir/debian bookworm main`. Security updates and `contrib`, `non-free` and `non-free-firmware` are gone until you restore.

## 10. Verify the new configuration

```bash
sudo apt update
apt-cache policy curl
```

The `Hit:` lines should name your mirror, for example `Hit:1 https://repo.iut.ac.ir/debian trixie InRelease`, and `apt-cache policy` should list the mirror URL under the candidate version. `mirava get debian` prints the classic file and the names of files in `sources.list.d/`.

## 11. Restore the original configuration

After Method A:

```bash
ls /var/backups/mirava/
sudo cp -a /var/backups/mirava/apt-YYYYMMDD-HHMMSS/debian.sources /etc/apt/sources.list.d/debian.sources
sudo apt update
```

(On Debian 12 the backed-up file is `sources.list`.)

After Method C: `sudo mirava reset debian`, which prints `Removed /etc/apt/sources.list.d/mirava.sources`, `Restored ... from backup` and `✅ apt sources restored for debian`, then runs `apt-get update`. On Debian 12, a second `set` overwrites `sources.list.mirava-bak`, so use your own copy instead.

From your own backup, any method:

```bash
sudo rm -f /etc/apt/sources.list.d/mirava.sources
sudo cp -a /root/apt-backup/sources.list /etc/apt/sources.list 2>/dev/null
sudo cp -a /root/apt-backup/sources.list.d/. /etc/apt/sources.list.d/
sudo find /etc/apt -name '*.mirava-bak' -delete
sudo apt update
```

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `bash: sudo: command not found` | Debian installed without sudo | Use `su -`, or install sudo as shown in step 3 |
| `Selected Debian mirror failed isolated APT validation; nothing changed.` | Often `security.debian.org` is unreachable | Use Method B and point security at the mirror’s `debian-security` |
| `Selected mirror lacks trixie-updates for architecture amd64; nothing changed.` | Incomplete mirror | Pick another mirror |
| `Error: mirror check failed: ...; use --force` | The CLI check tested the bare host | Confirm with `status` on `$MIRROR/debian/`, then add `--force` |
| apt update fails with 404 errors after mirava set debian on a Kali machine | mirava does not stop you: Kali lists `debian` in `ID_LIKE`, so `set debian` (with `--force`) runs and writes Debian-style sources that do not match Kali’s repository | Never run `set debian` on Kali; see the Kali guide |
| `E: The repository '... Release' does not have a Release file` | Wrong path or codename | Check `status` and your codename in `/etc/os-release` |
| `W: ... firmware` or missing drivers after Method C | `non-free-firmware` dropped | Restore, then use Method A or B |
| `Error: writing apt sources requires root; re-run with sudo` | No root | Use `sudo` or `su -` |
| `speed test of ... produced no usable sample` | No `ls-lR.gz` on the mirror | Use `--fastest Debian` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. Debian ships only `pip3` (package `python3-pip`); the CLI tries `pip` then `pip3`.
