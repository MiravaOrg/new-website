---
title: "openSUSE (Leap, Tumbleweed, MicroOS)"
description: "openSUSE is supported through check_mirrors.sh, which adds Mirava Zypper repositories at priority 1 on Leap, Tumbleweed and the transactional MicroOS family."
---

openSUSE is supported through `check_mirrors.sh`, which adds Mirava Zypper repositories at priority 1 on Leap, Tumbleweed and the transactional MicroOS family; the mirava CLI has no Zypper commands and is used here only for language tools.

## 1. Introduction

openSUSE installs software with Zypper. Repositories are `.repo` files in `/etc/zypp/repos.d/`; the stock ones are named `repo-oss`, `repo-non-oss`, `repo-update` and a few more (see yours with `zypper lr`), and they fetch from `download.opensuse.org`, which redirects to mirrors worldwide.

`check_mirrors.sh` keeps those repos and adds `/etc/zypp/repos.d/mirava.repo` with `priority=1` (Zypper prefers the lowest number; stock repos use 99). When the stock host is unreachable you disable the stock repos (step 9).

## 2. Supported versions and architectures

| Item | Leap (x86\_64) | Tumbleweed (x86\_64) | MicroOS, Aeon, Kalpa | ARM64 (aarch64) |
| --- | --- | --- | --- | --- |
| mirava CLI binary (language tools) | Yes | Yes | Yes | Yes |
| `check_mirrors.sh` apply | Yes | Yes | Yes (`ID` starts with `opensuse`) | Leap: yes. Tumbleweed: no, see below |
| CLI test or switch of Zypper repos | No | No | No | No |

What the script checks before writing anything:

- **Leap:** `<root>/distribution/leap/<VERSION_ID>/repo/oss` must have valid `repodata/repomd.xml`; it also adds `non-oss`, `update/leap/<ver>/oss` and `update/leap/<ver>/non-oss` when present. If a newer Leap uses a different folder layout on the mirror, the check fails and nothing changes.
- **Tumbleweed:** `<root>/tumbleweed/repo/oss`, plus `non-oss` and `update/tumbleweed` when present.

Tumbleweed for aarch64 is published under `ports/aarch64/`, but the script always uses the x86\_64 paths; the check can pass while the repo holds no aarch64 packages. Do not apply it on ARM Tumbleweed.

## 3. Install Mirava CLI

```bash
sudo zypper install -y curl tar git python3
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

On ARM64 use `mirava-linux-arm64.tar.gz`. On MicroOS and Aeon, install the tools with `sudo transactional-update pkg install curl git python3` and reboot first, or run them from a toolbox or distrobox container. openSUSE’s sudo asks for the **root** password by default, not yours.

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output on Tumbleweed:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              opensuse-tumbleweed
Version:            20261210
Codename:           unknown
Package manager:    zypper
Repository family:  OpenSUSE
Auto-apply backend: yes
```

On Leap, `OS ID` is `opensuse-leap` and `Version` is your release, for example `15.6`.

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - OpenSUSE$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

Four entries in v3.4.1, including `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` and `ArvanCloud Consolidated Mirror -> https://mirror.arvancloud.ir`. openSUSE usually lives at `<host>/opensuse/`.

```bash
MIRROR=https://repo.iut.ac.ir/opensuse
```

## 6. Test mirror availability

Check the metadata file the script checks (manual curl). Tumbleweed:

```bash
curl -fsSI "$MIRROR/tumbleweed/repo/oss/repodata/repomd.xml" | head -1
```

Leap (replace `15.6` with your `VERSION_ID`):

```bash
curl -fsSI "$MIRROR/distribution/leap/15.6/repo/oss/repodata/repomd.xml" | head -1
```

A `200` status means the repo is there.

## 7. Test download speed

```bash
~/Mirava/check_mirrors.sh --fastest OpenSUSE
```

The script validates the OSS repo for your release on each entry, samples each valid one twice, prints a ranked table in Mbps, and asks `Apply '<name>' using the detected zypper backend? [y/N]`. Answer `N` to only measure.

## 8. Check package availability

Add the mirror as a temporary, disabled repo and search it without touching your real configuration:

