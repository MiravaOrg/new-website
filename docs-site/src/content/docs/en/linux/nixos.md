---
title: "NixOS"
description: "NixOS is not supported by Mirava’s repository tools, and the Mirava list has no Nix binary caches. The mirava CLI runs on NixOS for language tools."
---

NixOS is not supported by Mirava’s repository tools, and the Mirava list has no Nix binary caches. The mirava CLI runs on NixOS for language tools; system packages keep coming from `cache.nixos.org` or a cache you configure yourself.

## 1. Introduction

NixOS installs software declaratively: `/etc/nixos/configuration.nix` describes the system, and `nixos-rebuild switch` builds it. Prebuilt packages come from binary caches listed in `nix.settings.substituters`; package definitions come from Nixpkgs channels or flakes. Because the system is rebuilt from configuration, editing files under `/etc` by hand does not last, which is why tools that rewrite repo files (like `check_mirrors.sh`) have no NixOS backend.

What Mirava does here, from source:

- **`check_mirrors.sh`** finds none of the package managers it supports and reports `Could not map this Linux distribution to a supported repository family`.
- **The mirava CLI** has no Nix commands.
- **The mirror list** has no entries tagged Nix or NixOS.

## 2. Supported versions and architectures

| Item | x86\_64-linux | aarch64-linux |
| --- | --- | --- |
| mirava CLI binary (language tools) | Yes (static, runs without patching) | Yes |
| Nix caches through Mirava | No | No |
| `check_mirrors.sh` | No | No |

## 3. Install Mirava CLI

The release binary is statically linked, so it runs on NixOS without `patchelf` or `steam-run`. Install it for your user:

```bash
mkdir -p ~/.local/bin
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
install -m 0755 mirava ~/.local/bin/mirava
```

On aarch64 use `mirava-linux-arm64.tar.gz`. Make sure `~/.local/bin` is on your `PATH` (add `export PATH="$HOME/.local/bin:$PATH"` to `~/.bashrc` if needed). Mirava is not packaged in Nixpkgs. If curl is missing, open a shell with it first: nix-shell -p curl.

## 4. Verify the installation

```bash
mirava
```

Expected output: `mirava cli version 0.3.3 -- Core version v0.4.6`.

## 5. Find available mirrors

The Mirava list has nothing for Nix. For language tools, list the relevant entries:

```bash
curl -fsSL https://raw.githubusercontent.com/MiravaOrg/Mirava/refs/heads/main/mirrors_list.yaml -o /tmp/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (npm|PyPI|Go|Composer|Docker Registry)$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

## 6. Test mirror availability

For a language registry, for example npm:

```bash
mirava npm status https://YOUR-NPM-MIRROR/
```

Expected output starts with `Status: ✅ OK`. For a Nix binary cache you set up yourself, check its info file (manual curl): `curl -fsS https://YOUR-NIX-CACHE/nix-cache-info` should print `StoreDir: /nix/store`.

## 7. Test download speed

```bash
mirava npm speed https://YOUR-NPM-MIRROR/ -p lodash -t 15
```

The CLI prints `Speed: <n> MB/s`. There is no Mirava speed test for Nix caches.

## 8. Check package availability

```bash
mirava npm package https://YOUR-NPM-MIRROR/ lodash
mirava pypi package https://YOUR-PYPI-MIRROR/simple requests
```

For Nix packages, `nix search nixpkgs hello` searches package definitions; whether a prebuilt copy exists depends on your caches.

## 9. Configure Nix to use a cache (manual)

Only if you have a Nix binary cache inside your network (none is listed by Mirava). Back up, then add it in `/etc/nixos/configuration.nix`:

```nix
nix.settings.substituters = [ "https://YOUR-NIX-CACHE" "https://cache.nixos.org" ];
nix.settings.trusted-public-keys = [ "your-cache-1:PUBLIC-KEY-FROM-THE-OPERATOR" "cache.nixos.org-1:6NCHdD59X431o0gWypbMrAURkbJ16ZPMQFGspcDShjY=" ];
```

```bash
sudo cp -a /etc/nixos/configuration.nix /root/configuration.nix.bak
sudo nixos-rebuild switch
```

## 10. Verify the new configuration

```bash
grep substituters /etc/nix/nix.conf
```

The output lists your cache first.

## 11. Restore the original configuration

```bash
sudo cp -a /root/configuration.nix.bak /etc/nixos/configuration.nix
sudo nixos-rebuild switch
```

Or pick the previous generation from the boot menu, or run `sudo nixos-rebuild switch --rollback`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Could not map this Linux distribution to a supported repository family.` | `check_mirrors.sh` on NixOS | Expected |
| `Could not start dynamically linked executable` | You ran a non-Mirava binary | The Mirava release binary is static; re-download it |
| `warning: ignoring untrusted substituter` | Your user is not trusted | Set it in `configuration.nix` as above, not in `~/.config/nix/nix.conf` |
| `pip config` changes have no effect | Python from Nix uses its own environment | Use `pip` inside a virtual environment or `nix-shell` |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. The five language tools work because they write to your home directory. Do **not** use `mirava set docker`; set `registry-mirrors` in `virtualisation.docker.daemon.settings` instead.
