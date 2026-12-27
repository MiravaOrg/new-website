---
title: "Linux on ARM devices"
description: "On 64-bit ARM (aarch64), the mirava CLI runs everywhere and check_mirrors.sh can switch Debian, Raspberry Pi OS (64-bit), Ubuntu, Fedora, Rocky, AlmaLinux…"
---

On 64-bit ARM (aarch64), the mirava CLI runs everywhere and `check_mirrors.sh` can switch Debian, Raspberry Pi OS (64-bit), Ubuntu, Fedora, Rocky, AlmaLinux, Alpine and openSUSE Leap; 32-bit ARM boards have no CLI binary, and Arch Linux ARM and Manjaro ARM are not supported.

## 1. Introduction

ARM boards (Raspberry Pi, Orange Pi, Rock Pi, Jetson, ARM cloud servers such as AWS Graviton) run the same distributions as PCs, but some distributions keep ARM packages in a different place:

| Distribution | Where ARM64 packages live | Mirava handles it |
| --- | --- | --- |
| Debian, Raspberry Pi OS (64-bit) | Same archive as x86\_64 | Yes: script and CLI |
| Ubuntu | A separate archive, `ubuntu-ports` (`ports.ubuntu.com`) | Script only: it tries `ubuntu-ports` paths; `mirava set ubuntu` writes `/ubuntu` and breaks |
| Fedora, Rocky, AlmaLinux | Same tree, `aarch64` folders | Script (uses `aarch64`) |
| Alpine | Same tree, `aarch64` folders | Script |
| openSUSE Leap | Same tree | Script |
| openSUSE Tumbleweed | `ports/aarch64/` | No: the script writes x86\_64 paths |
| Arch Linux ARM | Different project and layout (`$arch/$repo`) | No |
| Manjaro ARM | `arm-stable` and similar branches | Not verified |

First find out what you have:

```bash
uname -m
grep -E '^(ID|ID_LIKE|VERSION_ID|VERSION_CODENAME)=' /etc/os-release
```

`aarch64` means 64-bit ARM. `armv7l` or `armv6l` means 32-bit.

## 2. Supported versions and architectures

| Item | aarch64 (ARM64) | armv7 / armhf (32-bit) |
| --- | --- | --- |
| mirava CLI release binary | Yes, `mirava-linux-arm64.tar.gz` | No release binary |
| Build the CLI from source | Yes | Compiles (`GOARCH=arm GOARM=7`, checked for this guide); not run on hardware |
| `check_mirrors.sh` | Yes | Yes (uses `armhf` for APT, `armv7` for Alpine) |

Raspberry Pi OS 32-bit reports `ID=raspbian`, which the script treats as a Debian derivative: it benchmarks but does not apply. The 64-bit edition reports `ID=debian` and is fully supported.

## 3. Install Mirava CLI

On aarch64:

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-arm64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-arm64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

The checksum step must print `mirava-linux-arm64.tar.gz: OK`.

On 32-bit ARM, build it from source on another computer with Go 1.26.3 or later and copy the file over:

```bash
git clone https://github.com/MiravaOrg/mirava-cli.git
cd mirava-cli
GOOS=linux GOARCH=arm GOARM=7 CGO_ENABLED=0 go build -o mirava-armv7 .
scp mirava-armv7 pi@raspberrypi.local:/tmp/mirava
```

Then on the board: `sudo install -m 0755 /tmp/mirava /usr/local/bin/mirava`. Use `GOARM=6` for a Raspberry Pi Zero or Pi 1.

Install the script on any ARM board with your distribution’s package manager, for example on Debian and Raspberry Pi OS:

```bash
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## 4. Verify the installation

```bash
mirava
file /usr/local/bin/mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected on Raspberry Pi OS 64-bit (Debian 13 base):

```
mirava cli version 0.3.3 -- Core version v0.4.6
/usr/local/bin/mirava: ELF 64-bit LSB executable, ARM aarch64, version 1 (SYSV), statically linked, stripped
OS ID:              debian
Version:            13
Codename:           trixie
Package manager:    apt-get
Repository family:  Debian
Auto-apply backend: yes
```

If `mirava` prints `cannot execute binary file: Exec format error`, you downloaded the wrong architecture.

## 5. Find available mirrors

Use the list command from your distribution’s guide. Two ARM-specific notes:

- **Ubuntu on ARM:** look for mirrors with an `ubuntu-ports` folder. The list has one entry tagged `Ubuntu ports` (`MIT -> https://mirrors.mit.edu`); Iranian Ubuntu mirrors may also carry `ubuntu-ports` without the tag, so open them in a browser to check.
- **Raspberry Pi OS:** the Debian packages come from any Debian mirror; Raspberry Pi’s own repo (`archive.raspberrypi.com`) is in `/etc/apt/sources.list.d/raspi.sources` (or `raspi.list`) and is not mirrored in the list (one `Raspbian` entry points to MIT).

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (Ubuntu ports|Raspbian)$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

