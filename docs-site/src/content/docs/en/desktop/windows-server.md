---
title: "Windows Server"
description: "Mirava is a curated list of package mirrors hosted in Iran, plus a command line tool called mirava that tests those mirrors and points developer tools at them."
---

## 1. Introduction

Mirava is a curated list of package mirrors hosted in Iran, plus a command line tool called mirava that tests those mirrors and points developer tools at them. On Windows Server the mirava CLI covers **language registries** (npm, pip, Go modules, Cargo, Composer) and can **test** Docker Hub mirrors. Docker Engine on Windows Server is configured by hand (section 9.3).

| Package manager / service | Supported by Mirava? | Notes |
| --- | --- | --- |
| Windows Update / WSUS | No | Mirava has nothing for Windows Update. |
| winget | No | Not in the CLI or core library; on Server, winget is only included from Server 2025. |
| Chocolatey | No | Not in the CLI or core library. |
| PowerShell Gallery (Install-Module) / NuGet | No | NuGet is listed in the core library as not implemented. |
| npm, pip, Go, Cargo, Composer | Yes | mirava set / get / reset. |
| Docker Engine (Windows containers) | Test only | mirava docker status / speed work; mirava set docker refuses on Windows. Edit daemon.json by hand. |

The check\_mirrors.sh script is Linux only.

## 2. Supported versions and architectures

| Item | Value |
| --- | --- |
| Windows Server versions | 2016, 2019, 2022, 2025 (the Go 1.26 toolchain used to build mirava supports Windows Server 2016 and newer) |
| Editions | Desktop Experience and Server Core (all commands are PowerShell) |
| x64 | mirava-windows-amd64.zip |
| ARM64 | mirava-windows-arm64.zip (rare on servers) |
| CLI version documented | mirava 0.3.3 (core v0.4.6) |

On Server Core there is no Start menu: type powershell at the command prompt that opens after login.

**Administrator rights.** Installing mirava for your own account and configuring npm, pip, Go, Cargo or Composer needs no admin rights: these settings are per user. If a service account runs your builds (for example a CI agent), run the mirava set commands **as that account**, or its builds will not see the change. Installing mirava for all users (section 3, option B) and editing Docker's daemon.json need an elevated PowerShell (right-click > Run as administrator).

**TLS on Server 2016.** Older Windows PowerShell 5.1 may default to TLS 1.0, and GitHub refuses it. Run this first in each new window on Server 2016 (harmless on newer versions):

```powershell
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
```

## 3. Install Mirava CLI

Download and verify (x64 shown; use arm64 on ARM servers):

```powershell
$Arch = "amd64"
$Ver  = "v0.3.3"
$Base = "https://github.com/miravaOrg/mirava-cli/releases/download/$Ver"
Set-Location $env:TEMP
Invoke-WebRequest "$Base/mirava-windows-$Arch.zip" -OutFile "mirava-windows-$Arch.zip" -UseBasicParsing
Invoke-WebRequest "$Base/checksums.txt" -OutFile "checksums.txt" -UseBasicParsing
$Expected = (Select-String " mirava-windows-$Arch.zip$" checksums.txt).Line.Split(" ")[0]
$Actual   = (Get-FileHash "mirava-windows-$Arch.zip" -Algorithm SHA256).Hash.ToLower()
if ($Expected -eq $Actual) { "Checksum OK" } else { "CHECKSUM MISMATCH - do not use this file" }
```

Expected output: Checksum OK. -UseBasicParsing is needed on Server Core, where Internet Explorer's engine is missing.

**Option A, current user only (no admin):**

```powershell
$Dir = "$env:LOCALAPPDATA\Programs\mirava"
New-Item -ItemType Directory -Force $Dir | Out-Null
Expand-Archive "mirava-windows-$Arch.zip" -DestinationPath $Dir -Force
Get-ChildItem $Dir -Recurse | Unblock-File
$P = [Environment]::GetEnvironmentVariable("Path", "User")
if ($P -notlike "*$Dir*") { [Environment]::SetEnvironmentVariable("Path", "$P;$Dir", "User") }
```

