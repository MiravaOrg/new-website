---
title: "Language and container tools"
description: "npm, pip, Go modules, Cargo, Composer and Docker are switched the same way on every system where the mirava CLI runs."
---

npm, pip, Go modules, Cargo, Composer and Docker are switched the same way on every system where the mirava CLI runs. This page is the one place that explains them. The OS guides link here and only add what is different on that system.

## 1. What each command changes

Each `set` first runs `status` against the mirror and stops if it fails, unless you add `--force`.

| Tool | Test | Switch | What `set` changes | Show | Undo with `reset` |
| --- | --- | --- | --- | --- | --- |
| npm | `mirava npm status <url>` | `mirava set npm <url>` | Runs `npm config set registry <url>` (your `~/.npmrc`) | `mirava get npm` | Runs `npm config delete registry` |
| pip (PyPI) | `mirava pypi status <url>` | `mirava set pypi <url>` | Runs `pip config set global.index-url <url>`, falling back to `pip3` | `mirava get pypi` | Runs `pip config unset global.index-url` |
| Go modules | `mirava go status <url>` | `mirava set go <url>` | Runs `go env -w GOPROXY=<url>` | `mirava get go` | Sets `GOPROXY=https://proxy.golang.org,direct` |
| Cargo | `mirava cargo status <url>` | `mirava set cargo <url>` | Adds `[source.crates-io] replace-with = "mirava"` and `[source.mirava] registry = "sparse+<url>"` to `~/.cargo/config.toml` | `mirava get cargo` | Removes those blocks; deletes the file if it becomes empty |
| Composer | `mirava composer status <url>` | `mirava set composer <url>` | Disables `packagist.org` and adds a `mirava` repository in Composer’s global config | `mirava get composer` | Removes the `mirava` repo and re-enables packagist |
| Docker | `mirava docker status <url>` | `sudo mirava set docker <url>` | Appends to `registry-mirrors` in `/etc/docker/daemon.json`, keeps other keys, runs `systemctl reload docker` | `mirava get docker` | Deletes the **whole** `registry-mirrors` key, including entries you added yourself |

Two details matter:

- **PyPI URLs** may end in `/simple` or not; the CLI adds `/simple/` only when it is missing.
- **Docker `set`** works on Linux only in practice. It refuses on Windows, and on macOS it writes `/etc/docker/daemon.json`, which Docker Desktop does not read. Configure Docker Desktop under Settings, Docker Engine instead (see the Windows and macOS guides).

## 2. Find a mirror for your tool

The mirror list tags each entry with the tools it serves. On Linux, macOS or FreeBSD:

