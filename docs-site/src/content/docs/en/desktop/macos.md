---
title: "macOS (Apple Silicon and Intel)"
description: "This guide covers every Mac that runs macOS 12 Monterey or newer, with an Apple chip (M1 and later) or an Intel processor. The steps are the same."
---

This guide covers every Mac that runs macOS 12 Monterey or newer, with an Apple chip (M1 and later) or an Intel processor. The steps are the same; only the download file name differs, and each step says so where it matters.

## 1. Introduction

Mirava is a curated list of package mirrors hosted in Iran, plus a command line tool called `mirava` that tests those mirrors and points developer tools at them. On macOS the CLI covers **language registries**: npm, pip (PyPI), Go modules, Cargo and Composer. It can also test Docker Hub mirrors; with Docker Desktop you add the mirror in Docker’s own settings (step 9).

| Package manager | Supported by Mirava? | Notes |
| --- | --- | --- |
| Homebrew | **No** | Not in the CLI or core library, and no mirror in the Mirava list carries Homebrew bottles |
| MacPorts | No | Not in the CLI or core library |
| App Store, `softwareupdate` | No | Not configurable |
| npm, pip, Go, Cargo, Composer | Yes | `mirava set`, `get` and `reset` |
| Docker Desktop | Test only | `mirava set docker` writes `/etc/docker/daemon.json`, which Docker Desktop does not read |

`check_mirrors.sh` from the Mirava repository is Linux only; it does not run on macOS.

## 2. Supported versions and architectures

| Item | Apple Silicon (M1 and later) | Intel |
| --- | --- | --- |
| macOS versions | 12 Monterey or newer | 12 Monterey or newer (Intel Macs stuck on macOS 11 or older cannot run it) |
| `uname -m` prints | `arm64` | `x86_64` |
| Release file | `mirava-darwin-arm64.tar.gz` | `mirava-darwin-amd64.tar.gz` |
| CLI version documented | mirava 0.3.3 (core v0.4.6) | mirava 0.3.3 (core v0.4.6) |

The Go toolchain used to build mirava 0.3.3 needs macOS 12 or newer. Check your Mac in Terminal (Applications, Utilities, Terminal):

```bash
uname -m
sw_vers -productVersion
```

If an Apple Silicon Mac prints `x86_64`, your Terminal runs under Rosetta: untick **Open using Rosetta** in Terminal’s Get Info window.

**sudo on macOS.** Your account must be an administrator to use `sudo`, and it asks for your login password (nothing is shown while you type). You need `sudo` only to copy `mirava` into `/usr/local/bin`. Run every `mirava set` for npm, pip, Go, Cargo and Composer **without** sudo, or the files end up owned by root.

## 3. Install Mirava CLI

Set the file name for your Mac, then download and verify:

```bash
ARCH=$(uname -m); [ "$ARCH" = x86_64 ] && ARCH=amd64
cd /tmp
VER=v0.3.3
curl -fLO https://github.com/miravaOrg/mirava-cli/releases/download/$VER/mirava-darwin-$ARCH.tar.gz
curl -fLO https://github.com/miravaOrg/mirava-cli/releases/download/$VER/checksums.txt
grep " mirava-darwin-$ARCH.tar.gz\$" checksums.txt | shasum -a 256 -c
```

Expected output (Apple Silicon shown; Intel prints `amd64`):

```
mirava-darwin-arm64.tar.gz: OK
```

If it says `FAILED`, delete the file and download again. Then install:

```bash
tar -xzf mirava-darwin-$ARCH.tar.gz
sudo mkdir -p /usr/local/bin
sudo install -m 0755 mirava /usr/local/bin/mirava
sudo xattr -d com.apple.quarantine /usr/local/bin/mirava 2>/dev/null || true
```

The last line removes Gatekeeper’s quarantine flag if there is one (files fetched with `curl` usually have none). `/usr/local/bin` is on the default `PATH` of macOS’s zsh. If `mirava` is not found later, run `echo 'export PATH="/usr/local/bin:$PATH"' >> ~/.zprofile` and open a new Terminal window.

**Alternatives:** with Node.js 18+, `npm install -g mirava-cli` installs the same version. With Go, `go install github.com/miravaOrg/mirava-cli@latest` installs it as `~/go/bin/mirava-cli` (note the different name).

## 4. Verify the installation

```bash
command -v mirava
file /usr/local/bin/mirava
mirava
```

Expected: the path `/usr/local/bin/mirava`; `file` reports `Mach-O 64-bit executable arm64` (or `x86_64` on Intel); the first line printed by `mirava` is:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

If macOS says mirava cannot be opened because the developer cannot be verified, open System Settings (System Preferences on Monterey), Privacy & Security, click **Allow Anyway** next to the message about mirava, and run it again.

## 5. Find available mirrors

```bash
curl -fsSL https://raw.githubusercontent.com/MiravaOrg/Mirava/main/mirrors_list.yaml -o /tmp/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - PyPI$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

Replace `PyPI` with `npm`, `Go`, `Composer` or `Docker Registry` for other tools (the list has no Cargo mirrors). Each line shows a mirror name and its base address. Open that address in Safari: most mirrors show the exact registry address for each tool, often a sub-path such as `/pypi/simple`. The same list is on [miravaorg.ir](https://miravaorg.ir).

## 6. Test mirror availability

```bash
MIRROR=https://YOUR-PYPI-MIRROR/simple
mirava pypi status "$MIRROR"
mirava npm status https://YOUR-NPM-MIRROR/
mirava go status https://YOUR-GO-PROXY/
mirava composer status https://YOUR-COMPOSER-MIRROR/
mirava docker status https://YOUR-DOCKER-MIRROR/
```

A working mirror prints `Status: ✅ OK` and exits 0 (`echo $?` shows the exit code). A broken one prints a line beginning with `Error:`, such as `Error: request to https://example.invalid/ failed: invalid mirror`, and exits 1. Add `--dns` or `--dns 1.1.1.1` if your DNS is unreliable; set `HTTPS_PROXY` if you need a proxy.

