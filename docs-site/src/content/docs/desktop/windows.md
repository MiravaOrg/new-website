---
title: "Windows 10 و 11"
description: "Windows 10 و Windows 11 برای Mirava یکسان رفتار می‌کنند، پس این راهنمای واحد هر دو را پوشش می‌دهد."
---

Windows 10 و Windows 11 برای Mirava یکسان رفتار می‌کنند، پس این راهنمای واحد هر دو را پوشش می‌دهد. mirava CLI میرورهای همه اکوسیستم‌های پشتیبانی‌شده را می‌آزماید و npm، pip، Go، Cargo و Composer را به یک میرور منتقل می‌کند. Winget، Chocolatey، Scoop، Microsoft Store یا Docker Desktop را پیکربندی نمی‌کند، و `check_mirrors.sh` روی Windows اجرا نمی‌شود (حتی در Git Bash). برای Windows Server از راهنمای Windows Server استفاده کنید.

## ۱. مقدمه

Windows یک مخزن بسته سیستمی واحد برای میرور کردن ندارد. Winget و Chocolatey نصب‌کننده‌ها را از سایت‌های فروشندگان مختلف دانلود می‌کنند و هیچ میرور Mirava آن‌ها را ارائه نمی‌دهد. جایی که Mirava کمک می‌کند ابزارهای توسعه است: هر مدیر بسته زبان یک نشانی رجیستری در پروفایل کاربری شما نگه می‌دارد و `mirava set` آن را برایتان تغییر می‌دهد.

| ابزار | محل نوشتن `mirava set` در Windows |
| --- | --- |
| npm | `%USERPROFILE%\.npmrc` (از طریق `npm config set registry`) |
| pip | `%APPDATA%\pip\pip.ini` (از طریق `pip config set global.index-url`) |
| Go | `%APPDATA%\go\env` (از طریق `go env -w GOPROXY=...`) |
| Cargo | `%USERPROFILE%\.cargo\config.toml` |
| Composer | `%APPDATA%\Composer\config.json` (از طریق `composer config --global`) |
| Docker Desktop | پشتیبانی نمی‌شود: `set docker` روی Windows اجرا نمی‌شود؛ دستی پیکربندی کنید (مرحله ۹) |

اگر از WSL استفاده می‌کنید، داخل WSL راهنمای لینوکس مربوط به توزیع WSL خود را دنبال کنید؛ این راهنما Windows بومی را پوشش می‌دهد.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x64 (AMD64) | ARM64 |
| --- | --- | --- |
| باینری mirava CLI | `mirava-windows-amd64.zip` | `mirava-windows-arm64.zip` |
| آزمودن هر اکوسیستم | بله | بله |
| `set`/`get`/`reset` برای npm، pypi، go، cargo، composer | بله | بله |
| `set docker` | خیر | خیر |
| Winget، Chocolatey، Scoop | خیر | خیر |
| `check_mirrors.sh` | خیر (Bash، فقط لینوکس) | خیر |

همه ویرایش‌های Windows 10 و Windows 11 کار می‌کنند (Home، Pro، Enterprise، Education)؛ CLI با Go 1.26 ساخته شده که از Windows 10 به بعد پشتیبانی می‌کند. ARM64 شامل رایانه‌های Snapdragon و Copilot+ و Surface Pro X است. معماری خود را در PowerShell با `$env:PROCESSOR_ARCHITECTURE` بررسی کنید: `AMD64` یعنی x64 و `ARM64` یعنی ARM. نسخه x64 را روی رایانه ARM64 نصب نکنید: با شبیه‌سازی اجرا می‌شود، ولی نسخه بومی سریع‌تر است.

**دسترسی Administrator:** لازم نیست. همه کارهای این راهنما در یک پنجره عادی PowerShell اجرا می‌شوند و فقط تنظیمات کاربری خودتان را تغییر می‌دهند.

## ۳. نصب Mirava CLI

**Windows PowerShell** را باز کنید (بدون دسترسی Administrator) و برای x64 اجرا کنید:

```powershell
$ProgressPreference = 'SilentlyContinue'
cd $env:USERPROFILE\Downloads
Invoke-WebRequest -Uri https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-windows-amd64.zip -OutFile mirava-windows-amd64.zip
Invoke-WebRequest -Uri https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt -OutFile checksums.txt
$expected = ((Select-String -Path .\checksums.txt -Pattern 'mirava-windows-amd64.zip').Line -split '\s+')[0]
$actual = (Get-FileHash .\mirava-windows-amd64.zip -Algorithm SHA256).Hash
$expected -eq $actual
```

خط آخر باید `True` چاپ کند. اگر `False` چاپ کرد، هر دو فایل را حذف و دوباره دانلود کنید. روی ARM64 در هر سه جا به جای `amd64` بنویسید `arm64`.

فایل را باز کنید، برنامه را به پوشه کاربری خود منتقل کنید و به `PATH` اضافه کنید:

