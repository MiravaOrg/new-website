---
title: "Fedora"
description: "Fedora is supported through check_mirrors.sh, which adds a Mirava DNF repository with top priority."
---

Fedora is supported through `check_mirrors.sh`, which adds a Mirava DNF repository with top priority; the mirava CLI has no DNF commands, so it is used here only for language tools.

## 1. Introduction

Fedora installs software with DNF (DNF5 since Fedora 41). Repository definitions are `.repo` files in `/etc/yum.repos.d/`; the stock `fedora` and `updates` repos find mirrors through a `metalink=` address on `mirrors.fedoraproject.org`, which is outside Iran.

`check_mirrors.sh` does not edit those stock files. It writes a separate `/etc/yum.repos.d/mirava.repo` with two repos, `mirava-fedora` and `mirava-fedora-updates`, at `priority=1` (DNF prefers the lowest number; stock repos default to 99). Your stock repos stay enabled as a fallback, which matters for troubleshooting: when the outside world is unreachable, DNF still tries them.

The mirava CLI’s core library lists `yum` and `dnf` as “not implemented yet”, so there is no `mirava dnf` or `mirava set dnf`.

## 2. Supported versions and architectures

| Item | x86\_64 | ARM64 (aarch64) |
| --- | --- | --- |
| mirava CLI binary (language tools) | Yes | Yes |
| `check_mirrors.sh` benchmark and apply | Yes | Yes (uses `aarch64` paths) |
| Fedora Silverblue, Kinoite, CoreOS | Manual only (section 9, Method B) | Manual only |

The script reads your release with `rpm -E %fedora` and checks that the mirror has `linux/releases/<ver>/Everything/<arch>/os` and `linux/updates/<ver>/Everything/<arch>`, both with valid `repodata/repomd.xml`. Any current Fedora release works if the mirror carries it.

## 3. Install Mirava CLI

sudo’s `secure_path` on Fedora leaves out `/usr/local/bin`. That is fine for language tools, which run without sudo; for Docker, use `sudo "$(command -v mirava)"`.

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

On ARM64 use `mirava-linux-arm64.tar.gz`. Install the script:

```bash
sudo dnf install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output (Fedora 43 shown):

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              fedora
Version:            43
Codename:           unknown
Package manager:    dnf
Repository family:  Fedora
Auto-apply backend: yes
```

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Fedora$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

Seven entries in v3.4.1, for example `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` and `0-1 Cloud Mirror -> https://mirror.0-1.cloud`. Fedora usually lives at `<host>/fedora/`. Save it, with your release and architecture:

```bash
MIRROR=https://repo.iut.ac.ir/fedora
VER=$(rpm -E %fedora)
ARCH=$(uname -m)
```

## 6. Test mirror availability

No Mirava command tests a DNF repo directly, so check the metadata file the script checks (manual curl):

```bash
curl -fsSI "$MIRROR/linux/releases/$VER/Everything/$ARCH/os/repodata/repomd.xml" | head -1
curl -fsSI "$MIRROR/linux/updates/$VER/Everything/$ARCH/repodata/repomd.xml" | head -1
```

Both must print `HTTP/1.1 200 OK` or `HTTP/2 200`.

## 7. Test download speed

```bash
~/Mirava/check_mirrors.sh --fastest Fedora
```

The script validates Base and Updates for your release and architecture on every Fedora mirror, samples 1 MB twice from each valid one, and prints:

```
RANK  MIRROR                                SPEED       TTFB   HTTP  PACKAGE ROOT
1     IUT (Isfahan University of Tec  84.10 Mbps      38ms    206  https://repo.iut.ac.ir/fedora
✅ Fastest measured 'Fedora' mirror: IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir/fedora
Apply 'IUT (Isfahan University of Technology)' using the detected dnf backend? [y/N]:
```

Answer `N` to only measure.

## 8. Check package availability

Ask DNF to read the mirror as a temporary repo, without changing any configuration:

```bash
dnf --repofrompath=mirava-test,"$MIRROR/linux/releases/$VER/Everything/$ARCH/os" --repo=mirava-test repoquery curl
```

A line such as `curl-0:8.15.0-2.fc43.x86_64` means the package is there; no output means it is not.

## 9. Configure DNF to use the mirror

Back up the repo folder first:

```bash
sudo cp -a /etc/yum.repos.d /root/yum.repos.d.bak
```

