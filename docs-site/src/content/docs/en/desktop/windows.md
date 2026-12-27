---
title: "Windows 10 and 11"
description: "Windows 10 and Windows 11 behave the same for Mirava, so this one guide covers both."
---

Windows 10 and Windows 11 behave the same for Mirava, so this one guide covers both. The mirava CLI tests mirrors for every supported ecosystem and switches npm, pip, Go, Cargo and Composer to a mirror. It does not configure Winget, Chocolatey, Scoop, the Microsoft Store or Docker Desktop, and `check_mirrors.sh` does not run on Windows (not even in Git Bash). For Windows Server, use the Windows Server guide.

## 1. Introduction

Windows has no single system package repository to mirror. Winget and Chocolatey download installers from many vendor sites, and no Mirava mirror serves them. Where Mirava helps is developer tools: each language package manager keeps a registry address in your user profile, and `mirava set` changes it for you.

| Tool | Where `mirava set` writes on Windows |
| --- | --- |
| npm | `%USERPROFILE%\.npmrc` (through `npm config set registry`) |
| pip | `%APPDATA%\pip\pip.ini` (through `pip config set global.index-url`) |
| Go | `%APPDATA%\go\env` (through `go env -w GOPROXY=...`) |
| Cargo | `%USERPROFILE%\.cargo\config.toml` |
| Composer | `%APPDATA%\Composer\config.json` (through `composer config --global`) |
| Docker Desktop | Not supported: `set docker` refuses on Windows; configure it by hand (step 9) |

If you use WSL, follow the Linux guide for your WSL distribution inside WSL; this guide covers native Windows.

## 2. Supported versions and architectures

| Item | x64 (AMD64) | ARM64 |
| --- | --- | --- |
| mirava CLI binary | `mirava-windows-amd64.zip` | `mirava-windows-arm64.zip` |
| Test any ecosystem | Yes | Yes |
| `set`/`get`/`reset` for npm, pypi, go, cargo, composer | Yes | Yes |
| `set docker` | No | No |
| Winget, Chocolatey, Scoop | No | No |
| `check_mirrors.sh` | No (Bash, Linux only) | No |

All editions of Windows 10 and Windows 11 work (Home, Pro, Enterprise, Education); the CLI is built with Go 1.26, which supports Windows 10 and later. ARM64 covers Snapdragon and Copilot+ PCs and the Surface Pro X. Check your architecture in PowerShell with `$env:PROCESSOR_ARCHITECTURE`: `AMD64` means x64, `ARM64` means ARM. Do not install the x64 build on an ARM64 PC: it runs under emulation, but the native build is faster.

**Administrator rights:** none are needed. Everything in this guide runs in a normal PowerShell window and changes only your own user settings.

## 3. Install Mirava CLI

Open **Windows PowerShell** (no administrator rights needed) and run, for x64:

```powershell
$ProgressPreference = 'SilentlyContinue'
cd $env:USERPROFILE\Downloads
Invoke-WebRequest -Uri https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-windows-amd64.zip -OutFile mirava-windows-amd64.zip
Invoke-WebRequest -Uri https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt -OutFile checksums.txt
$expected = ((Select-String -Path .\checksums.txt -Pattern 'mirava-windows-amd64.zip').Line -split '\s+')[0]
$actual = (Get-FileHash .\mirava-windows-amd64.zip -Algorithm SHA256).Hash
$expected -eq $actual
```

The last line must print `True`. If it prints `False`, delete both files and download again. On ARM64 replace `amd64` with `arm64` in the three places it appears.

Unpack, move the program to your user folder and add it to your `PATH`:

```powershell
Expand-Archive .\mirava-windows-amd64.zip -DestinationPath .\mirava-unzipped -Force
New-Item -ItemType Directory -Force "$env:LOCALAPPDATA\Programs\mirava" | Out-Null
Move-Item .\mirava-unzipped\mirava.exe "$env:LOCALAPPDATA\Programs\mirava\" -Force
Unblock-File "$env:LOCALAPPDATA\Programs\mirava\mirava.exe"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path", "User") + ";$env:LOCALAPPDATA\Programs\mirava", "User")
```

