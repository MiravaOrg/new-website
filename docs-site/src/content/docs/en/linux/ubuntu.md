---
title: "Ubuntu"
description: "Ubuntu is fully supported: check_mirrors.sh switches every APT pocket and component to a Mirava mirror, and the mirava CLI tests mirrors and can make a quick…"
---

Ubuntu is fully supported: `check_mirrors.sh` switches every APT pocket and component to a Mirava mirror, and the mirava CLI tests mirrors and can make a quick, limited switch.

## 1. Introduction

Ubuntu installs software with APT, which reads its mirror addresses from `/etc/apt/sources.list.d/ubuntu.sources` on Ubuntu 24.04 and later, or from `/etc/apt/sources.list` on 23.10 and earlier. Pointing APT at a mirror inside Iran keeps `apt update` and `apt install` working when international links are slow or cut.

You will use two official tools:

- **mirava CLI** to test a mirror’s health, speed and package list, and to switch npm, pip, Go, Cargo, Composer and Docker.
- **check\_mirrors.sh** to benchmark every Ubuntu mirror in the Mirava list and apply the fastest one with all pockets (`noble`, `noble-updates`, `noble-backports`, `noble-security`) and all components (`main restricted universe multiverse`).

The CLI’s own `mirava set ubuntu` writes only the release pocket and the `main` component, which drops security updates and the `universe` packages most users need. Use it only for a short emergency switch; use the script or the manual method for daily use.

## 2. Supported versions and architectures

| Item | x86\_64 (amd64) | ARM64 (aarch64) |
| --- | --- | --- |
| mirava CLI binary | Yes, `mirava-linux-amd64.tar.gz` | Yes, `mirava-linux-arm64.tar.gz` |
| `mirava ubuntu status`, `package`, `speed` | Yes | Yes; pass `-a arm64` to `package` |
| `mirava set ubuntu` | Yes, limited to `main` | No: it writes `<host>/ubuntu`, but ARM64 packages live in `ubuntu-ports` |
| `check_mirrors.sh` apply | Yes | Yes; it also tries `ubuntu-ports` paths |

Any Ubuntu release whose `/etc/os-release` has `ID=ubuntu` and a `VERSION_CODENAME` works with the script; it checks that the mirror carries your codename, `-updates` and `-security` for your architecture before changing anything. The CLI’s `status` check probes the `noble` and `jammy` suites, so it confirms a mirror is an Ubuntu archive even if you run another release. `mirava set ubuntu` writes the deb822 format on 24.04 and later and the classic one-line format on older releases.

## 3. Install Mirava CLI

You need `curl` and `tar`, which Ubuntu ships. Download the archive for your machine, verify it, and install it to `/usr/local/bin`.

For x86\_64:

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

For ARM64, replace `amd64` with `arm64` in the first and fourth commands.

The checksum line must print `mirava-linux-amd64.tar.gz: OK`. If it prints `FAILED`, delete the files and download again.

If GitHub is unreachable but an npm mirror works, install the same binary through npm (Node.js 18 or later):

```bash
sudo apt install -y nodejs npm
sudo npm install -g mirava-cli --registry https://YOUR-NPM-MIRROR/
```

Now install the script, which needs `git`, `curl` and `python3`:

```bash
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
cd ~/Mirava
chmod +x check_mirrors.sh
```

## 4. Verify the installation

```bash
mirava
```

Expected output:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

Then check that the script recognizes your system:

```bash
~/Mirava/check_mirrors.sh --backend-info
```

Expected output on Ubuntu 24.04:

```
OS ID:              ubuntu
Version:            24.04
Codename:           noble
Package manager:    apt-get
Repository family:  Ubuntu
Auto-apply backend: yes
```

`Auto-apply backend: yes` means the script may change your APT sources. `~/Mirava/check_mirrors.sh --doctor` prints a longer health check, including whether it will use `sudo`.

## 5. Find available mirrors

List every Ubuntu mirror in the Mirava data:

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Ubuntu$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

Expected output starts like this (60 entries in v3.4.1):

```
Shatel -> https://mirror.shatel.ir
Hamravesh -> https://hamravesh.com/blog/container-registry-mirroring-and-caching/
IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir
```

Some entries are documentation pages, not repositories. Most real mirrors serve Ubuntu at `<host>/ubuntu/`. Store the one you want to try in a variable so the next commands can be pasted as they are:

```bash
MIRROR=https://mirror.iranserver.com
```

Replace the address with any host from the list. Every command below uses `$MIRROR`.

## 6. Test mirror availability

```bash
mirava ubuntu status "$MIRROR/ubuntu/"
```

Expected output for a healthy mirror:

```
Status: ✅ OK
URL: https://mirror.iranserver.com/ubuntu/
Test Path: https://mirror.iranserver.com/ubuntu/dists/noble/InRelease
Status Code: 200
```