## 6. Test mirror availability

Debian and Raspberry Pi OS (64-bit):

```bash
MIRROR=https://repo.iut.ac.ir
mirava debian status "$MIRROR/debian/"
```

Ubuntu on ARM (manual curl, because the CLI’s Ubuntu check reads only the release file, which does not prove ARM packages exist):

```bash
curl -fsSI "$MIRROR/ubuntu-ports/dists/noble/main/binary-arm64/Packages.gz" | head -1
```

A `200` status means the mirror has ARM64 Ubuntu packages.

## 7. Test download speed

```bash
mirava debian speed "$MIRROR/debian/" -t 15
~/Mirava/check_mirrors.sh --system-repo
```

The script detects your architecture with `dpkg --print-architecture` (APT) or `uname -m` (others), validates candidates for it, and ranks them; answer `N` at the `Apply ...? [y/N]` prompt to only measure. On Ubuntu ARM it also adds the `Ubuntu ports` entries to the candidates.

## 8. Check package availability

Always pass the architecture to the CLI, which assumes `amd64` otherwise:

```bash
mirava debian package "$MIRROR/debian/" curl -a arm64 -r trixie -c main
mirava ubuntu package "$MIRROR/ubuntu-ports/" curl -a arm64 -r noble -c main
```

Expected output:

```
Status: ✅ EXISTS
URL: https://repo.iut.ac.ir/debian/
Package: curl
Version: 8.14.1-2
```

Use `-a armhf` on 32-bit boards.

## 9. Configure the package manager to use the mirror

Back up first with the command from your distribution’s guide (for APT: `sudo cp -a /etc/apt/sources.list /etc/apt/sources.list.d /root/` ). Then:

- **Debian, Raspberry Pi OS 64-bit, Fedora, Rocky, AlmaLinux, Alpine, openSUSE Leap:** run `~/Mirava/check_mirrors.sh --system-repo` and type `y`; the script writes ARM paths. Details are in each distribution’s guide.
- **Ubuntu on ARM:** run the same script command, or switch by hand on Ubuntu 24.04 and later:

```bash
sudo sed -i -E "s#https?://ports\.ubuntu\.com/ubuntu-ports/?#$MIRROR/ubuntu-ports/#g" /etc/apt/sources.list.d/ubuntu.sources
sudo apt update
```

(on 23.10 and earlier, edit `/etc/apt/sources.list`). Do not use `mirava set ubuntu` on ARM.

- **Raspberry Pi OS 32-bit (`raspbian`), Arch Linux ARM, Manjaro ARM, Tumbleweed ARM:** no Mirava switch; edit the repo file by hand only if you find a mirror that carries your exact repository.

## 10. Verify the new configuration

```bash
sudo apt update          # Debian, Ubuntu, Raspberry Pi OS
dnf repolist             # Fedora, Rocky, AlmaLinux
apk update               # Alpine
zypper lr -P             # openSUSE
```

The mirror’s address should appear in the output, with your architecture in the paths (`arm64`, `aarch64` or `armhf`).

## 11. Restore the original configuration

Copy back your backup, or the script’s copy from `/var/backups/mirava/<kind>-YYYYMMDD-HHMMSS/`, as shown in your distribution’s guide. For an Ubuntu ARM manual edit:

```bash
sudo cp -a /root/sources.list.d/ubuntu.sources /etc/apt/sources.list.d/ubuntu.sources
sudo apt update
```

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `cannot execute binary file: Exec format error` | Wrong binary for the CPU | Use `arm64` on aarch64; build for `arm` on 32-bit |
| `E: The repository '.../ubuntu noble Release' does not have a Release file` or missing `binary-arm64` | `/ubuntu` used instead of `/ubuntu-ports` | Point at `ubuntu-ports`; restore if `mirava set ubuntu` was run |
| `Selected mirror lacks noble for architecture arm64; nothing changed.` | Mirror has no ARM Ubuntu | Pick a mirror with `ubuntu-ports` |
| Package `NOT FOUND` on ARM | The CLI assumed `amd64` | Add `-a arm64` or `-a armhf` |
| `Detected 'raspbian' is a derivative/unsupported auto-apply target` | 32-bit Raspberry Pi OS | Expected; edit `/etc/apt/sources.list` by hand |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. Everything works as on x86\_64; Docker pulls work when the image publishes an ARM variant.
