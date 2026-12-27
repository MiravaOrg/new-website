---
title: "FreeBSD"
description: "Mirava is a curated list of package mirrors hosted in Iran, plus a command line tool called mirava that tests those mirrors and points developer tools at them."
---

## 1. Introduction

Mirava is a curated list of package mirrors hosted in Iran, plus a command line tool called mirava that tests those mirrors and points developer tools at them.

**FreeBSD is not an officially supported platform.** There is no FreeBSD release binary and the project does not mention FreeBSD. What was verified for this handbook: mirava 0.3.3 compiles cleanly for freebsd/amd64 and freebsd/arm64 as a static binary. It was **not** run on a real FreeBSD system, so treat it as “builds from source, should work”.

| Package manager | Supported by Mirava? | Notes |
| --- | --- | --- |
| pkg (binary packages) | **No** (manual only) | The CLI has no pkg command. Four mirrors in the Mirava list are tagged FreeBSD; you can point pkg at one by hand if it carries the pkg tree (section 9.2). |
| Ports tree (git / portsnap) | No | Not in the CLI. |
| freebsd-update | No | Not in the CLI. |
| npm, pip, Go, Cargo, Composer | Expected to work | The mirava set code for these tools is plain file and command work with no Linux-only checks. |
| Docker | No | mirava set docker refuses: “docker daemon config can only be set on Linux or macOS”. |

The check\_mirrors.sh script is Linux only.

## 2. Supported versions and architectures

| Item | Value |
| --- | --- |
| FreeBSD versions | 13.x, 14.x and 15.x are what the Go 1.26 toolchain targets; older releases are not supported by Go |
| Architectures | amd64 and arm64 (aarch64) build cleanly |
| How to get mirava | Build from source with Go (no release binary) |
| CLI version documented | mirava 0.3.3 (core v0.4.6) |

Check your system:

```sh
freebsd-version
uname -m
```

Expected: a version such as 14.3-RELEASE and amd64 or arm64.

**Root on FreeBSD.** System changes (installing packages, editing /usr/local/etc/pkg) need root. Use su - (needs your account in the wheel group), or doas / sudo if you installed them. Building mirava and running mirava set for npm, pip, Go, Cargo and Composer must be done as your normal user, not root.

## 3. Install Mirava CLI (build from source)

Install Go and git as root:

```sh
su -
pkg install -y go git
exit
```

Then, as your normal user:

```sh
go version
go install github.com/miravaOrg/mirava-cli@latest
```

mirava-cli needs Go 1.26.3. If the packaged Go is older, Go downloads the right toolchain by itself (from proxy.golang.org) the first time; this needs internet access and takes a minute. The binary is installed as \~/go/bin/mirava-cli. Give it the usual name:

```sh
su -
install -m 0755 /home/YOUR-USER/go/bin/mirava-cli /usr/local/bin/mirava
exit
```

(Replace YOUR-USER with your login name. Without root, use mkdir -p \~/bin and cp \~/go/bin/mirava-cli \~/bin/mirava, then add \~/bin to PATH in your shell’s profile.)

On a slow connection to proxy.golang.org you can use a Go mirror from the Mirava list for the build: `env GOPROXY=https://YOUR-GO-PROXY/,direct go install github.com/miravaOrg/mirava-cli@latest`.

## 4. Verify the installation

```sh
which mirava
file /usr/local/bin/mirava
mirava
```

Expected: /usr/local/bin/mirava; file reports an ELF 64-bit FreeBSD executable, statically linked; mirava’s first line:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

If you built from a newer commit the version numbers may be higher.

## 5. Find available mirrors