The CLI accepts the mirror only if `dists/noble/InRelease` (or `jammy`) parses as real APT metadata, so an HTML page that answers every URL with 200 is rejected. A failure looks like this and exits with code 1:

```
Error: request to https://mirror.example.ir/ubuntu/ failed: invalid mirror
```

If the address is right but you suspect DNS filtering, add `--dns`: the CLI resolves the host through your system resolver, Cloudflare, Google and Quad9 and warns when they disagree.

## 7. Test download speed

For one mirror:

```bash
mirava ubuntu speed "$MIRROR/ubuntu/" -t 15
```

Expected output:

```
Speed: 11.42 MB/s
URL: https://mirror.iranserver.com/ubuntu/
Package: 
Timeout: 15 seconds
Download Size: 171.30 MB
```

The test downloads the mirror’s `ls-lR.gz` file for up to `-t` seconds (default 10). If a mirror does not publish that file you will see `speed test of ... produced no usable sample`; use the script benchmark below instead.

To rank every Ubuntu mirror at once, without changing anything, run:

```bash
~/Mirava/check_mirrors.sh --fastest Ubuntu
```

The script validates each candidate for your codename and architecture, downloads 1 MB from each valid one twice, and prints a ranked table:

```
RANK  MIRROR                                SPEED       TTFB   HTTP  PACKAGE ROOT
1     IranServer                      92.31 Mbps      41ms    206  https://mirror.iranserver.com/ubuntu
2     Shatel                          77.05 Mbps      55ms    206  https://mirror.shatel.ir/ubuntu
✅ Fastest measured 'Ubuntu' mirror: IranServer -> https://mirror.iranserver.com/ubuntu
Apply 'IranServer' using the detected apt-get backend? [y/N]:
```

Answer `N` if you only wanted to measure. Script speeds are megabits per second; the CLI reports megabytes per second.

## 8. Check package availability

```bash
mirava ubuntu package "$MIRROR/ubuntu/" curl
```

Expected output:

```
Status: ✅ EXISTS
URL: https://mirror.iranserver.com/ubuntu/
Package: curl
Version: 8.5.0-2ubuntu10.6
```

Without flags, the CLI finds the newest suite in the mirror’s metadata, searches `main` first, and assumes `amd64`. Pin them when you need your exact release:

```bash
mirava ubuntu package "$MIRROR/ubuntu/" htop -r noble -c universe -a amd64
```

Use `-a arm64` on ARM machines. `Status: ❌ NOT FOUND` means the package is absent from that suite and component, not that the command failed.

## 9. Configure APT to use the mirror

Back up your current sources first. This copy is yours and nothing overwrites it:

```bash
sudo mkdir -p /root/apt-backup
sudo cp -a /etc/apt/sources.list /etc/apt/sources.list.d /root/apt-backup/
```

Then pick one method.

### Method A (recommended): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

The script benchmarks all Ubuntu mirrors, shows the table from step 7 and asks `Apply '<name>' using the detected apt-get backend? [y/N]`. Type `y`. It then:

1. Checks that the mirror has your codename, `-updates` and `-security` for your architecture, and `-backports` if present.
2. Writes a new source with all four components and runs an isolated `apt-get update` against it.
3. Replaces `/etc/apt/sources.list.d/ubuntu.sources` (24.04+) or `/etc/apt/sources.list` (older), keeping any third-party lines from the classic file.
4. Saves the old file under `/var/backups/mirava/apt-YYYYMMDD-HHMMSS/` and restores it automatically if validation fails.

Success ends with `✅ Ubuntu APT mirror applied. Backup: /var/backups/mirava/apt-...`. For unattended servers, `~/Mirava/check_mirrors.sh --apply-system-repo --yes` does the same without the prompt.

### Method B (a specific mirror, by hand)

Use this when you want a mirror you chose yourself rather than the fastest one. On Ubuntu 24.04 and later:

```bash
sudo sed -i -E "s#https?://([a-z]+\.)?(archive|security)\.ubuntu\.com/ubuntu/?#$MIRROR/ubuntu/#g" /etc/apt/sources.list.d/ubuntu.sources
sudo apt update
```

On Ubuntu 23.10 and earlier, run the same `sed` on `/etc/apt/sources.list` instead. On ARM64 the stock address is `ports.ubuntu.com/ubuntu-ports`; see the Linux on ARM guide.

### Method C (emergency only): mirava set ubuntu

`mirava set ubuntu` takes the host without `/ubuntu` and adds it itself, but its built-in check tests the host without that suffix, so it fails on most mirrors. Verify the real path first, then skip the broken check with `--force`:

```bash
mirava ubuntu status "$MIRROR/ubuntu/"
sudo mirava set ubuntu "$MIRROR" --force
```