### Method A (recommended): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

Type `y` at the prompt. The script writes `/etc/yum.repos.d/mirava.repo`:

```
[mirava-fedora]
name=Mirava Fedora - IUT (Isfahan University of Technology)
baseurl=https://repo.iut.ac.ir/fedora/linux/releases/43/Everything/x86_64/os
enabled=1
gpgcheck=1
repo_gpgcheck=0
priority=1
cost=1
skip_if_unavailable=1

[mirava-fedora-updates]
name=Mirava Fedora Updates - IUT (Isfahan University of Technology)
baseurl=https://repo.iut.ac.ir/fedora/linux/updates/43/Everything/x86_64
enabled=1
gpgcheck=1
repo_gpgcheck=0
priority=1
cost=1
skip_if_unavailable=1
```

It validates with `dnf -y --disablerepo='*' --enablerepo='mirava-*' makecache --refresh`, prints `✅ Mirava DNF repository priority applied. Backup: /var/backups/mirava/rpm-...`, and removes the file again if validation fails. For unattended runs: `~/Mirava/check_mirrors.sh --apply-system-repo --yes`.

If international access is down, also turn off the stock repos so DNF stops waiting for them (DNF5):

```bash
sudo dnf config-manager setopt fedora.enabled=0 updates.enabled=0 fedora-cisco-openh264.enabled=0
```

### Method B (Silverblue, Kinoite, CoreOS, or a mirror you choose): write the repo by hand

rpm-ostree reads `/etc/yum.repos.d/` too, and `$releasever` and `$basearch` are filled in for you:

```bash
sudo tee /etc/yum.repos.d/mirava.repo >/dev/null <<EOF
[mirava-fedora]
name=Mirava Fedora
baseurl=$MIRROR/linux/releases/\$releasever/Everything/\$basearch/os
enabled=1
gpgcheck=1
priority=1

[mirava-fedora-updates]
name=Mirava Fedora Updates
baseurl=$MIRROR/linux/updates/\$releasever/Everything/\$basearch
enabled=1
gpgcheck=1
priority=1
EOF
```

On regular Fedora, run `sudo dnf makecache --refresh`. On Silverblue and Kinoite, run `rpm-ostree refresh-md` and then `rpm-ostree upgrade`; rpm-ostree ignores `priority`, so also disable the stock repos by setting `enabled=0` in `/etc/yum.repos.d/fedora.repo` and `fedora-updates.repo`.

## 10. Verify the new configuration

```bash
dnf repolist
dnf info curl
```

`dnf repolist` lists `mirava-fedora` and `mirava-fedora-updates`. In `dnf info curl`, the `Repository` line should read `mirava-fedora` or `mirava-fedora-updates`.

## 11. Restore the original configuration

```bash
sudo rm -f /etc/yum.repos.d/mirava.repo
sudo dnf config-manager setopt fedora.enabled=1 updates.enabled=1 fedora-cisco-openh264.enabled=1
sudo dnf makecache --refresh
```

If a `mirava.repo` existed before you ran the script, its old copy is in `/var/backups/mirava/rpm-YYYYMMDD-HHMMSS/`. To return everything to your backup: `sudo rm -rf /etc/yum.repos.d && sudo cp -a /root/yum.repos.d.bak /etc/yum.repos.d`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Failed to download metadata for repo 'fedora'` or a long hang on `mirrors.fedoraproject.org` | Stock repos still enabled and unreachable | Disable them as in Method A |
| `Mirror does not expose compatible Fedora 43 Base/Updates metadata.` | Mirror lacks your release or architecture | Pick another mirror |
| `Public key for ... is not installed` | Fedora key not imported yet; `mirava.repo` has no `gpgkey=` line | `sudo rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-$(rpm -E %fedora)-primary` |
| `dnf metadata refresh failed; rolling back Mirava repo file.` | Mirror metadata broken or unreachable | Nothing changed; retry later or pick another mirror |
| `Unknown argument "--set-disabled"` | DNF4 syntax on DNF5 | Use `setopt <repo>.enabled=0` |
| `sudo: mirava: command not found` | `secure_path` | `sudo "$(command -v mirava)" ...` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. Use `sudo "$(command -v mirava)" set docker ...`. It configures Docker Engine (`docker-ce` or `moby-engine`) only; Podman is not configured by Mirava.
