---
title: "Linux Mint"
description: "Linux Mint می‌تواند از Mirava برای آزمودن و رتبه‌بندی میرورها استفاده کند، ولی هیچ ابزار Mirava مخازن Mint را برای شما تغییر نمی‌دهد."
---

Linux Mint می‌تواند از Mirava برای آزمودن و رتبه‌بندی میرورها استفاده کند، ولی هیچ ابزار Mirava مخازن Mint را برای شما تغییر نمی‌دهد: هر دو ابزار روی Mint یا اجرا نمی‌شوند یا رفتار نادرست دارند، پس تغییر به‌صورت ویرایش دستی انجام می‌شود که پایین آمده است.

## ۱. مقدمه

Mint بر پایه Ubuntu (یا برای LMDE بر پایه Debian) ساخته شده و نرم‌افزار را با APT نصب می‌کند. مخازن آن در `/etc/apt/sources.list.d/official-package-repositories.list` قرار دارند که دو نوع خط دارد:

- **خطوط Mint**، مثلاً `deb http://packages.linuxmint.com wilma main upstream import backport`، با نام رمز خود Mint.
- **خطوط پایه**، مثلاً `deb http://archive.ubuntu.com/ubuntu noble main restricted universe multiverse`، با نام رمز Ubuntu.

Mirava می‌تواند هر دو نوع را بیازماید و محک بزند. چرا تغییر خودکار روی Mint امن نیست:

- `mirava set ubuntu` از بررسی توزیع عبور می‌کند (Mint در `ID_LIKE` مقدار `ubuntu` دارد) ولی نام رمز Mint (`wilma`) را برای یک میرور Ubuntu می‌نویسد. سپس `apt-get update` با خطای نبود فایل Release شکست می‌خورد و فایل تا زمانی که reset نکنید باقی می‌ماند. **آن را روی Mint اجرا نکنید.**
- `check_mirrors.sh` Mint را مشتق Ubuntu تشخیص می‌دهد، میرورهای Ubuntu را با `UBUNTU_CODENAME` محک می‌زند و سپس از اعمال خودداری می‌کند: `Detected 'linuxmint' is a derivative/unsupported auto-apply target`.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | Mint 21.x و 22.x (پایه Ubuntu)، x86\_64 | LMDE 6 به بعد (پایه Debian) |
| --- | --- | --- |
| باینری mirava CLI | بله (amd64) | بله (amd64) |
| آزمودن آرشیو پایه | بله، `mirava ubuntu ...` | بله، `mirava debian ...` |
| آزمودن مخزن خود Mint | `status` شکست می‌خورد (نام مجموعه‌های Ubuntu و Debian را بررسی می‌کند)؛ `package` با `-r <mint codename>` تأیید نشده | همین‌طور |
| محک‌زنی با `check_mirrors.sh` | بله: پایه Ubuntu و موارد `Mint` فهرست | بله: پایه Debian |
| تغییر خودکار | خیر | خیر |

Mint فقط برای x86\_64 منتشر می‌شود. نام‌های رمز خود را با `grep CODENAME /etc/os-release` پیدا کنید؛ در Mint 22 این دستور `VERSION_CODENAME=wilma` (یا نام نسخه جزئی شما) و `UBUNTU_CODENAME=noble` را چاپ می‌کند.

## ۳. نصب Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

خط checksum باید `mirava-linux-amd64.tar.gz: OK` را چاپ کند. سپس اسکریپت محک‌زنی را نصب کنید:

```bash
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار در Mint 22:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              linuxmint
Version:            22
Codename:           noble
Package manager:    apt-get
Repository family:  Ubuntu
Auto-apply backend: no
```

`Auto-apply backend: no` تأیید می‌کند که اسکریپت محک می‌زند ولی چیزی را تغییر نمی‌دهد. مقدار `noble` را نشان می‌دهد چون برای مشتق‌های Ubuntu از نام رمز Ubuntu استفاده می‌کند.

## ۵. پیدا کردن میرورهای موجود

میرورهای پایه Ubuntu (۶۰ مورد) و میرورهای Mint (دو مورد، با برچسب‌های `Mint` و `LinuxMint`):

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Ubuntu$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (Mint|LinuxMint)$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

دستور دوم خطوطی مانند `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` و `FreeDif -> https://mirror.freedif.org/` چاپ می‌کند. میرورهای Mint معمولاً مخزن Mint را در `<host>/linuxmint/` یا `<host>/linuxmint-packages/` ارائه می‌دهند؛ برای اطمینان host را در مرورگر باز کنید. انتخاب‌های خود را ذخیره کنید:

```bash
MIRROR=https://repo.iut.ac.ir
```

## ۶. آزمودن دسترس‌پذیری میرور

آزمودن پایه Ubuntu:

```bash
mirava ubuntu status "$MIRROR/ubuntu/"
```

خروجی مورد انتظار:

```
Status: ✅ OK
URL: https://repo.iut.ac.ir/ubuntu/
Test Path: https://repo.iut.ac.ir/ubuntu/dists/noble/InRelease
Status Code: 200
```