Close PowerShell and open a new window so the new `PATH` applies. `Unblock-File` removes the “downloaded from the internet” mark that makes SmartScreen ask about the unsigned program. On Windows 11 with **Smart App Control** turned on, the unsigned program may still be blocked; install through npm instead (below).

If GitHub is blocked but an npm mirror works and Node.js 18+ is installed: `npm install -g mirava-cli --registry https://YOUR-NPM-MIRROR/`.

## 4. Verify the installation

```powershell
mirava
mirava --help
```

Expected first line:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

`mirava --help` lists the commands `apt`, `cargo`, `composer`, `debian`, `docker`, `get`, `go`, `npm`, `pacman`, `pypi`, `reset`, `set` and `ubuntu`.

## 5. Find available mirrors

Download the Mirava list and print the entries for developer tools:

```powershell
Invoke-WebRequest -Uri https://raw.githubusercontent.com/MiravaOrg/Mirava/refs/heads/main/mirrors_list.yaml -OutFile mirrors_list.yaml
$name = ''; $url = ''
Get-Content .\mirrors_list.yaml | ForEach-Object {
  if ($_ -match '^- name: (.*)') { $name = $Matches[1] }
  elseif ($_ -match '^  url: (.*)') { $url = $Matches[1] }
  elseif ($_ -match '^  - (npm|PyPI|Go|Composer|Docker Registry)$') { "$($Matches[1]): $name -> $url" }
}
```

