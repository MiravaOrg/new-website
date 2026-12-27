---
title: "Rocky Linux and AlmaLinux"
description: "Rocky Linux and AlmaLinux are both rebuilds of RHEL, use the same repository layout, and are handled by the same code in check_mirrors.sh."
---

Rocky Linux and AlmaLinux are both rebuilds of RHEL, use the same repository layout, and are handled by the same code in `check_mirrors.sh`. This one guide covers both. Where a command differs, it is shown for each.

Both are supported through `check_mirrors.sh`, which adds Mirava BaseOS, AppStream and Extras repositories with top priority. The mirava CLI has no DNF commands; here it is used only for language tools.

## 1. Introduction

Both install software with DNF. The stock repos (`baseos`, `appstream`, `extras`) are defined in `/etc/yum.repos.d/rocky*.repo` (Rocky) or `/etc/yum.repos.d/almalinux-*.repo` (AlmaLinux) and find mirrors through `mirrorlist=https://mirrors.rockylinux.org/...` or `https://mirrors.almalinux.org/...`, hosts outside Iran.

`check_mirrors.sh` leaves those files untouched and writes `/etc/yum.repos.d/mirava.repo` with `mirava-baseos`, `mirava-appstream` and (when the mirror has it) `mirava-extras`, all at `priority=1` so DNF prefers them. The stock repos stay enabled as a fallback; when they are unreachable you disable them (step 9).

## 2. Supported versions and architectures

| Item | Rocky or AlmaLinux 8, 9, 10 on x86\_64 | ARM64 (aarch64) |
| --- | --- | --- |
| mirava CLI binary (language tools) | Yes | Yes |
| `check_mirrors.sh` benchmark and apply | Yes | Yes (uses `aarch64` paths) |
| CLI test or switch of DNF repos | No (not implemented) | No |

The script takes the major version from `VERSION_ID` (`9.6` becomes `9`) and checks `<root>/9/BaseOS/<arch>/os` and `<root>/9/AppStream/<arch>/os` for valid `repodata/repomd.xml`. If the mirror only has the full version folder (`9.6`), it uses that.

**sudo note:** sudo’s `secure_path` on both systems leaves out `/usr/local/bin`, so `sudo mirava` prints `command not found`. When a mirava command needs root, use `sudo "$(command -v mirava)"`.

## 3. Install Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
sudo dnf install -y git curl python3 dnf-plugins-core
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

