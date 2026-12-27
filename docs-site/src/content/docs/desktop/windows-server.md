---
title: "Windows Server"
description: "Mirava فهرستی گزینش‌شده از میرورهای بسته میزبانی‌شده در ایران است، به‌علاوه یک ابزار خط فرمان به نام mirava که این میرورها را می‌آزماید و ابزارهای توسعه را به…"
---

## ۱. مقدمه

Mirava فهرستی گزینش‌شده از میرورهای بسته میزبانی‌شده در ایران است، به‌علاوه یک ابزار خط فرمان به نام mirava که این میرورها را می‌آزماید و ابزارهای توسعه را به آن‌ها هدایت می‌کند. روی Windows Server، mirava CLI **رجیستری‌های زبان** (npm، pip، Go modules، Cargo، Composer) را پوشش می‌دهد و می‌تواند میرورهای Docker Hub را **بیازماید**. Docker Engine روی Windows Server به‌صورت دستی پیکربندی می‌شود (بخش ۹.۳).

| مدیر بسته / سرویس | پشتیبانی Mirava | توضیح |
| --- | --- | --- |
| Windows Update / WSUS | خیر | Mirava چیزی برای Windows Update ندارد. |
| winget | خیر | در CLI یا کتابخانه هسته نیست؛ روی Server، winget فقط از Server 2025 به بعد وجود دارد. |
| Chocolatey | خیر | در CLI یا کتابخانه هسته نیست. |
| PowerShell Gallery (Install-Module) / NuGet | خیر | NuGet در کتابخانه هسته «پیاده‌سازی‌نشده» فهرست شده است. |
| npm، pip، Go، Cargo، Composer | بله | `mirava set` / `get` / `reset`. |
| Docker Engine (کانتینرهای Windows) | فقط آزمون | `mirava docker status` / `speed` کار می‌کنند؛ `mirava set docker` روی Windows اجرا نمی‌شود. `daemon.json` را دستی ویرایش کنید. |

اسکریپت `check_mirrors.sh` فقط برای لینوکس است.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | مقدار |
| --- | --- |
| نسخه‌های Windows Server | 2016، 2019، 2022، 2025 (ابزار Go 1.26 که mirava با آن ساخته شده از Windows Server 2016 به بعد پشتیبانی می‌کند) |
| ویرایش‌ها | Desktop Experience و Server Core (همه دستورها PowerShell هستند) |
| x64 | `mirava-windows-amd64.zip` |
| ARM64 | `mirava-windows-arm64.zip` (در سرورها نادر است) |
| نسخه CLI مستندشده | mirava 0.3.3 (core v0.4.6) |

در Server Core منوی Start وجود ندارد: در خط فرمانی که پس از ورود باز می‌شود `powershell` را تایپ کنید.

**دسترسی Administrator.** نصب mirava برای حساب خودتان و پیکربندی npm، pip، Go، Cargo یا Composer به دسترسی admin نیاز ندارد: این تنظیمات برای هر کاربر جداگانه‌اند. اگر یک حساب سرویس ساخت‌های شما را اجرا می‌کند (مثلاً یک عامل CI)، دستورهای `mirava set` را **با همان حساب** اجرا کنید، وگرنه ساخت‌هایش تغییر را نمی‌بینند. نصب mirava برای همه کاربران (بخش ۳، گزینه ب) و ویرایش `daemon.json` داکر به PowerShell با دسترسی بالا نیاز دارد (کلیک راست، Run as administrator).

**TLS روی Server 2016.** Windows PowerShell 5.1 قدیمی ممکن است به‌طور پیش‌فرض از TLS 1.0 استفاده کند که GitHub آن را نمی‌پذیرد. روی Server 2016 این را ابتدا در هر پنجره جدید اجرا کنید (روی نسخه‌های جدیدتر بی‌ضرر است):

```powershell
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
```

## ۳. نصب Mirava CLI

دانلود و بررسی (نمونه x64؛ روی سرورهای ARM از arm64 استفاده کنید):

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

خروجی مورد انتظار: `Checksum OK.` گزینه `-UseBasicParsing` در Server Core که موتور Internet Explorer ندارد لازم است.

**گزینه الف، فقط کاربر فعلی (بدون admin):**

```powershell
$Dir = "$env:LOCALAPPDATA\Programs\mirava"
New-Item -ItemType Directory -Force $Dir | Out-Null
Expand-Archive "mirava-windows-$Arch.zip" -DestinationPath $Dir -Force
Get-ChildItem $Dir -Recurse | Unblock-File
$P = [Environment]::GetEnvironmentVariable("Path", "User")
if ($P -notlike "*$Dir*") { [Environment]::SetEnvironmentVariable("Path", "$P;$Dir", "User") }
```

**گزینه ب، همه کاربران (PowerShell با دسترسی بالا):**

```powershell
$Dir = "C:\Program Files\mirava"
New-Item -ItemType Directory -Force $Dir | Out-Null
Expand-Archive "mirava-windows-$Arch.zip" -DestinationPath $Dir -Force
Get-ChildItem $Dir -Recurse | Unblock-File
$P = [Environment]::GetEnvironmentVariable("Path", "Machine")
if ($P -notlike "*$Dir*") { [Environment]::SetEnvironmentVariable("Path", "$P;$Dir", "Machine") }
```