```sh
fetch -o /tmp/mirrors_list.yaml https://raw.githubusercontent.com/MiravaOrg/Mirava/main/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - FreeBSD$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

Expected output (list as of December 2026):

```
MobinHost Full -> https://mirror.mobinhost.com
0-1 Cloud Mirror -> https://mirror.0-1.cloud
MIT -> https://mirrors.mit.edu
Sefroyek Pardaz (.ir) -> https://mirror.0-1.ir
```

These are base addresses. Open each in a browser to find its FreeBSD folder. Many FreeBSD mirrors carry only release images (ISO files and distribution sets), not the pkg repository. For language tools, replace `FreeBSD` in the awk line with `PyPI`, `npm`, `Go` or `Composer`.

## 6. Test mirror availability

The CLI has no FreeBSD checker. Check the pkg tree yourself. First find your ABI:

```sh
pkg config abi
```

Expected: something like FreeBSD:14:amd64. Then test whether a mirror carries packages for it (replace the folder with what you found in section 5):

```sh
ABI=$(pkg config abi)
MIRROR=https://YOUR-FREEBSD-MIRROR/FreeBSD/pkg
fetch -o /dev/null "$MIRROR/$ABI/quarterly/meta.conf" && echo "pkg tree OK"
```

If fetch reports Not Found, this mirror has no pkg repository for your system: keep using the official pkg servers.

For language registries, use the CLI:

```sh
mirava pypi status https://YOUR-PYPI-MIRROR/simple
mirava npm status https://YOUR-NPM-MIRROR/
mirava go status https://YOUR-GO-PROXY/
mirava cargo status https://YOUR-CARGO-INDEX/
```

Failure prints Error: ... and exits 1.

## 7. Test download speed

pkg mirror (downloads the package catalog and times it):

```sh
time fetch -o /dev/null "$MIRROR/$ABI/quarterly/packagesite.pkg"
```

fetch prints the size and speed when it finishes. Language registries: mirava pypi speed https://YOUR-PYPI-MIRROR/simple (10 seconds by default, -t to change).

## 8. Check package availability

pkg has no single-package probe on a remote mirror; after switching (section 9.2) use pkg search NAME. Before switching, check that the catalog is fresh:

```sh
fetch -v -o /dev/null "$MIRROR/$ABI/quarterly/packagesite.pkg" 2>&1 | grep -i modified
```

An old date means a stale mirror.

Language registries: mirava npm package https://YOUR-NPM-MIRROR/ express, mirava pypi package https://YOUR-PYPI-MIRROR/simple requests.

## 9. Configure package managers

### 9.1 Back up

```sh
su -
mkdir -p /root/pkg-backup
cp -a /etc/pkg /root/pkg-backup/etc-pkg
[ -d /usr/local/etc/pkg ] && cp -a /usr/local/etc/pkg /root/pkg-backup/usr-local-etc-pkg
pkg -vv | sed -n '/^Repositories:/,$p'
```

The last command lists your current repositories and their names. Note the name of the main ports repository (FreeBSD on 13 and 14; it may be named differently, such as FreeBSD-ports, on 15).

### 9.2 Point pkg at a mirror (manual, as root)

Never edit /etc/pkg/FreeBSD.conf (system updates overwrite it). Create an override with the same repository name instead:

```sh
mkdir -p /usr/local/etc/pkg/repos
cat > /usr/local/etc/pkg/repos/FreeBSD.conf <<'EOF'
FreeBSD: {
  url: "https://YOUR-FREEBSD-MIRROR/FreeBSD/pkg/${ABI}/quarterly",
  mirror_type: "none",
  signature_type: "fingerprints",
  fingerprints: "/usr/share/keys/pkg",
  enabled: yes
}
EOF
pkg update -f
```

If your repository is named something other than FreeBSD (section 9.1), use that name on the first line. Use latest instead of quarterly if that is the branch you use. Keep signature\_type and fingerprints: they make pkg check the official FreeBSD signature, so a mirror cannot slip in modified packages.

Expected: pkg update -f prints Updating FreeBSD repository catalogue..., fetches meta.conf and packagesite, and ends with FreeBSD repository is up to date.

### 9.3 Language tools (normal user)

```sh
for t in npm pypi go cargo composer; do echo "== $t =="; mirava get $t 2>&1; done > ~/mirava-before.txt
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY/
mirava set cargo https://YOUR-CARGO-INDEX/
mirava set composer https://YOUR-COMPOSER-MIRROR/
```

(The for loop is sh syntax; if your shell is csh or tcsh, type sh first.) These write \~/.npmrc, your pip config (via pip or pip3; install a pyXY-pip package first), Go’s env file in \~/.config/go/env, \~/.cargo/config.toml and Composer’s global config.

## 10. Verify the new configuration

```sh
pkg -vv | sed -n '/^Repositories:/,$p'
pkg search -e nginx
```

The repository url should now show your mirror, and the search should return a result. For language tools: mirava get npm (and the others) print the new address.

## 11. Restore the original configuration

```sh
su -
rm /usr/local/etc/pkg/repos/FreeBSD.conf
[ -d /root/pkg-backup/usr-local-etc-pkg ] && cp -a /root/pkg-backup/usr-local-etc-pkg/. /usr/local/etc/pkg/
pkg update -f
exit
```

Language tools, as your user: mirava reset npm, mirava reset pypi, mirava reset go, mirava reset cargo, mirava reset composer.

Uninstall the CLI: rm /usr/local/bin/mirava (as root) and rm \~/go/bin/mirava-cli.

## 12. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| go: downloading go1.26.3 ... then a network error | Toolchain download blocked | Use a Go mirror as GOPROXY (section 3), or install a newer go package. |
| go install says it requires a newer go and GOTOOLCHAIN=local | Automatic toolchain download disabled | Run with GOTOOLCHAIN=auto. |
| mirava: Command not found (csh/tcsh) | Shell hash table | Run rehash, or open a new shell. |
| fetch: ... Not Found | Mirror has no pkg tree for your ABI | Use another mirror or stay on the official servers. |
| pkg: No signature found / signature mismatch | Mirror not in sync or wrong path | Restore the original config (section 11); never set signature\_type to none. |
| pkg cannot fetch meta.conf or packagesite | Wrong url path (ABI or branch missing) | Recheck the url against what the browser shows. |
| Both the override and the default repo are used | Repository name in the override differs from the default | Use exactly the name shown by pkg -vv. |
| set docker fails | Not supported on FreeBSD | Expected. |
| set ubuntu / debian / pacman fail | Linux-only commands | Not applicable. |

*The FreeBSD build was cross-compiled and inspected, not run. pkg commands follow FreeBSD’s own documentation and were not run against these mirrors for this handbook.*

The [Language and container tools](/docs/en/language-tools/) page explains every `set`, `get` and `reset` in more detail.