## 7. Test download speed

```bash
mirava pypi speed "$MIRROR"
mirava npm speed https://YOUR-NPM-MIRROR/ -p lodash -t 20
```

The test downloads for 10 seconds by default (`-t` sets seconds) and prints `Speed: <n> MB/s`. Try two or three mirrors and keep the fastest.

## 8. Check package availability

```bash
mirava pypi package "$MIRROR" requests
mirava npm package https://YOUR-NPM-MIRROR/ react
mirava docker package https://YOUR-DOCKER-MIRROR/ library/nginx
```

The output shows `Status: ✅ EXISTS` or `Status: ❌ NOT FOUND`. A missing package is a normal result, not an error.

## 9. Configure your tools to use a mirror

### 9.1 Back up first

```bash
for t in npm pypi go cargo composer; do echo "== $t =="; mirava get $t 2>&1; done > ~/mirava-before.txt
cat ~/mirava-before.txt
```

Tools you have not installed show an error; that is fine.

### 9.2 Language tools (no sudo)

```bash
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY/
mirava set cargo https://YOUR-CARGO-SPARSE-INDEX/
mirava set composer https://YOUR-COMPOSER-MIRROR/
```

Each `set` checks the mirror first and changes nothing if the check fails; `--force` skips the check. Where each setting lands: npm in `~/.npmrc`; pip in your user `pip.conf` (`pip3 config debug` shows the file); Go in `~/Library/Application Support/go/env`; Cargo in `~/.cargo/config.toml`; Composer in `~/.composer/config.json`.

macOS has only `pip3` (from the Xcode Command Line Tools, python.org or Homebrew); mirava tries `pip` and then `pip3`, so this works. npm, Go and Python installed by Homebrew live in `/opt/homebrew/bin` (Apple Silicon) or `/usr/local/bin` (Intel); mirava calls whichever is first on `PATH`.

### 9.3 Homebrew

Not supported. No mirror in the Mirava list serves Homebrew bottles or the Homebrew API, so do not set `HOMEBREW_BOTTLE_DOMAIN` or `HOMEBREW_API_DOMAIN` to a Mirava mirror.

### 9.4 Docker Desktop (manual)

Do not use `sudo mirava set docker` with Docker Desktop: it writes `/etc/docker/daemon.json`, which Docker Desktop ignores, and prints `Note: could not reload docker automatically` because macOS has no `systemctl`. Instead:

1. Open Docker Desktop, Settings, Docker Engine.
2. Copy the JSON somewhere safe as a backup.
3. Add `"registry-mirrors": ["https://YOUR-DOCKER-MIRROR"]` inside the outer braces (with a comma before it if needed).
4. Click **Apply & restart**.

Docker Desktop stores this in `~/.docker/daemon.json`. Mirrors only speed up Docker Hub images.

## 10. Verify the new configuration

```bash
for t in npm pypi go cargo composer; do echo "== $t =="; mirava get $t; done
npm view react version
```

The `get` commands show the address now in use; `npm view` proves npm reads metadata through the mirror. For Docker: `docker info | grep -A2 "Registry Mirrors"`.

## 11. Restore the original configuration

```bash
mirava reset npm
mirava reset pypi
mirava reset go
mirava reset cargo
mirava reset composer
```

Compare with `~/mirava-before.txt` and set back any custom registry you had before Mirava. For Docker Desktop, paste your saved JSON back in Settings, Docker Engine and click Apply & restart. If you ran `sudo mirava set docker` by mistake, undo it with `sudo mirava reset docker`.

To uninstall the CLI: `sudo rm /usr/local/bin/mirava` (or `npm uninstall -g mirava-cli`).

## 12. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `zsh: command not found: mirava` | `/usr/local/bin` not on `PATH` | Add it to `~/.zprofile` (step 3) and open a new window |
| “cannot be opened because the developer cannot be verified” | Gatekeeper | Privacy & Security, Allow Anyway, or the `xattr` line in step 3 |
| `zsh: bad CPU type in executable` | Wrong file for your chip | Download the file that matches `uname -m` |
| Exits at once or `dyld` errors | macOS 11 or older | Upgrade to macOS 12+ |
| `Permission denied` on `~/.npmrc` or `~/.cargo` | An earlier `sudo mirava set` | `sudo chown -R "$(whoami)" ~/.npmrc ~/.cargo ~/.config`, then rerun without sudo |
| `set pypi` cannot find pip | No Python installed | Run `xcode-select --install` or install Python from python.org |
| `Error: ... failed: invalid mirror` | Wrong registry path or mirror down | Use the exact address from the mirror’s page; try another mirror |
| `Note: could not reload docker automatically` | `set docker` used on macOS | Expected; use Docker Desktop settings (9.4) |
| `set ubuntu`, `debian` or `pacman` fail | Linux-only commands | Not applicable to macOS |
| A different `mirava` runs | `pip install mirava-tui` installs its own `mirava` command | `which -a mirava`; remove or rename the one you do not want |
| `brew` still slow | Homebrew not supported | No Mirava mirror for Homebrew exists |

The [Language and container tools](/docs/en/language-tools/) page explains every `set`, `get` and `reset` in more detail.

*Expected outputs come from the mirava 0.3.3 source code. Commands were not run on a real Mac for this handbook.*