```powershell
Expand-Archive .\mirava-windows-amd64.zip -DestinationPath .\mirava-unzipped -Force
New-Item -ItemType Directory -Force "$env:LOCALAPPDATA\Programs\mirava" | Out-Null
Move-Item .\mirava-unzipped\mirava.exe "$env:LOCALAPPDATA\Programs\mirava\" -Force
Unblock-File "$env:LOCALAPPDATA\Programs\mirava\mirava.exe"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path", "User") + ";$env:LOCALAPPDATA\Programs\mirava", "User")
```

PowerShell را ببندید و پنجره جدیدی باز کنید تا `PATH` جدید اعمال شود. `Unblock-File` علامت «دانلودشده از اینترنت» را برمی‌دارد که باعث می‌شود SmartScreen درباره برنامه بدون امضا سؤال کند. در Windows 11 با **Smart App Control** روشن، برنامه بدون امضا ممکن است همچنان مسدود شود؛ به جای آن از طریق npm نصب کنید (پایین).

اگر GitHub مسدود است ولی یک میرور npm کار می‌کند و Node.js 18 به بعد نصب است: `npm install -g mirava-cli --registry https://YOUR-NPM-MIRROR/`.

## ۴. بررسی نصب

```powershell
mirava
mirava --help
```

خط اول مورد انتظار:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

`mirava --help` دستورهای `apt`، `cargo`، `composer`، `debian`، `docker`، `get`، `go`، `npm`، `pacman`، `pypi`، `reset`، `set` و `ubuntu` را فهرست می‌کند.

## ۵. پیدا کردن میرورهای موجود

فهرست Mirava را دانلود و موارد ابزارهای توسعه را چاپ کنید:

```powershell
Invoke-WebRequest -Uri https://raw.githubusercontent.com/MiravaOrg/Mirava/refs/heads/main/mirrors_list.yaml -OutFile mirrors_list.yaml
$name = ''; $url = ''
Get-Content .\mirrors_list.yaml | ForEach-Object {
  if ($_ -match '^- name: (.*)') { $name = $Matches[1] }
  elseif ($_ -match '^  url: (.*)') { $url = $Matches[1] }
  elseif ($_ -match '^  - (npm|PyPI|Go|Composer|Docker Registry)$') { "$($Matches[1]): $name -> $url" }
}
```