پس از آن یک پنجره جدید PowerShell باز کنید. سرویس‌ها و عامل‌های CI تغییر PATH ماشین را فقط پس از راه‌اندازی مجدد می‌بینند.

اگر `mirava.exe` در یک زیرپوشه قرار گرفت، آن را به `$Dir` منتقل کنید (`Get-ChildItem $Dir -Recurse -Filter mirava.exe` محل آن را نشان می‌دهد).

## ۴. بررسی نصب

```powershell
Get-Command mirava
mirava
```

خط اول مورد انتظار از دستور دوم:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

## ۵. پیدا کردن میرورهای موجود

```powershell
Invoke-WebRequest "https://raw.githubusercontent.com/MiravaOrg/Mirava/main/mirrors_list.yaml" -OutFile "$env:TEMP\mirrors_list.yaml" -UseBasicParsing
$name = $null; $url = $null
Get-Content "$env:TEMP\mirrors_list.yaml" | ForEach-Object {
  if ($_ -match '^- name:\s*(.+)$') { $name = $Matches[1] }
  elseif ($_ -match '^  url:\s*(\S+)') { $url = $Matches[1] }
  elseif ($_ -match '^  - Docker Registry\s*$') { "$name -> $url" }
}
```

برای فهرست میرورهای ابزارهای دیگر، به جای `Docker Registry` بنویسید `PyPI`، `npm`، `Go` یا `Composer` (فهرست هیچ میرور Cargo ندارد). نشانی نمایش‌داده‌شده نشانی پایه میرور است؛ صفحه وب آن معمولاً نشانی دقیق رجیستری هر ابزار را می‌دهد. همین فهرست در miravaorg.ir هم هست.

## ۶. آزمودن دسترس‌پذیری میرور

```powershell
mirava docker status https://YOUR-DOCKER-MIRROR/
mirava pypi status https://YOUR-PYPI-MIRROR/simple
mirava npm status https://YOUR-NPM-MIRROR/
mirava go status https://YOUR-GO-PROXY/
mirava cargo status https://YOUR-CARGO-INDEX/
mirava composer status https://YOUR-COMPOSER-MIRROR/
```

موفقیت یک خط تأیید چاپ می‌کند و با کد ۰ خارج می‌شود (در اسکریپت‌ها با `$LASTEXITCODE` بررسی کنید). شکست خطی که با `Error:` شروع می‌شود چاپ می‌کند و با کد ۱ خارج می‌شود، مثلاً `Error: request to https://example.invalid/ failed: invalid mirror`.

سرورها اغلب پشت پروکسی هستند: `$env:HTTPS_PROXY = "http://proxy.example:3128"` را تنظیم کنید تا mirava از آن استفاده کند. برای مشکلات DNS گزینه `--dns` یا `--dns=1.1.1.1` را اضافه کنید.

## ۷. آزمودن سرعت دانلود

```powershell
mirava docker speed https://YOUR-DOCKER-MIRROR/
mirava pypi speed https://YOUR-PYPI-MIRROR/simple -t 20
```

هر آزمون به‌طور پیش‌فرض ۱۰ ثانیه اجرا می‌شود (`-t` تعداد ثانیه‌ها را تعیین می‌کند) و سرعت را چاپ می‌کند. میرورها را مقایسه کنید و سریع‌ترین را نگه دارید.

## ۸. بررسی وجود بسته

```powershell
mirava pypi package https://YOUR-PYPI-MIRROR/simple requests
mirava npm package https://YOUR-NPM-MIRROR/ express
mirava docker package https://YOUR-DOCKER-MIRROR/ library/nginx
```

دستور گزارش می‌دهد که آیا بسته (یا ایمیج) روی آن میرور در دسترس است.

## ۹. پیکربندی ابزارها برای استفاده از میرور

### ۹.۱ ابتدا پشتیبان بگیرید

این را با حسابی که از ابزارها استفاده خواهد کرد اجرا کنید:

```powershell
foreach ($t in "npm","pypi","go","cargo","composer") { "== $t =="; mirava get $t 2>&1 } | Out-File "$HOME\mirava-before.txt"
```

### ۹.۲ ابزارهای زبان

```powershell
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY/
mirava set cargo https://YOUR-CARGO-INDEX/
mirava set composer https://YOUR-COMPOSER-MIRROR/
```

محل ذخیره هر تنظیم: npm در `%USERPROFILE%\.npmrc`؛ pip در `%APPDATA%\pip\pip.ini`؛ Go در `%APPDATA%\go\env`؛ Cargo در `%USERPROFILE%\.cargo\config.toml`؛ Composer در `%APPDATA%\Composer\config.json`. هر `set` ابتدا میرور را بررسی می‌کند و اگر بررسی شکست بخورد چیزی را تغییر نمی‌دهد؛ `--force` بررسی را رد می‌کند.

برای تنظیم سراسری pip روی کل ماشین (با دسترسی بالا) از `pip config --global set global.index-url YOUR-URL` استفاده کنید که در `C:\ProgramData\pip\pip.ini` می‌نویسد. خود Mirava فقط تنظیمات هر کاربر را می‌نویسد.