**Option B, all users (elevated PowerShell):**

```powershell
$Dir = "C:\Program Files\mirava"
New-Item -ItemType Directory -Force $Dir | Out-Null
Expand-Archive "mirava-windows-$Arch.zip" -DestinationPath $Dir -Force
Get-ChildItem $Dir -Recurse | Unblock-File
$P = [Environment]::GetEnvironmentVariable("Path", "Machine")
if ($P -notlike "*$Dir*") { [Environment]::SetEnvironmentVariable("Path", "$P;$Dir", "Machine") }
```

Open a new PowerShell window afterwards. Services and CI agents pick up a machine PATH change only after they restart.

If mirava.exe landed in a subfolder, move it up into $Dir (Get-ChildItem $Dir -Recurse -Filter mirava.exe shows where it is).

## 4. Verify the installation

```powershell
Get-Command mirava
mirava
```

Expected first line of the second command:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

## 5. Find available mirrors

```powershell
Invoke-WebRequest "https://raw.githubusercontent.com/MiravaOrg/Mirava/main/mirrors_list.yaml" -OutFile "$env:TEMP\mirrors_list.yaml" -UseBasicParsing
$name = $null; $url = $null
Get-Content "$env:TEMP\mirrors_list.yaml" | ForEach-Object {
  if ($_ -match '^- name:\s*(.+)$') { $name = $Matches[1] }
  elseif ($_ -match '^  url:\s*(\S+)') { $url = $Matches[1] }
  elseif ($_ -match '^  - Docker Registry\s*$') { "$name -> $url" }
}
```

Replace `Docker Registry` with `PyPI`, `npm`, `Go` or `Composer` to list mirrors for those tools (the list has no Cargo mirrors). The URL shown is the mirror's base address; its web page usually gives the exact registry address for each tool. The same list is on miravaorg.ir.

## 6. Test mirror availability

```powershell
mirava docker status https://YOUR-DOCKER-MIRROR/
mirava pypi status https://YOUR-PYPI-MIRROR/simple
mirava npm status https://YOUR-NPM-MIRROR/
mirava go status https://YOUR-GO-PROXY/
mirava cargo status https://YOUR-CARGO-INDEX/
mirava composer status https://YOUR-COMPOSER-MIRROR/
```

Success prints a confirmation line and exits with code 0 (check with $LASTEXITCODE in scripts). Failure prints a line starting with Error: and exits with 1, for example Error: request to https://example.invalid/ failed: invalid mirror.

Servers often sit behind a proxy: set $env:HTTPS\_PROXY = "http://proxy.example:3128" and mirava uses it. For DNS problems add --dns or --dns=1.1.1.1.

## 7. Test download speed

```powershell
mirava docker speed https://YOUR-DOCKER-MIRROR/
mirava pypi speed https://YOUR-PYPI-MIRROR/simple -t 20
```

Each test runs for 10 seconds by default (-t sets the seconds) and prints the speed. Compare mirrors and keep the fastest.

## 8. Check package availability

```powershell
mirava pypi package https://YOUR-PYPI-MIRROR/simple requests
mirava npm package https://YOUR-NPM-MIRROR/ express
mirava docker package https://YOUR-DOCKER-MIRROR/ library/nginx
```

The command reports whether the package (or image) is reachable on that mirror.

## 9. Configure your tools to use a mirror

### 9.1 Back up first

Run this as the account that will use the tools:

```powershell
foreach ($t in "npm","pypi","go","cargo","composer") { "== $t =="; mirava get $t 2>&1 } | Out-File "$HOME\mirava-before.txt"
```

### 9.2 Language tools

```powershell
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY/
mirava set cargo https://YOUR-CARGO-INDEX/
mirava set composer https://YOUR-COMPOSER-MIRROR/
```