خطوط مورد انتظار شبیه `npm: Runflare -> https://runflare.com/mirrors` هستند. بسیاری از موارد صفحه مستندات‌اند: آن‌ها را باز کنید و نشانی واقعی رجیستری را کپی کنید (مثلاً نشانی رجیستری npm که به `/` ختم می‌شود، یا نشانی PyPI که به `/simple` ختم می‌شود). می‌توانید [miravaorg.ir](https://miravaorg.ir) را هم ببینید.

## ۶. آزمودن دسترس‌پذیری میرور

```powershell
mirava npm status https://YOUR-NPM-MIRROR/
mirava pypi status https://YOUR-PYPI-MIRROR/simple
mirava go status https://YOUR-GO-PROXY
mirava cargo status https://YOUR-CARGO-SPARSE-INDEX
mirava composer status https://YOUR-PACKAGIST-MIRROR
mirava docker status https://YOUR-DOCKER-MIRROR
```

هر میرور سالم چاپ می‌کند:

```
Status: ✅ OK
URL: https://YOUR-NPM-MIRROR/
Test Path: ...
Status Code: 200
```

شکست پیام `Error: ...` را چاپ می‌کند و `$LASTEXITCODE` را `1` می‌کند. برای مقایسه دید چهار resolver از host، `--dns` را اضافه کنید.

## ۷. آزمودن سرعت دانلود

```powershell
mirava npm speed https://YOUR-NPM-MIRROR/ -p lodash -t 15
mirava pypi speed https://YOUR-PYPI-MIRROR/simple -t 15
mirava docker speed https://YOUR-DOCKER-MIRROR -p alpine -t 20
```

خروجی مورد انتظار:

```
Speed: 6.21 MB/s
URL: https://YOUR-NPM-MIRROR/
Package: lodash
Timeout: 15 seconds
Download Size: 1.30 MB
```

دو یا سه میرور را بیازمایید و سریع‌ترین را نگه دارید. یک بسته کوچک پیش از پایان مهلت تمام می‌شود، پس سرعت نشان‌دهنده یک دانلود کوتاه است.

## ۸. بررسی وجود بسته

```powershell
mirava npm package https://YOUR-NPM-MIRROR/ lodash
mirava pypi package https://YOUR-PYPI-MIRROR/simple requests
mirava cargo package https://YOUR-CARGO-SPARSE-INDEX serde
mirava go package https://YOUR-GO-PROXY github.com/spf13/cobra
```

خروجی مورد انتظار:

```
Status: ✅ EXISTS
URL: https://YOUR-NPM-MIRROR/
Package: lodash
Version: 4.17.21
```

`Status: ❌ NOT FOUND` یعنی آن میرور بسته را ندارد.

## ۹. پیکربندی مدیرهای بسته برای استفاده از میرور

ابتدا از تنظیمات فعلی پشتیبان بگیرید:

```powershell
mirava get npm      > "$env:USERPROFILE\mirava-before.txt"
mirava get pypi    >> "$env:USERPROFILE\mirava-before.txt"
mirava get go      >> "$env:USERPROFILE\mirava-before.txt"
mirava get cargo   >> "$env:USERPROFILE\mirava-before.txt"
mirava get composer >> "$env:USERPROFILE\mirava-before.txt"
```

سپس ابزارهایی را که استفاده می‌کنید تغییر دهید. این‌ها را با کاربر عادی اجرا کنید، نه Administrator:

```powershell
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY
mirava set cargo https://YOUR-CARGO-SPARSE-INDEX
mirava set composer https://YOUR-PACKAGIST-MIRROR
```

هر کدام مثلاً چاپ می‌کند:

```
Checking mirror https://YOUR-NPM-MIRROR/ ...
Mirror is up (status 200, path ...)
✅ npm mirror set to https://YOUR-NPM-MIRROR/
```

ابزار باید از قبل نصب و در `PATH` باشد (`npm`، `pip` یا `pip3`، `go`، `composer`)؛ Cargo چیزی لازم ندارد چون CLI فایلش را مستقیم می‌نویسد.

**Docker Desktop (دستی):** `mirava set docker` با پیام `Error: docker daemon config can only be set on Linux or macOS` متوقف می‌شود. Docker Desktop را باز کنید، به **Settings، Docker Engine** بروید، `"registry-mirrors": ["https://YOUR-DOCKER-MIRROR"]` را به JSON اضافه کنید و **Apply & restart** را بزنید.

## ۱۰. بررسی پیکربندی جدید

```powershell
mirava get npm
mirava get pypi
mirava get go
mirava get cargo
mirava get composer
```

انتظار، مثلاً:

```
Registry: https://YOUR-NPM-MIRROR/
Index URL: https://YOUR-PYPI-MIRROR/simple
GOPROXY: https://YOUR-GO-PROXY
```

سپس یک نصب واقعی انجام دهید، مثلاً `npm view lodash version` یا `pip download requests --no-deps -d $env:TEMP`.

## ۱۱. بازگرداندن پیکربندی اصلی

```powershell
mirava reset npm
mirava reset pypi
mirava reset go
mirava reset cargo
mirava reset composer
```

خطوط مورد انتظار: `✅ npm registry reset to default (registry.npmjs.org)`، `✅ pip index-url reset to default (pypi.org)`، `✅ GOPROXY reset to default (https://proxy.golang.org,direct)`، `✅ cargo reset to default crates.io`، `✅ composer reset to default packagist`. این دستورها به پیش‌فرض‌های عمومی برمی‌گردانند؛ اگر قبلاً میرور سازمانی داشتید، آن را از `mirava-before.txt` برگردانید. برای Docker Desktop خط `registry-mirrors` را در **Settings، Docker Engine** حذف کنید.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `mirava : The term 'mirava' is not recognized ...` | `PATH` در این پنجره به‌روز نشده | یک پنجره جدید PowerShell باز کنید؛ `$env:Path` را بررسی کنید |
| «Windows protected your PC» (SmartScreen) | دانلود بدون امضا | `Unblock-File` را مانند مرحله ۳ اجرا کنید یا **More info، Run anyway** را بزنید |
| `Error: pip not found on PATH; install it or set the mirror manually` | پوشه `Scripts` پایتون در `PATH` نیست | Python را با گزینه «Add to PATH» دوباره نصب کنید یا `py -m pip config set global.index-url https://YOUR-PYPI-MIRROR/simple` را اجرا کنید |
| `Error: npm not found on PATH; ...` | Node.js نصب نیست | Node.js را نصب کنید و پنجره جدیدی باز کنید |
| `Error: docker daemon config can only be set on Linux or macOS` | روی Windows طبیعی است | از تنظیمات Docker Desktop استفاده کنید |
| `Error: mirror check failed: ...; use --force` | میرور از کار افتاده یا نشانی یک صفحه وب است | با `status` بیازمایید؛ نشانی واقعی رجیستری را به‌کار ببرید |
| `Invoke-WebRequest : ... SSL/TLS secure channel` | پیش‌فرض‌های قدیمی TLS | `[Net.ServicePointManager]::SecurityProtocol = 'Tls12'` را اجرا کنید یا از `curl.exe -LO <url>` استفاده کنید |
| پروکسی سازمانی | CLI از متغیرهای محیطی پروکسی استفاده می‌کند | پیش از اجرا `$env:HTTPS_PROXY = 'http://proxy:8080'` را تنظیم کنید |
| مسدود شدن توسط Smart App Control (Windows 11) | برنامه بدون امضا | به جای آن با `npm install -g mirava-cli` نصب کنید |
| Cargo میرور را نادیده می‌گیرد | `CARGO_HOME` به جای دیگری اشاره می‌کند | CLI در `%USERPROFILE%\.cargo\config.toml` می‌نویسد؛ بلوک‌های `[source.*]` را به `%CARGO_HOME%\config.toml` کپی کنید |

صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» هر `set`، `get` و `reset` را با جزئیات بیشتر توضیح می‌دهد و محل ذخیره تنظیم هر ابزار را فهرست می‌کند.