Expected lines look like `npm: Runflare -> https://runflare.com/mirrors`. Many entries are documentation pages: open them and copy the actual registry address (for example an npm registry URL ending in `/`, or a PyPI URL ending in `/simple`). You can also browse [miravaorg.ir](https://miravaorg.ir).

## 6. Test mirror availability

```powershell
mirava npm status https://YOUR-NPM-MIRROR/
mirava pypi status https://YOUR-PYPI-MIRROR/simple
mirava go status https://YOUR-GO-PROXY
mirava cargo status https://YOUR-CARGO-SPARSE-INDEX
mirava composer status https://YOUR-PACKAGIST-MIRROR
mirava docker status https://YOUR-DOCKER-MIRROR
```

Each healthy mirror prints:

```
Status: ✅ OK
URL: https://YOUR-NPM-MIRROR/
Test Path: ...
Status Code: 200
```

A failure prints `Error: ...` and sets `$LASTEXITCODE` to `1`. Add `--dns` to compare how four DNS resolvers see the host.

## 7. Test download speed

```powershell
mirava npm speed https://YOUR-NPM-MIRROR/ -p lodash -t 15
mirava pypi speed https://YOUR-PYPI-MIRROR/simple -t 15
mirava docker speed https://YOUR-DOCKER-MIRROR -p alpine -t 20
```

Expected output:

```
Speed: 6.21 MB/s
URL: https://YOUR-NPM-MIRROR/
Package: lodash
Timeout: 15 seconds
Download Size: 1.30 MB
```

Test two or three mirrors and keep the fastest. A small package finishes before the timeout, so the speed reflects a short download.

## 8. Check package availability

```powershell
mirava npm package https://YOUR-NPM-MIRROR/ lodash
mirava pypi package https://YOUR-PYPI-MIRROR/simple requests
mirava cargo package https://YOUR-CARGO-SPARSE-INDEX serde
mirava go package https://YOUR-GO-PROXY github.com/spf13/cobra
```

Expected output:

```
Status: ✅ EXISTS
URL: https://YOUR-NPM-MIRROR/
Package: lodash
Version: 4.17.21
```

`Status: ❌ NOT FOUND` means that mirror does not have the package.

## 9. Configure the package managers to use the mirror

Back up your current settings first:

```powershell
mirava get npm      > "$env:USERPROFILE\mirava-before.txt"
mirava get pypi    >> "$env:USERPROFILE\mirava-before.txt"
mirava get go      >> "$env:USERPROFILE\mirava-before.txt"
mirava get cargo   >> "$env:USERPROFILE\mirava-before.txt"
mirava get composer >> "$env:USERPROFILE\mirava-before.txt"
```

Then switch the tools you use. Run these as your normal user, not as administrator:

```powershell
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY
mirava set cargo https://YOUR-CARGO-SPARSE-INDEX
mirava set composer https://YOUR-PACKAGIST-MIRROR
```

Each prints, for example:

```
Checking mirror https://YOUR-NPM-MIRROR/ ...
Mirror is up (status 200, path ...)
✅ npm mirror set to https://YOUR-NPM-MIRROR/
```

The tool must already be installed and on `PATH` (`npm`, `pip` or `pip3`, `go`, `composer`); Cargo needs nothing because the CLI writes its file directly.

**Docker Desktop (manual):** `mirava set docker` stops with `Error: docker daemon config can only be set on Linux or macOS`. Open Docker Desktop, go to **Settings, Docker Engine**, add `"registry-mirrors": ["https://YOUR-DOCKER-MIRROR"]` to the JSON, and click **Apply & restart**.

## 10. Verify the new configuration

```powershell
mirava get npm
mirava get pypi
mirava get go
mirava get cargo
mirava get composer
```

Expected, for example:

```
Registry: https://YOUR-NPM-MIRROR/
Index URL: https://YOUR-PYPI-MIRROR/simple
GOPROXY: https://YOUR-GO-PROXY
```

Then do a real install, for example `npm view lodash version` or `pip download requests --no-deps -d $env:TEMP`.

## 11. Restore the original configuration

```powershell
mirava reset npm
mirava reset pypi
mirava reset go
mirava reset cargo
mirava reset composer
```

Expected lines: `✅ npm registry reset to default (registry.npmjs.org)`, `✅ pip index-url reset to default (pypi.org)`, `✅ GOPROXY reset to default (https://proxy.golang.org,direct)`, `✅ cargo reset to default crates.io`, `✅ composer reset to default packagist`. These reset to the public defaults; if you had a company mirror before, put it back from `mirava-before.txt`. For Docker Desktop, remove the `registry-mirrors` line in **Settings, Docker Engine**.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `mirava : The term 'mirava' is not recognized ...` | `PATH` not updated in this window | Open a new PowerShell window; check `$env:Path` |
| “Windows protected your PC” (SmartScreen) | Unsigned download | Run `Unblock-File` as in step 3, or choose **More info, Run anyway** |
| `Error: pip not found on PATH; install it or set the mirror manually` | Python’s `Scripts` folder not on `PATH` | Reinstall Python with “Add to PATH”, or run `py -m pip config set global.index-url https://YOUR-PYPI-MIRROR/simple` |
| `Error: npm not found on PATH; ...` | Node.js missing | Install Node.js, then open a new window |
| `Error: docker daemon config can only be set on Linux or macOS` | Expected on Windows | Use Docker Desktop settings |
| `Error: mirror check failed: ...; use --force` | Mirror down, or the URL is a web page | Test with `status`; use the real registry URL |
| `Invoke-WebRequest : ... SSL/TLS secure channel` | Old TLS defaults | Run `[Net.ServicePointManager]::SecurityProtocol = 'Tls12'`, or use `curl.exe -LO <url>` |
| Corporate proxy | The CLI uses proxy environment variables | `$env:HTTPS_PROXY = 'http://proxy:8080'` before running |
| Blocked by Smart App Control (Windows 11) | Unsigned program | Install with `npm install -g mirava-cli` instead |
| Cargo ignores the mirror | `CARGO_HOME` points elsewhere | The CLI writes `%USERPROFILE%\.cargo\config.toml`; copy the `[source.*]` blocks to `%CARGO_HOME%\config.toml` |

The [Language and container tools](/docs/en/language-tools/) page explains every `set`, `get` and `reset` in more detail and lists where each tool stores its setting.