Where each setting is stored: npm in `%USERPROFILE%\.npmrc`; pip in `%APPDATA%\pip\pip.ini`; Go in `%APPDATA%\go\env`; Cargo in `%USERPROFILE%\.cargo\config.toml`; Composer in `%APPDATA%\Composer\config.json`. Each `set` checks the mirror first and changes nothing if the check fails; `--force` skips the check.

For a machine-wide pip setting instead (elevated), use `pip config --global set global.index-url YOUR-URL`, which writes `C:\ProgramData\pip\pip.ini`. Mirava itself only writes per-user settings.

### 9.3 Docker Engine on Windows Server (manual, elevated)

mirava set docker refuses on Windows. Edit Docker's config yourself:

```powershell
$Cfg = "C:\ProgramData\docker\config\daemon.json"
New-Item -ItemType Directory -Force (Split-Path $Cfg) | Out-Null
if (Test-Path $Cfg) { Copy-Item $Cfg "$Cfg.bak" } else { "{}" | Set-Content $Cfg -Encoding ascii }
notepad $Cfg
```

Add "registry-mirrors": \["https://YOUR-DOCKER-MIRROR"\] inside the outer braces (with a comma if other keys exist), save, then:

```powershell
Restart-Service docker
docker info | Select-String -Context 0,2 "Registry Mirrors"
```

Save the file as plain ASCII or UTF-8 without BOM: Windows PowerShell 5.1's Set-Content -Encoding utf8 adds a BOM that Docker may reject. Registry mirrors only cover Docker Hub. Windows base images come from mcr.microsoft.com, which these mirrors do not cover, so expect little gain for Windows containers.

If you run Docker Desktop on a Server with Desktop Experience instead, use Settings > Docker Engine as in the Windows 10 and 11 guide.

## 10. Verify the new configuration

```powershell
mirava get npm
mirava get pypi
mirava get go
mirava get cargo
mirava get composer
```

Each shows the address now in use. Then run one real install with each tool you changed (for example npm view express version).

## 11. Restore the original configuration

```powershell
mirava reset npm
mirava reset pypi
mirava reset go
mirava reset cargo
mirava reset composer
```

Compare with $HOME\\mirava-before.txt and re-apply any custom registry you had before.

Docker (elevated):

```powershell
$Cfg = "C:\ProgramData\docker\config\daemon.json"
if (Test-Path "$Cfg.bak") { Copy-Item "$Cfg.bak" $Cfg -Force } else { Remove-Item $Cfg }
Restart-Service docker
```

Remove the CLI by deleting its folder and removing it from PATH (user or machine, depending on the option you used).

## 12. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Invoke-WebRequest: Could not create SSL/TLS secure channel | TLS 1.0 default on Server 2016 | Run the Tls12 line from section 2. |
| Invoke-WebRequest fails mentioning Internet Explorer | Server Core without IE engine | Add -UseBasicParsing. |
| mirava is not recognized | PATH not reloaded | Open a new window; restart the service/agent for machine PATH. |
| CI builds still use the old registry | Settings were made under another account | Run mirava set as the build service account. |
| Error: ... failed: invalid mirror | Wrong registry path or mirror down | Use the exact registry URL from the mirror's page; try another. |
| docker service fails to start after editing | Invalid JSON or BOM | Restore daemon.json.bak, fix commas, save without BOM. |
| Windows images still slow | mcr.microsoft.com is not mirrored | Expected; mirrors only help Docker Hub images. |
| set ubuntu / debian / pacman fail | Linux-only commands | Not applicable to Windows Server. |
| Timeouts | Proxy required | Set HTTPS\_PROXY. |

*Expected outputs come from the mirava 0.3.3 source code. Commands were not run on a real Windows Server for this handbook.*

The [Language and container tools](/docs/en/language-tools/) page explains every `set`, `get` and `reset` in more detail.