CLI برای مخزن Mint بررسی متناظری ندارد، پس آن را با curl بیازمایید (دستی، نه یک دستور Mirava). به جای `wilma` نام رمز Mint خود را بگذارید:

```bash
curl -fsSI "$MIRROR/linuxmint/dists/wilma/Release" | head -1
```

`HTTP/1.1 200 OK` یا `HTTP/2 200` یعنی مخزن Mint وجود دارد.

## ۷. آزمودن سرعت دانلود

```bash
mirava ubuntu speed "$MIRROR/ubuntu/" -t 15
~/Mirava/check_mirrors.sh --fastest Ubuntu
~/Mirava/check_mirrors.sh --fastest Mint
```

CLI مقادیر `Speed: <n> MB/s` و `Download Size: <n> MB` را چاپ می‌کند. هر اجرای اسکریپت یک جدول رتبه‌بندی‌شده (Mbps) چاپ می‌کند. برای `Ubuntu` می‌پرسد `Apply ...? [y/N]` و اگر `y` بزنید با خطای مشتق، بی‌خطر شکست می‌خورد؛ پس `N` را بزنید.

## ۸. بررسی وجود بسته

```bash
mirava ubuntu package "$MIRROR/ubuntu/" curl -r noble -c main
```

خروجی مورد انتظار:

```
Status: ✅ EXISTS
URL: https://repo.iut.ac.ir/ubuntu/
Package: curl
Version: 8.5.0-2ubuntu10.6
```

همیشه `-r` را با نام رمز Ubuntu بدهید (`noble` در Mint 22، `jammy` در Mint 21). بسته‌های مخصوص Mint مانند `mintupdate` در مخزن Mint هستند؛ جست‌وجوی CLI روی مخزن Mint تأیید نشده، پس آن‌ها را پس از تغییر با `apt-cache policy mintupdate` بررسی کنید.

## ۹. پیکربندی APT برای استفاده از میرور (دستی)

هیچ دستور Mirava این مرحله را روی Mint انجام نمی‌دهد. ابتدا پشتیبان بگیرید:

```bash
sudo cp -a /etc/apt/sources.list.d/official-package-repositories.list /root/official-package-repositories.list.bak
```

خطوط پایه Ubuntu را تغییر دهید (این کار `noble`، `-updates`، `-backports` و `-security` را پوشش می‌دهد):

```bash
sudo sed -i -E "s#https?://([a-z]+\.)?(archive|security)\.ubuntu\.com/ubuntu/?#$MIRROR/ubuntu/#g" /etc/apt/sources.list.d/official-package-repositories.list
```

اگر در مرحله ۶ مخزن Mint را تأیید کردید، خط Mint را هم تغییر دهید:

```bash
sudo sed -i -E "s#https?://packages\.linuxmint\.com/?#$MIRROR/linuxmint/#g" /etc/apt/sources.list.d/official-package-repositories.list
```

همین کار را می‌توانید در برنامه **Software Sources** (دکمه‌های Main و Base mirror) انجام دهید، اگر میرور شما را پیشنهاد دهد. این برنامه با هر تغییر تنظیمات، این فایل را از نو می‌نویسد و ویرایش‌های دستی را جایگزین می‌کند.

## ۱۰. بررسی پیکربندی جدید

```bash
sudo apt update
cat /etc/apt/sources.list.d/official-package-repositories.list
```

خطوط `Hit:` باید میرور شما را برای `noble`، `noble-updates`، `noble-backports` و `noble-security` نشان دهند، و اگر خط Mint را تغییر دادید برای `wilma` هم.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo cp -a /root/official-package-repositories.list.bak /etc/apt/sources.list.d/official-package-repositories.list
sudo apt update
```

اگر کسی قبلاً `mirava set ubuntu` را روی این سیستم اجرا کرده، ابتدا آن را برگردانید: `sudo mirava reset ubuntu` فایل `/etc/apt/sources.list.d/mirava.sources` را حذف و `/etc/apt/sources.list` را از `sources.list.mirava-bak` بازمی‌گرداند.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `E: The repository '.../ubuntu wilma Release' does not have a Release file` | `mirava set ubuntu` روی Mint اجرا شده | `sudo mirava reset ubuntu` و سپس مرحله ۹ |
| `Detected 'linuxmint' is a derivative/unsupported auto-apply target` | در اسکریپت `y` زده‌اید | طبیعی است؛ چیزی تغییر نکرد |
| `E: The repository '.../linuxmint wilma Release' does not have a Release file` | میرور در آن مسیر مخزن Mint ندارد | خط Mint را از پشتیبان برگردانید |
| Software Sources ویرایش شما را برگرداند | برنامه فایل را از نو می‌سازد | دستورهای `sed` را دوباره اجرا کنید یا میرور را در برنامه انتخاب کنید |
| `Error: request to ... failed: invalid mirror` | مسیر اشتباه یا آرشیو Ubuntu نیست | `<host>/ubuntu/` را امتحان کنید |
| `speed test of ... produced no usable sample` | میرور `ls-lR.gz` ندارد | از `--fastest Ubuntu` استفاده کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید.