### ۹.۳ Docker Engine روی Windows Server (دستی، با دسترسی بالا)

`mirava set docker` روی Windows اجرا نمی‌شود. پیکربندی Docker را خودتان ویرایش کنید:

```powershell
$Cfg = "C:\ProgramData\docker\config\daemon.json"
New-Item -ItemType Directory -Force (Split-Path $Cfg) | Out-Null
if (Test-Path $Cfg) { Copy-Item $Cfg "$Cfg.bak" } else { "{}" | Set-Content $Cfg -Encoding ascii }
notepad $Cfg
```

`"registry-mirrors": ["https://YOUR-DOCKER-MIRROR"]` را داخل آکولادهای بیرونی اضافه کنید (اگر کلیدهای دیگری هست، با ویرگول)، ذخیره کنید و سپس:

```powershell
Restart-Service docker
docker info | Select-String -Context 0,2 "Registry Mirrors"
```

فایل را به‌صورت ASCII ساده یا UTF-8 بدون BOM ذخیره کنید: `Set-Content -Encoding utf8` در Windows PowerShell 5.1 یک BOM اضافه می‌کند که Docker ممکن است آن را نپذیرد. میرورهای رجیستری فقط Docker Hub را پوشش می‌دهند. ایمیج‌های پایه Windows از `mcr.microsoft.com` می‌آیند که این میرورها پوشش نمی‌دهند، پس برای کانتینرهای Windows بهبود کمی انتظار داشته باشید.

اگر به جای آن Docker Desktop را روی Server با Desktop Experience اجرا می‌کنید، مانند راهنمای Windows 10 و 11 از Settings، Docker Engine استفاده کنید.

## ۱۰. بررسی پیکربندی جدید

```powershell
mirava get npm
mirava get pypi
mirava get go
mirava get cargo
mirava get composer
```

هر کدام نشانی در حال استفاده را نشان می‌دهد. سپس با هر ابزاری که تغییر دادید یک نصب واقعی انجام دهید (مثلاً `npm view express version`).

## ۱۱. بازگرداندن پیکربندی اصلی

```powershell
mirava reset npm
mirava reset pypi
mirava reset go
mirava reset cargo
mirava reset composer
```

با `$HOME\mirava-before.txt` مقایسه کنید و هر رجیستری سفارشی که قبلاً داشتید را دوباره اعمال کنید.

Docker (با دسترسی بالا):

```powershell
$Cfg = "C:\ProgramData\docker\config\daemon.json"
if (Test-Path "$Cfg.bak") { Copy-Item "$Cfg.bak" $Cfg -Force } else { Remove-Item $Cfg }
Restart-Service docker
```

CLI را با حذف پوشه‌اش و حذف آن از PATH (کاربر یا ماشین، بسته به گزینه‌ای که استفاده کردید) پاک کنید.

## ۱۲. رفع اشکال

| نشانه | علت | راه‌حل |
| --- | --- | --- |
| `Invoke-WebRequest: Could not create SSL/TLS secure channel` | پیش‌فرض TLS 1.0 روی Server 2016 | خط Tls12 در بخش ۲ را اجرا کنید. |
| `Invoke-WebRequest` با اشاره به Internet Explorer شکست می‌خورد | Server Core بدون موتور IE | `-UseBasicParsing` را اضافه کنید. |
| `mirava is not recognized` | PATH دوباره بارگذاری نشده | پنجره جدیدی باز کنید؛ برای PATH ماشین، سرویس یا عامل را راه‌اندازی مجدد کنید. |
| ساخت‌های CI همچنان از رجیستری قبلی استفاده می‌کنند | تنظیمات با حساب دیگری انجام شده | `mirava set` را با حساب سرویس ساخت اجرا کنید. |
| `Error: ... failed: invalid mirror` | مسیر رجیستری اشتباه یا میرور از کار افتاده | نشانی دقیق رجیستری را از صفحه میرور به‌کار ببرید؛ میرور دیگری امتحان کنید. |
| سرویس docker پس از ویرایش اجرا نمی‌شود | JSON نامعتبر یا BOM | `daemon.json.bak` را برگردانید، ویرگول‌ها را اصلاح و بدون BOM ذخیره کنید. |
| ایمیج‌های Windows همچنان کند هستند | `mcr.microsoft.com` میرور نشده | طبیعی است؛ میرورها فقط به ایمیج‌های Docker Hub کمک می‌کنند. |
| `set ubuntu` / `debian` / `pacman` شکست می‌خورند | دستورهای مخصوص لینوکس | برای Windows Server کاربرد ندارند. |
| پایان مهلت (Timeout) | پروکسی لازم است | `HTTPS_PROXY` را تنظیم کنید. |

*خروجی‌های مورد انتظار از کد منبع mirava 0.3.3 گرفته شده‌اند. دستورها برای این راهنما روی یک Windows Server واقعی اجرا نشده‌اند.*

صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» هر `set`، `get` و `reset` را با جزئیات بیشتر توضیح می‌دهد.