Expected output on Ubuntu 24.04:

```
Disabled stock /etc/apt/sources.list.d/ubuntu.sources (renamed to /etc/apt/sources.list.d/ubuntu.sources.mirava-bak)
Disabled stock /etc/apt/sources.list (renamed to .mirava-bak)
Wrote /etc/apt/sources.list.d/mirava.sources:
Types: deb
URIs: https://mirror.iranserver.com/ubuntu
Suites: noble
Components: main
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg
✅ ubuntu mirror set to https://mirror.iranserver.com
```

On 23.10 and earlier it prints `Backed up original to /etc/apt/sources.list.mirava-bak` and `Wrote deb https://.../ubuntu <codename> main`. Either way, only `main` from the release pocket is configured: no security fixes, no `universe`. Switch back with step 11 once the outage ends.

## 10. Verify the new configuration

```bash
sudo apt update
```

Every `Hit:` or `Get:` line should name your mirror:

```
Hit:1 https://mirror.iranserver.com/ubuntu noble InRelease
Hit:2 https://mirror.iranserver.com/ubuntu noble-updates InRelease
Hit:3 https://mirror.iranserver.com/ubuntu noble-backports InRelease
Hit:4 https://mirror.iranserver.com/ubuntu noble-security InRelease
```

Check where a package would come from, and what the CLI sees:

```bash
apt-cache policy curl
mirava get ubuntu
```

`mirava get ubuntu` prints the classic `sources.list` (or `(not present)`) and the names of files in `sources.list.d/`; it does not print their contents, so use `cat /etc/apt/sources.list.d/*.sources` for that.

## 11. Restore the original configuration

Undo whichever method you used.

After Method A, find the backup folder and copy the file back:

```bash
ls /var/backups/mirava/
sudo cp -a /var/backups/mirava/apt-YYYYMMDD-HHMMSS/ubuntu.sources /etc/apt/sources.list.d/ubuntu.sources
sudo apt update
```

On 23.10 and earlier the backed-up file is `sources.list`; copy it to `/etc/apt/sources.list`.

After Method C:

```bash
sudo mirava reset ubuntu
```

Expected output:

```
Removed /etc/apt/sources.list.d/mirava.sources
Restored /etc/apt/sources.list.d/ubuntu.sources from backup
Restored /etc/apt/sources.list from backup
✅ apt sources restored for ubuntu
```

On 23.10 and earlier, running `mirava set ubuntu` twice overwrites `sources.list.mirava-bak` with the mirror line, so `reset` would “restore” the mirror. In that case, or after Method B, use your own backup:

```bash
sudo rm -f /etc/apt/sources.list.d/mirava.sources
sudo cp -a /root/apt-backup/sources.list /etc/apt/sources.list
sudo cp -a /root/apt-backup/sources.list.d/. /etc/apt/sources.list.d/
sudo find /etc/apt -name '*.mirava-bak' -delete
sudo apt update
```

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `sudo: mirava: command not found` | `mirava` is not in sudo’s path | `sudo "$(command -v mirava)" set ubuntu ...`, or install to `/usr/bin` |
| `Error: writing apt sources requires root; re-run with sudo` | `set` or `reset` ran without sudo | Prefix with `sudo` |
| `Error: mirror check failed: ...; mirror was NOT set, use --force to set it anyway` | The built-in check tested the host without `/ubuntu` | Confirm with `mirava ubuntu status "$MIRROR/ubuntu/"`, then add `--force` |
| `Error: this system is "linuxmint", not ubuntu: refusing to rewrite apt sources for ubuntu` | You are on a derivative | Follow your distribution’s guide |
| `E: The repository '... Release' does not have a Release file` | Wrong path, or the mirror lacks that suite | Run `status`; for ARM64 use `ubuntu-ports` |
| `Package 'xyz' has no installation candidate` after Method C | Only `main` is configured | Use Method A or B |
| `NO_PUBKEY` or `Signed-By` errors | Keyring missing | `sudo apt install --reinstall ubuntu-keyring` |
| `speed test of ... produced no usable sample` | Mirror lacks `ls-lR.gz`, or the link is very slow | Use `check_mirrors.sh --fastest Ubuntu` |
| `Selected mirror lacks noble-security for architecture amd64; nothing changed.` | The fastest mirror is incomplete | Nothing changed; rerun, or use Method B with a complete mirror |
| `--apply-system-repo requires --yes ...` | Non-interactive run | Add `--yes` |
| `Error: request to ... failed: ... i/o timeout` | Network, DNS or proxy | Retry with `--dns`; the CLI honors `HTTPS_PROXY` and `HTTP_PROXY` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. Ubuntu 23.04 and later block system-wide `pip install`; `pip config` still works and the index applies inside virtual environments.