```bash
curl -fsSL https://raw.githubusercontent.com/MiravaOrg/Mirava/main/mirrors_list.yaml -o /tmp/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - PyPI$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

Replace `PyPI` with `npm`, `Go`, `Composer` or `Docker Registry` (the tag Docker mirrors use). The list has **no Cargo mirrors** as of December 2026, so `mirava set cargo` needs a crates.io sparse index you find elsewhere. Windows users: the PowerShell version is in the Windows guides.

Each line shows a mirror name and its base address. The registry address for a tool is often a sub-path (for example `/pypi/simple` or `/npm/`). Open the base address in a browser: most mirrors publish a page that shows the exact address for each tool. The same list is on [miravaorg.ir](https://miravaorg.ir).

## 3. Test before you switch

```bash
mirava pypi status https://YOUR-PYPI-MIRROR/simple
mirava pypi package https://YOUR-PYPI-MIRROR/simple requests
mirava pypi speed https://YOUR-PYPI-MIRROR/simple -t 15
```

The same three subcommands exist for every tool, for example `mirava npm package <url> lodash` or `mirava docker package <url> library/nginx`.

`status` prints four lines:

```
Status: ✅ OK
URL: https://registry.npmmirror.com
Test Path: https://registry.npmmirror.com/-/v1/search?text=...
Status Code: 200
```

`package` prints `Status: ✅ EXISTS` or `Status: ❌ NOT FOUND`, then `URL`, `Package` and `Version`. A missing package is a normal result, not an error.

`speed` prints `Speed: <n> MB/s`, `URL`, `Package`, `Timeout: <n> seconds` and `Download Size: <n> MB`. The default window is 10 seconds; change it with `-t`. Speed is in megabytes per second, while `check_mirrors.sh` reports megabits per second (Mbps), so 1 MB/s is about 8 Mbps.

Any failure prints `Error: ...` on stderr and exits with code 1, so scripts can test `$?`.

## 4. Back up, switch, verify

Save the current settings first. Tools you have not installed print an error; that is fine.

```bash
for t in npm pypi go cargo composer; do echo "== $t =="; mirava get $t 2>&1; done > ~/mirava-before.txt
```

Switch the tools you use. Run these as your normal user, **without sudo**, or the change lands in root’s config instead of yours. Docker is the exception and needs root:

```bash
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY
mirava set cargo https://YOUR-CARGO-SPARSE-INDEX
mirava set composer https://YOUR-PACKAGIST-MIRROR
sudo mirava set docker https://YOUR-DOCKER-MIRROR
```

If `sudo` says `mirava: command not found` (Fedora, RHEL, Rocky, AlmaLinux, openSUSE), use `sudo "$(command -v mirava)" set docker ...`.

Verify:

```bash
for t in npm pypi go cargo composer docker; do echo "== $t =="; mirava get $t; done
npm view lodash version
```

The `get` commands print the address in use. A real install or lookup (such as `npm view`, `pip download requests --no-deps -d /tmp` or `go list -m golang.org/x/text@latest`) proves the tool actually uses the mirror. For Docker, `docker info` lists the mirror under `Registry Mirrors`.

## 5. Restore the original settings

```bash
mirava reset npm
mirava reset pypi
mirava reset go
mirava reset cargo
mirava reset composer
sudo mirava reset docker
```

Each `reset` removes the Mirava setting so the tool goes back to its official registry. Compare with `~/mirava-before.txt`: if you used a custom registry before Mirava (for example a company registry), set it again with that tool’s own command, such as `npm config set registry YOUR-OLD-URL`. Remember that `reset docker` removes every entry in `registry-mirrors`, not only Mirava’s.

## 6. Where the settings are stored on each system

| Tool | Linux and FreeBSD | macOS | Windows |
| --- | --- | --- | --- |
| npm | `~/.npmrc` | `~/.npmrc` | `%USERPROFILE%\.npmrc` |
| pip | `~/.config/pip/pip.conf` | user `pip.conf` (`pip3 config debug` shows it) | `%APPDATA%\pip\pip.ini` |
| Go | `~/.config/go/env` | `~/Library/Application Support/go/env` | `%APPDATA%\go\env` |
| Cargo | `~/.cargo/config.toml` | `~/.cargo/config.toml` | `%USERPROFILE%\.cargo\config.toml` |
| Composer | `~/.config/composer/config.json` (or `~/.composer`) | `~/.composer/config.json` | `%APPDATA%\Composer\config.json` |
| Docker | `/etc/docker/daemon.json` (set by mirava, Linux only) | Docker Desktop, Settings, Docker Engine | Docker Desktop settings, or `C:\ProgramData\docker\config\daemon.json` on Windows Server |

## 7. Notes for specific systems

| System | What is different |
| --- | --- |
| Ubuntu 23.04+, Debian 12+ | System-wide `pip install` is blocked (PEP 668). `pip config` still works and the index applies inside virtual environments. Debian ships only `pip3` (package `python3-pip`); the CLI tries `pip` then `pip3`. |
| Fedora, RHEL, Rocky, AlmaLinux | Use `sudo "$(command -v mirava)"` for Docker. `set docker` configures Docker Engine only. Podman reads `/etc/containers/registries.conf` and is not configured by Mirava. RHEL ships Podman, not Docker. |
| openSUSE | Use `sudo "$(command -v mirava)"` if sudo cannot find mirava. |
| Alpine, Gentoo with OpenRC | After `set docker` the CLI prints `Note: could not reload docker automatically ...`; apply it with `rc-service docker restart`. On Alpine as root, leave out `sudo`. |
| NixOS | The five language tools write to your home directory, which NixOS does not manage, so they work. Do **not** use `mirava set docker`: `/etc/docker/daemon.json` is generated from `virtualisation.docker.daemon.settings`, so set `registry-mirrors` there. |
| ARM boards | Everything works as on x86\_64. Docker mirrors serve multi-architecture images, so ARM pulls work if the image publishes an ARM variant. |
| macOS, Windows | Docker Desktop is configured in its own settings window; see those guides. |
| FreeBSD | Language tools are expected to work; `set docker` refuses. |

## 8. DNS checks and common errors

Add `--dns` to any test to resolve the mirror’s hostname through the system resolver, Cloudflare, Google and Quad9 first, or `--dns 1.1.1.1` to try one resolver. When resolvers return different addresses the CLI prints a divergence warning, which usually means DNS filtering or poisoning rather than a broken mirror.

| Message | Cause | Fix |
| --- | --- | --- |
| `Error: request to ... failed: invalid mirror` | Wrong address (base page instead of the registry path) or mirror down | Use the exact registry address from the mirror’s page; try another mirror |
| `Error: ... i/o timeout` | Network, DNS or proxy | Retry with `--dns`; the CLI honors `HTTPS_PROXY` and `HTTP_PROXY` |
| `speed test of ... produced no usable sample` | The mirror sent too little data | Use a longer `-t` or another mirror |
| `set pypi` fails because pip is not found | Python or pip not installed | Install `python3-pip` (Linux) or Python from python.org |
| `Permission denied` on `~/.npmrc`, `~/.cargo` and similar | An earlier `sudo mirava set` made root own the file | `sudo chown -R "$(whoami)" ~/.npmrc ~/.cargo ~/.config`, then rerun without sudo |
| `docker daemon config can only be set on Linux or macOS` | `set docker` on Windows or FreeBSD | Configure Docker by hand (Windows guides) |
| A different `mirava` runs | `pip install mirava-tui` also installs a command named `mirava` | `which -a mirava` (Windows: `Get-Command mirava -All`); remove or rename the one you do not want |
