---
title: "Gentoo"
description: "Gentoo is not supported by Mirava’s repository tools: neither the CLI nor check_mirrors.sh knows Portage."
---

Gentoo is not supported by Mirava’s repository tools: neither the CLI nor `check_mirrors.sh` knows Portage. The CLI still runs on Gentoo for language tools, and this guide shows the manual Portage settings for the one Gentoo mirror in the list.

## 1. Introduction

Gentoo’s package manager, Portage (`emerge`), uses mirrors in two ways:

- **Distfiles** (source tarballs) come from the hosts in `GENTOO_MIRRORS` in `/etc/portage/make.conf`.
- **The ebuild repository** is synced with `emerge --sync`, using the `sync-uri` in `/etc/portage/repos.conf/gentoo.conf` (rsync or git).

What Mirava does here, from source: `check_mirrors.sh` looks for `apt-get`, `dnf`, `yum`, `microdnf`, `pacman`, `apk` or `zypper` and finds none, so it cannot bootstrap or apply anything (`Could not map this Linux distribution to a supported repository family`). The CLI has no Portage commands. The mirror list has one entry tagged `Gentoo` and `Gentoo Portage`: `MIT -> https://mirrors.mit.edu`, which is outside Iran.

## 2. Supported versions and architectures

| Item | amd64 | arm64 |
| --- | --- | --- |
| mirava CLI binary (language tools) | Yes | Yes |
| Portage through Mirava | No | No |
| `check_mirrors.sh` | No (no supported package manager) | No |

Gentoo is rolling.

## 3. Install Mirava CLI

As root (or with `sudo` if you installed it):

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
install -m 0755 mirava /usr/local/bin/mirava
```

On arm64 use `mirava-linux-arm64.tar.gz`. If `curl` is missing, use `wget` instead of `curl -LO`, or `emerge --ask net-misc/curl`.

## 4. Verify the installation

```bash
mirava
```

Expected output: `mirava cli version 0.3.3 -- Core version v0.4.6`.

## 5. Find available mirrors

```bash
curl -fsSL https://raw.githubusercontent.com/MiravaOrg/Mirava/refs/heads/main/mirrors_list.yaml -o /tmp/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (Gentoo|Gentoo Portage)$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

Expected output:

```
MIT -> https://mirrors.mit.edu
MIT -> https://mirrors.mit.edu
```

Iranian general-purpose mirrors in the list may also carry `gentoo/` without being tagged; open them in a browser to check.

```bash
MIRROR=https://mirrors.mit.edu/gentoo-distfiles
```

## 6. Test mirror availability

No Mirava command tests Gentoo mirrors. A distfiles mirror has a `distfiles/layout.conf` file (manual curl):

```bash
curl -fsSI "$MIRROR/distfiles/layout.conf" | head -1
```

A `200` status means it is a working distfiles mirror.

## 7. Test download speed

Manual, with curl:

```bash
curl -o /dev/null -w 'speed: %{speed_download} bytes/s\n' "$MIRROR/snapshots/portage-latest.tar.xz" --max-time 15
```

If the mirror has no snapshots, use any large file you see in its listing.

## 8. Check package availability

Portage builds from source, so “available” means its source tarball is on the mirror. Ask Portage which files a package needs, then test one:

```bash
emerge --pretend --fetchonly app-misc/hello
```

The output lists the source URLs; a successful `emerge --fetchonly app-misc/hello` after step 9 confirms the mirror serves them.

## 9. Configure Portage to use the mirror (manual)

Back up, then put the mirror first in `GENTOO_MIRRORS`:

```bash
cp -a /etc/portage/make.conf /root/make.conf.bak
echo "GENTOO_MIRRORS=\"$MIRROR\"" >> /etc/portage/make.conf
```

For the ebuild repository, only switch `sync-uri` if your mirror offers rsync or git for Gentoo; most do not, so keep the default.

## 10. Verify the new configuration

```bash
portageq envvar GENTOO_MIRRORS
emerge --fetchonly app-misc/hello
```

The first command prints your mirror; the second downloads from it.

## 11. Restore the original configuration

```bash
cp -a /root/make.conf.bak /etc/portage/make.conf
```

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Could not map this Linux distribution to a supported repository family.` | `check_mirrors.sh` on Gentoo | Expected; use the manual steps |
| `!!! Couldn't download '...'. Aborting.` | Mirror lacks the file | Add a second mirror to `GENTOO_MIRRORS`, separated by a space |
| `emerge --sync` hangs | Upstream rsync unreachable | Use `emerge-webrsync` from a reachable mirror’s `snapshots/`, if it has one |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. On OpenRC, apply `set docker` with `rc-service docker restart`.
