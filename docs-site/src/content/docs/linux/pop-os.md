---
title: "Pop!_OS"
description: "Pop!_OS می‌تواند از Mirava برای آزمودن و رتبه‌بندی میرورهای Ubuntu استفاده کند، ولی هیچ ابزار Mirava مخازن Pop را تغییر نمی‌دهد."
---

Pop!\_OS می‌تواند از Mirava برای آزمودن و رتبه‌بندی میرورهای Ubuntu استفاده کند، ولی هیچ ابزار Mirava مخازن Pop را تغییر نمی‌دهد: تغییر با ویرایش دستی `system.sources` انجام می‌شود که پایین آمده است.

## ۱. مقدمه

Pop!\_OS بر پایه Ubuntu ساخته شده و نرم‌افزار را با APT نصب می‌کند. بسته‌های Ubuntu آن از نسخه System76 آرشیو Ubuntu می‌آیند که در `/etc/apt/sources.list.d/system.sources` (قالب deb822) پیکربندی شده است. بسته‌های مخصوص Pop از `pop-os-release.sources` و `pop-os-apps.sources` می‌آیند؛ هیچ میرور Mirava آن‌ها را ندارد، پس روی سرورهای System76 می‌مانند.

چرا تغییر خودکار اینجا کار نمی‌کند:

- `mirava set ubuntu` از بررسی توزیع عبور می‌کند (`ID_LIKE` شامل `ubuntu` است) و `/etc/apt/sources.list.d/mirava.sources` را می‌نویسد، ولی فقط فایلی به نام `ubuntu.sources` را غیرفعال می‌کند که Pop ندارد. `system.sources` فعال می‌ماند، پس APT از هر دو استفاده می‌کند و خط میرور فقط `main` دارد. آن را روی Pop!\_OS به‌کار نبرید.
- `check_mirrors.sh` میرورهای Ubuntu را برای نام رمز Pop محک می‌زند و سپس از اعمال خودداری می‌کند: `Detected 'pop' is a derivative/unsupported auto-apply target`.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | Pop!\_OS 22.04 و 24.04، x86\_64 | نسخه‌های ARM64 |
| --- | --- | --- |
| باینری mirava CLI | بله (amd64) | بله (arm64) |
| آزمودن پایه Ubuntu با `mirava ubuntu ...` | بله | بله، با `-a arm64`؛ بسته‌های ARM64 اوبونتو در `ubuntu-ports` هستند |
| محک‌زنی با `check_mirrors.sh` | بله | بله |
| تغییر خودکار | خیر | خیر |

فایل `/etc/os-release` در Pop از نام رمز Ubuntu (`jammy` یا `noble`) استفاده می‌کند، پس می‌توانید آن را مستقیم با `-r` به‌کار ببرید.

## ۳. نصب Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

روی ARM64 در خطوط دوم و پنجم از `mirava-linux-arm64.tar.gz` استفاده کنید. مرحله checksum باید `OK` را چاپ کند.

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار در Pop!\_OS 24.04:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              pop
Version:            24.04
Codename:           noble
Package manager:    apt-get
Repository family:  Ubuntu
Auto-apply backend: no
```

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Ubuntu$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
MIRROR=https://mirror.shatel.ir
```

دستور اول ۶۰ مورد Ubuntu را فهرست می‌کند؛ دومی hostی را که می‌خواهید امتحان کنید ذخیره می‌کند. بیشتر میرورها Ubuntu را در `<host>/ubuntu/` ارائه می‌دهند.

## ۶. آزمودن دسترس‌پذیری میرور

```bash
mirava ubuntu status "$MIRROR/ubuntu/"
```

خروجی مورد انتظار:

```
Status: ✅ OK
URL: https://mirror.shatel.ir/ubuntu/
Test Path: https://mirror.shatel.ir/ubuntu/dists/noble/InRelease
Status Code: 200
```

شکست پیام `Error: request to ... failed: invalid mirror` را چاپ می‌کند.

## ۷. آزمودن سرعت دانلود

```bash
mirava ubuntu speed "$MIRROR/ubuntu/" -t 15
~/Mirava/check_mirrors.sh --fastest Ubuntu
```

CLI مقدار `Speed: <n> MB/s` را چاپ می‌کند؛ اسکریپت جدولی رتبه‌بندی‌شده بر حسب Mbps چاپ می‌کند و سپس می‌پرسد `Apply ...? [y/N]`. پاسخ `N` بدهید؛ پاسخ `y` فقط خطای مشتق را نشان می‌دهد.

## ۸. بررسی وجود بسته

```bash
mirava ubuntu package "$MIRROR/ubuntu/" curl -r noble -c main
```

خروجی مورد انتظار:

```
Status: ✅ EXISTS
URL: https://mirror.shatel.ir/ubuntu/
Package: curl
Version: 8.5.0-2ubuntu10.6
```

در Pop!\_OS 22.04 از `-r jammy` استفاده کنید. بسته‌های خود Pop (مثلاً `pop-shop`) روی میرورهای Mirava نیستند.

## ۹. پیکربندی APT برای استفاده از میرور (دستی)

هیچ دستور Mirava این مرحله را روی Pop!\_OS انجام نمی‌دهد. پشتیبان بگیرید، نشانی فعلی را ببینید و سپس جایگزینش کنید:

```bash
sudo cp -a /etc/apt/sources.list.d/system.sources /root/system.sources.bak
grep URIs /etc/apt/sources.list.d/system.sources
```

`grep` معمولاً `URIs: http://apt.pop-os.org/ubuntu` را چاپ می‌کند. آن نشانی را با میرور خود جایگزین کنید:

```bash
sudo sed -i -E "s#^URIs: .*#URIs: $MIRROR/ubuntu/#" /etc/apt/sources.list.d/system.sources
```

این کار فقط `system.sources` را تغییر می‌دهد؛ مخازن release و apps پاپ فایل‌های خودشان را نگه می‌دارند.

## ۱۰. بررسی پیکربندی جدید

```bash
sudo apt update
```

خطوط `Hit:` برای `noble`، `noble-security`، `noble-updates` و `noble-backports` باید میرور شما را نشان دهند. خطوط `apt.pop-os.org/release` باقی می‌مانند که طبیعی است.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo cp -a /root/system.sources.bak /etc/apt/sources.list.d/system.sources
sudo apt update
```

اگر قبلاً `mirava set ubuntu` روی این سیستم اجرا شده، `sudo mirava reset ubuntu` را هم اجرا کنید تا `mirava.sources` حذف و `/etc/apt/sources.list` از پشتیبانش بازگردانده شود.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `W: Target Packages ... is configured multiple times` | `mirava set ubuntu` در کنار `system.sources` اجرا شده | `sudo mirava reset ubuntu` |
| `Detected 'pop' is a derivative/unsupported auto-apply target` | در اسکریپت `y` زده‌اید | طبیعی است؛ چیزی تغییر نکرد |
| `E: The repository ... does not have a Release file` | مسیر اشتباه پس از ویرایش | پشتیبان را برگردانید و با `status` دوباره بیازمایید |
| `Failed to fetch http://apt.pop-os.org/release/...` | سرورهای System76 در دسترس نیستند | هیچ میرور Mirava آن‌ها را پوشش نمی‌دهد؛ بعداً دوباره امتحان کنید |
| `sudo: mirava: command not found` | مسیر sudo | `sudo "$(command -v mirava)" ...` |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید.
