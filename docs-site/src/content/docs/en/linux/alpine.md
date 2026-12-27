---
title: "Alpine Linux"
description: "Alpine Linux is supported through check_mirrors.sh, which rewrites /etc/apk/repositories to the fastest Mirava mirror and rolls back if apk update fails."
---

Alpine Linux is supported through `check_mirrors.sh`, which rewrites `/etc/apk/repositories` to the fastest Mirava mirror and rolls back if `apk update` fails; the mirava CLI runs on Alpine (it is a static binary) but has no APK commands.

## 1. Introduction

Alpine installs software with APK. Its repository list is a plain text file, `/etc/apk/repositories`, one URL per line, for example:

```
https://dl-cdn.alpinelinux.org/alpine/v3.23/main
https://dl-cdn.alpinelinux.org/alpine/v3.23/community
```

Alpine is small: a fresh install has no `bash`, `curl`, `python3` or `sudo`. Mirava’s script detects this and installs `bash`, `curl` and `ca-certificates` with `apk add` before it starts, then installs `python3` if missing. Run these steps as root, or install `doas` (Alpine’s usual sudo replacement); the script uses `sudo` or `doas` when it is not root.

## 2. Supported versions and architectures

| Item | x86\_64 | aarch64 | Other (armv7, armhf, x86, ppc64le, s390x, riscv64) |
| --- | --- | --- | --- |
| mirava CLI binary | Yes (static, works with musl) | Yes | No binary |
| `check_mirrors.sh` apply | Yes | Yes | Yes, if the mirror carries that architecture |
| CLI test or switch of APK repos | No | No | No |

The script reads your branch (`v3.23`, `edge`, and so on) from the existing repositories file, or from `/etc/alpine-release`, and checks `<root>/<branch>/main/<arch>/APKINDEX.tar.gz` before changing anything.

## 3. Install Mirava CLI

As root:

```sh
apk add curl git bash python3
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
grep ' mirava-linux-amd64.tar.gz$' checksums.txt | sha256sum -c -
tar -xzf mirava-linux-amd64.tar.gz
install -m 0755 mirava /usr/local/bin/mirava
git clone https://github.com/MiravaOrg/Mirava.git /root/Mirava
chmod +x /root/Mirava/check_mirrors.sh
```

BusyBox `sha256sum` has no `--ignore-missing`, so the `grep` picks the one line you need; it must print `mirava-linux-amd64.tar.gz: OK`. On aarch64 use `mirava-linux-arm64.tar.gz`.

## 4. Verify the installation

```sh
mirava
/root/Mirava/check_mirrors.sh --backend-info
```

Expected output on Alpine 3.23:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              alpine
Version:            3.23.2
Codename:           unknown
Package manager:    apk
Repository family:  Alpine
Auto-apply backend: yes
```

## 5. Find available mirrors

```sh
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Alpine$/{print n" -> "u}' /root/Mirava/mirrors_list.yaml
```

Eleven entries in v3.4.1, for example `Liara Linux Mirrors -> https://linux-mirror.liara.ir` and `MobinHost Full -> https://mirror.mobinhost.com`. Alpine usually lives at `<host>/alpine/`.

```sh
MIRROR=https://mirror.mobinhost.com/alpine
BRANCH=v$(cut -d. -f1,2 /etc/alpine-release)
ARCH=$(apk --print-arch)
```

## 6. Test mirror availability

Check the index file the script checks (manual curl):

```sh
curl -fsSI "$MIRROR/$BRANCH/main/$ARCH/APKINDEX.tar.gz" | head -1
```

`HTTP/1.1 200 OK` or `HTTP/2 200` means the mirror carries your branch and architecture.

## 7. Test download speed

```sh
/root/Mirava/check_mirrors.sh --fastest Alpine
```

The script validates each Alpine entry for your branch and architecture, samples each valid one twice, prints a ranked table in Mbps, and asks `Apply '<name>' using the detected apk backend? [y/N]`. Answer `N` to only measure.

## 8. Check package availability

Ask APK to read only the candidate mirror, without changing your configuration:

```sh
apk --repositories-file /dev/null -X "$MIRROR/$BRANCH/main" -X "$MIRROR/$BRANCH/community" --update-cache search -e htop
```

A line such as `htop-3.4.1-r0` means the package is there; no output means it is not.

## 9. Configure APK to use the mirror

Back up first:

```sh
cp -a /etc/apk/repositories /root/repositories.bak
```

### Method A (recommended): check\_mirrors.sh

```sh
/root/Mirava/check_mirrors.sh --system-repo
```

Type `y`. For each line of `/etc/apk/repositories` that matches `.../alpine/<branch>/main`, `community` or `testing`, the script swaps in the mirror if that repo exists there for your architecture, keeps any `@tag` prefixes, and leaves other lines alone. It then runs `apk update`, prints `✅ Alpine APK mirror applied. Backup: /var/backups/mirava/apk-...`, and restores the old file if the update fails. Unattended: `/root/Mirava/check_mirrors.sh --apply-system-repo --yes`.

### Method B (a mirror you choose): edit the file

```sh
sed -i "s#https\?://dl-cdn\.alpinelinux\.org/alpine#$MIRROR#" /etc/apk/repositories
apk update
```

## 10. Verify the new configuration

```sh
cat /etc/apk/repositories
apk update
```

Expected:

```
https://mirror.mobinhost.com/alpine/v3.23/main
https://mirror.mobinhost.com/alpine/v3.23/community
fetch https://mirror.mobinhost.com/alpine/v3.23/main/x86_64/APKINDEX.tar.gz
fetch https://mirror.mobinhost.com/alpine/v3.23/community/x86_64/APKINDEX.tar.gz
v3.23.2-12-g0a1b2c3d4e [https://mirror.mobinhost.com/alpine/v3.23/main]
OK: 26443 distinct packages available
```

## 11. Restore the original configuration

```sh
cp -a /root/repositories.bak /etc/apk/repositories
apk update
```

The script’s copy is also in `/var/backups/mirava/apk-YYYYMMDD-HHMMSS/repositories`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Selected mirror lacks Alpine v3.23 main/x86_64 index.` | Mirror lacks your branch or architecture | Pick another mirror |
| `Community index was not detected; any existing community entry will be preserved on its old mirror.` | Mirror has `main` only | Expected; `community` stays on the old host |
| `apk update failed; restoring repositories file.` | Mirror broken or unreachable | Nothing changed |
| `ERROR: Could not install bash/curl/ca-certificates automatically.` | No network to any repo, or not root | Run as root; fix `/etc/apk/repositories` by hand first (Method B) |
| `ERROR: ... UNTRUSTED signature` | Keys missing | `Copy /etc/apk/keys from a trusted Alpine machine of the same release; never disable signature checks` |
| `mirava: not found` | `/usr/local/bin` not on `PATH` in your shell | Use `/usr/local/bin/mirava` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. As root, leave out `sudo`. Alpine uses OpenRC, so after `set docker` apply the change with `rc-service docker restart`.