```bash
sudo zypper addrepo --disable "$MIRROR/tumbleweed/repo/oss" mirava-test
sudo zypper --plus-content mirava-test search -s --repo mirava-test htop
sudo zypper removerepo mirava-test
```

A row with `htop` and a version means the mirror has it. Use the Leap path from step 6 on Leap.

## 9. Configure Zypper to use the mirror

Back up first:

```bash
sudo cp -a /etc/zypp/repos.d /root/zypp-repos.d.bak
```

### Method A (recommended): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

Type `y`. On Tumbleweed the script writes `/etc/zypp/repos.d/mirava.repo` with sections like:

```
[mirava-oss]
name=Mirava Tumbleweed OSS - IUT (Isfahan University of Technology)
enabled=1
autorefresh=1
baseurl=https://repo.iut.ac.ir/opensuse/tumbleweed/repo/oss
type=rpm-md
gpgcheck=1
priority=1
```

plus `mirava-non-oss` and `mirava-update` when the mirror has them (on Leap: `mirava-update-oss` and `mirava-update-non-oss`). It refreshes each new repo with `zypper --non-interactive --gpg-auto-import-keys refresh`, prints `✅ Mirava Zypper repositories applied with priority 1. Backup: /var/backups/mirava/zypper-...`, and removes the file if a refresh fails. Unattended: `~/Mirava/check_mirrors.sh --apply-system-repo --yes`.

When `download.opensuse.org` is unreachable, disable the stock repos (use the aliases `zypper lr` shows):

```bash
sudo zypper modifyrepo --disable repo-oss repo-non-oss repo-update
```

On MicroOS, Aeon and Kalpa, install packages afterwards with `sudo transactional-update pkg install <name>` and reboot.

### Method B (a mirror you choose): add repos by hand

Tumbleweed:

```bash
sudo zypper addrepo --priority 1 --refresh "$MIRROR/tumbleweed/repo/oss" mirava-oss
sudo zypper addrepo --priority 1 --refresh "$MIRROR/update/tumbleweed" mirava-update
sudo zypper --gpg-auto-import-keys refresh
```

Leap (the backslash keeps `$releasever` for Zypper to fill in):

```bash
sudo zypper addrepo --priority 1 --refresh "$MIRROR/distribution/leap/\$releasever/repo/oss" mirava-oss
sudo zypper addrepo --priority 1 --refresh "$MIRROR/update/leap/\$releasever/oss" mirava-update
sudo zypper --gpg-auto-import-keys refresh
```

## 10. Verify the new configuration

```bash
zypper lr -P
zypper info htop
```

`zypper lr -P` lists repos with priorities; the `mirava-*` repos show priority `1`. `zypper info htop` shows `Repository : Mirava ...`.

## 11. Restore the original configuration

```bash
sudo rm -f /etc/zypp/repos.d/mirava.repo
sudo zypper removerepo mirava-oss mirava-update 2>/dev/null
sudo zypper modifyrepo --enable repo-oss repo-non-oss repo-update
sudo zypper refresh
```

The second line only matters after Method B. Full rollback from your copy: `sudo rm -rf /etc/zypp/repos.d && sudo cp -a /root/zypp-repos.d.bak /etc/zypp/repos.d`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Selected mirror lacks openSUSE Leap 16.0 OSS metadata.` | The mirror lacks your release, or uses another layout | Nothing changed; pick another mirror or use Method B with the mirror’s real path |
| `Repository 'repo-oss' is invalid` or long timeouts on `download.opensuse.org` | Stock repos unreachable | Disable them as in Method A |
| `zypper refresh failed; rolling back Mirava repo file.` | Bad metadata or key problem | Nothing changed; retry |
| `Signature verification failed` | New repo key | Run `sudo zypper --gpg-auto-import-keys refresh` and confirm the key fingerprint belongs to openSUSE |
| Packages missing on ARM Tumbleweed | x86\_64 paths applied | Restore; use the `ports/aarch64/tumbleweed` path manually |
| `Zypper auto-apply is only enabled on openSUSE.` | Not an openSUSE `ID` (for example SLES) | SLES is not supported |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. If sudo reports `command not found`, use `sudo "$(command -v mirava)"`.