On ARM64 replace `amd64` with `arm64` in the download and `tar` lines. The checksum line must print `mirava-linux-amd64.tar.gz: OK`.

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output on Rocky 9.6 (on AlmaLinux the IDs read `almalinux` and `AlmaLinux`):

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              rocky
Version:            9.6
Codename:           unknown
Package manager:    dnf
Repository family:  Rocky
Auto-apply backend: yes
```

## 5. Find available mirrors

Rocky:

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (Rocky|Rocky Linux)$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

AlmaLinux:

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - AlmaLinux$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

Each has five entries in v3.4.1. Rocky: four tagged `Rocky` (IUT, Liara, AminIDC, linuxmirrors.ir) and FreeDif tagged `Rocky Linux`; Rocky usually lives at `<host>/rocky/`. AlmaLinux: including MobinHost Full and 0-1 Cloud Mirror; it usually lives at `<host>/almalinux/`.

Set the variables the next steps use. Pick the `MIRROR` line for your system:

```bash
MIRROR=https://repo.iut.ac.ir/rocky            # Rocky
MIRROR=https://mirror.mobinhost.com/almalinux  # AlmaLinux
MAJOR=$(rpm -E %rhel)
ARCH=$(uname -m)
```

## 6. Test mirror availability

Check the same metadata files the script validates (a manual check with curl):

```bash
curl -fsSI "$MIRROR/$MAJOR/BaseOS/$ARCH/os/repodata/repomd.xml" | head -1
curl -fsSI "$MIRROR/$MAJOR/AppStream/$ARCH/os/repodata/repomd.xml" | head -1
```

Both must print `HTTP/1.1 200 OK` or `HTTP/2 200`.

## 7. Test download speed

```bash
~/Mirava/check_mirrors.sh --fastest Rocky       # Rocky
~/Mirava/check_mirrors.sh --fastest AlmaLinux   # AlmaLinux
```

The script validates BaseOS and AppStream for your version and architecture on every matching entry, samples each valid one twice, prints a ranked table in Mbps, and asks `Apply '<name>' using the detected dnf backend? [y/N]`. Answer `N` to only measure. On Rocky, the FreeDif entry is tagged differently; measure it with `--fastest "Rocky Linux"` (it will not offer to apply).

## 8. Check package availability

```bash
dnf --repofrompath=mirava-test,"$MIRROR/$MAJOR/AppStream/$ARCH/os" --repo=mirava-test repoquery nginx
```

A line such as `nginx-2:1.20.1-22.el9.x86_64` means the package is there. Use `BaseOS` instead of `AppStream` for base packages such as `curl`.

## 9. Configure DNF to use the mirror

Back up first:

```bash
sudo cp -a /etc/yum.repos.d /root/yum.repos.d.bak
```

### Method A (recommended): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

Type `y` at the prompt. The script writes `/etc/yum.repos.d/mirava.repo`, for example on Rocky:

```
[mirava-baseos]
name=Mirava Rocky BaseOS - IUT (Isfahan University of Technology)
baseurl=https://repo.iut.ac.ir/rocky/9/BaseOS/x86_64/os
enabled=1
gpgcheck=1
repo_gpgcheck=0
priority=1
cost=1
skip_if_unavailable=1
```

with matching `[mirava-appstream]` and `[mirava-extras]` sections. It validates with `dnf -y --disablerepo='*' --enablerepo='mirava-*' makecache --refresh`, prints `✅ Mirava DNF repository priority applied. Backup: /var/backups/mirava/rpm-...`, and removes the file again on failure. Unattended: `~/Mirava/check_mirrors.sh --apply-system-repo --yes`.

When the official mirror host is unreachable, disable the stock repos so DNF stops waiting for them:

```bash
sudo dnf config-manager --set-disabled baseos appstream extras
```

### Method B (a mirror you choose): write the repo by hand

```bash
sudo tee /etc/yum.repos.d/mirava.repo >/dev/null <<EOT
[mirava-baseos]
name=Mirava BaseOS
baseurl=$MIRROR/\$releasever/BaseOS/\$basearch/os
gpgcheck=1
priority=1

[mirava-appstream]
name=Mirava AppStream
baseurl=$MIRROR/\$releasever/AppStream/\$basearch/os
gpgcheck=1
priority=1
EOT
sudo dnf makecache --refresh
```

DNF fills in `$releasever` with your release (for example `9`) and `$basearch` with `x86_64` or `aarch64`.

## 10. Verify the new configuration

```bash
dnf repolist
dnf info nginx
```

`dnf repolist` lists the `mirava-*` repos, and `dnf info` shows `Repository : mirava-appstream` (or `mirava-baseos`).

## 11. Restore the original configuration

```bash
sudo rm -f /etc/yum.repos.d/mirava.repo
sudo dnf config-manager --set-enabled baseos appstream extras
sudo dnf makecache --refresh
```

If a `mirava.repo` existed before you ran the script, its copy is in `/var/backups/mirava/rpm-YYYYMMDD-HHMMSS/`. To return everything: `sudo rm -rf /etc/yum.repos.d && sudo cp -a /root/yum.repos.d.bak /etc/yum.repos.d`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Curl error (6): Couldn't resolve host name ... mirrors.rockylinux.org` (or `mirrors.almalinux.org`) | Stock repos enabled and unreachable | Disable them as in Method A |
| `Mirror does not expose compatible Rocky BaseOS metadata.` (or `AlmaLinux`) | Mirror lacks your version or architecture | Pick another mirror |
| `Public key for ... is not installed` | Distribution key not imported; `mirava.repo` has no `gpgkey=` | Rocky: `sudo rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-Rocky-$(rpm -E %rhel)`; AlmaLinux: `sudo rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-AlmaLinux*` |
| `No such command: config-manager` | Plugin missing | `sudo dnf install -y dnf-plugins-core` |
| `dnf metadata refresh failed; rolling back Mirava repo file.` | Metadata broken or unreachable | Nothing changed; retry or pick another mirror |
| `No valid/reachable repository was found for 'Rocky'` | No matching entry reachable | Check network; try Method B with another mirror |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker work the same on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. Here, `set docker` applies to Docker Engine only, not Podman, and needs `sudo "$(command -v mirava)"`.
