---
title: "Kali Linux"
description: "Kali Linux is not supported by Mirava’s repository tools, and one of them can break Kali’s sources, so this guide uses the CLI only for language tools and…"
---

Kali Linux is not supported by Mirava’s repository tools, and one of them can break Kali’s sources, so this guide uses the CLI only for language tools and shows a safe manual switch to the two Kali mirrors in the Mirava list.

## 1. Introduction

Kali is a rolling distribution based on Debian testing. It installs software with APT from a single suite, `kali-rolling`, configured in `/etc/apt/sources.list`:

```
deb http://http.kali.org/kali kali-rolling main contrib non-free non-free-firmware
```

What Mirava does on Kali, verified from source:

- **`mirava set debian` breaks Kali.** Kali lists `debian` in `ID_LIKE`, so the command is allowed; its built-in mirror check usually stops it, but with --force it goes ahead. It reads `VERSION_ID` (a year such as `2025.4`) as “Debian 2025”, renames `/etc/apt/sources.list` to `sources.list.mirava-bak`, and writes a Debian `/debian` URL with suite `kali-rolling`, which does not exist. APT is left with no working source. **Never run it on Kali.**
- **`mirava debian status` and `mirava apt status` fail on Kali mirrors**, because they probe only `noble`, `stable`, `trixie`, `bookworm` and `jammy`.
- **`check_mirrors.sh`** maps Kali to the Debian family, finds no Debian mirror with a `kali-rolling` suite, and will not apply anything. It can still measure the Kali entries in the list with `--fastest Kali`.

## 2. Supported versions and architectures

| Item | x86\_64 (amd64) | ARM64 (arm64) |
| --- | --- | --- |
| mirava CLI binary | Yes | Yes |
| CLI tests of Kali repos | No | No |
| `mirava set debian` | Unsafe: breaks sources | Unsafe |
| `check_mirrors.sh --fastest Kali` | Yes (reachability and speed) | Yes |
| Automatic switch | No | No |

## 3. Install Mirava CLI

Run as your normal user; Kali uses `sudo` by default.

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

On ARM64 (for example Kali on a Raspberry Pi 4 or 5), use `mirava-linux-arm64.tar.gz`.

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              kali
Version:            2025.4
Codename:           kali-rolling
Package manager:    apt-get
Repository family:  Debian
Auto-apply backend: no
```

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Kali$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

Expected output:

```
Shatel -> https://mirror.shatel.ir
FreeDif -> https://mirror.freedif.org/
```

Kali mirrors normally serve the archive at `<host>/kali/`. Save the host:

```bash
MIRROR=https://mirror.shatel.ir
```

## 6. Test mirror availability

The CLI cannot test a Kali repo, so use curl (manual, not a Mirava command):

```bash
curl -fsSI "$MIRROR/kali/dists/kali-rolling/InRelease" | head -1
```

`HTTP/1.1 200 OK` or `HTTP/2 200` means the suite is there; `404` means a different path or no Kali repo.

## 7. Test download speed

```bash
~/Mirava/check_mirrors.sh --fastest Kali
```

The script checks each Kali entry, downloads 1 MB twice, and prints a `RANK  MIRROR  SPEED  TTFB  HTTP  PACKAGE ROOT` table in Mbps. Because Kali is not the detected system family, it does not offer to apply anything.

A manual alternative: `curl -o /dev/null -w '%{speed_download}\n' "$MIRROR/kali/dists/kali-rolling/main/binary-amd64/Packages.gz"` prints bytes per second.

## 8. Check package availability

Check after switching, with APT itself:

```bash
apt-cache policy nmap
```

The `Candidate:` line and the URL under it confirm that the package comes from your mirror. The CLI’s `mirava apt package` command was not verified against a Kali repo.

## 9. Configure APT to use the mirror (manual)

No Mirava command does this safely on Kali. Back up, then replace the host:

```bash
sudo cp -a /etc/apt/sources.list /root/sources.list.bak
sudo sed -i -E "s#https?://http\.kali\.org/kali/?#$MIRROR/kali/#g" /etc/apt/sources.list
```

The line becomes `deb https://mirror.shatel.ir/kali/ kali-rolling main contrib non-free non-free-firmware`.

## 10. Verify the new configuration

```bash
sudo apt update
```

Expected: `Hit:1 https://mirror.shatel.ir/kali kali-rolling InRelease` (or `Get:1` on the first run), followed by package counts and no errors.

## 11. Restore the original configuration

```bash
sudo cp -a /root/sources.list.bak /etc/apt/sources.list
sudo apt update
```

If `mirava set debian` was ever run on this machine, repair it first:

```bash
sudo mirava reset debian
```

It prints `Removed /etc/apt/sources.list.d/mirava.sources`, `Restored /etc/apt/sources.list from backup` and `✅ apt sources restored for debian`. If it says `/etc/apt/sources.list has no mirava backup`, copy your own backup back as above.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `E: The repository '.../debian kali-rolling Release' does not have a Release file` | `mirava set debian` was run | `sudo mirava reset debian` |
| `Error: request to ... failed: invalid mirror` from `mirava debian status` | The CLI only knows Debian suite names | Use the curl test in step 6 |
| `No valid/reachable repository was found for 'Debian'` | `--system-repo` looked for Debian mirrors with `kali-rolling` | Expected; use `--fastest Kali` |
| `NO_PUBKEY ... or Missing key ...` | Kali keyring outdated | `sudo apt install --reinstall kali-archive-keyring` from a working source |
| `404 Not Found` on package files | Mirror out of sync with Kali | Try the other mirror, or wait for its next sync |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page.
