---
title: "Debian"
description: "Debian به‌طور کامل پشتیبانی می‌شود: check_mirrors.sh آرشیو اصلی و -updates را با همه کامپوننت‌ها به یک میرور Mirava منتقل می‌کند، و mirava CLI میرورها را…"
---

Debian به‌طور کامل پشتیبانی می‌شود: `check_mirrors.sh` آرشیو اصلی و `-updates` را با همه کامپوننت‌ها به یک میرور Mirava منتقل می‌کند، و mirava CLI میرورها را می‌آزماید و می‌تواند یک تغییر سریع و محدود انجام دهد.

## ۱. مقدمه

Debian نرم‌افزار را با APT نصب می‌کند. Debian 13 (trixie) به بعد نشانی میرورها را در `/etc/apt/sources.list.d/debian.sources` (قالب deb822) نگه می‌دارد؛ Debian 12 (bookworm) و قدیمی‌تر از `/etc/apt/sources.list` استفاده می‌کنند. وقتی APT به میروری داخل ایران اشاره کند، `apt update` حتی هنگام قطعی ارتباط بین‌الملل کار می‌کند.

از دو ابزار رسمی استفاده خواهید کرد:

- **mirava CLI** برای آزمودن سلامت، سرعت و بسته‌های یک میرور، و برای تغییر npm، pip، Go، Cargo، Composer و Docker.
- **check\_mirrors.sh** برای محک‌زدن همه میرورهای Debian در فهرست Mirava و اعمال سریع‌ترین آن‌ها با `main contrib non-free` (به‌علاوه `non-free-firmware` در Debian 12 به بعد).

اسکریپت به‌روزرسانی‌های امنیتی را روی `security.debian.org`، میزبان رسمی، نگه می‌دارد. دستور `mirava set debian` در CLI فقط مجموعه release و `main` را می‌نویسد، بدون `-updates` و بدون خط امنیتی، پس از آن فقط برای یک تغییر اضطراری کوتاه استفاده کنید.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x86\_64 (amd64) | ARM64 (arm64) |
| --- | --- | --- |
| باینری mirava CLI | بله | بله |
| `mirava debian status`، `package`، `speed` | بله | بله؛ به `package` گزینه `-a arm64` بدهید |
| `mirava set debian` | بله، محدود به `main` | بله، محدود به `main` (Debian برای همه معماری‌ها یک آرشیو دارد) |
| اعمال با `check_mirrors.sh` | بله | بله |

اسکریپت روی هر Debian که در `/etc/os-release` مقدار `ID=debian` و یک `VERSION_CODENAME` داشته باشد کار می‌کند؛ ابتدا تأیید می‌کند که میرور نام رمز شما و `-updates` را برای معماری شما دارد. بررسی `status` در CLI مجموعه‌های `stable`، `trixie` و `bookworm` را می‌آزماید. `mirava set debian` در Debian 13 به بعد deb822 و در 12 و قدیمی‌تر قالب قدیمی را می‌نویسد.

## ۳. نصب Mirava CLI

Debian در نصب با رمز root، `sudo` را نصب نمی‌کند. اگر `sudo` ندارید، با `su -` کاربر root شوید و دستورها را بدون `sudo` اجرا کنید، یا یک بار آن را با `su -c 'apt install -y sudo && usermod -aG sudo YOURUSER'` نصب کنید و دوباره وارد شوید.

برای x86\_64:

```bash
sudo apt install -y curl ca-certificates
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

برای ARM64 در خطوط سوم و ششم `amd64` را با `arm64` جایگزین کنید. مرحله checksum باید `mirava-linux-amd64.tar.gz: OK` را چاپ کند.

اگر GitHub مسدود است ولی یک میرور npm کار می‌کند: `sudo apt install -y nodejs npm && sudo npm install -g mirava-cli --registry https://YOUR-NPM-MIRROR/`.

نصب اسکریپت:

```bash
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
cd ~/Mirava
chmod +x check_mirrors.sh
```

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار در Debian 13:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              debian
Version:            13
Codename:           trixie
Package manager:    apt-get
Repository family:  Debian
Auto-apply backend: yes
```

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Debian$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

فهرست در نسخه 3.4.1 بیست‌ویک مورد Debian دارد، مثلاً `Shatel -> https://mirror.shatel.ir` و `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir`. بیشتر میرورها Debian را در `<host>/debian/` ارائه می‌دهند. hostی را که می‌خواهید امتحان کنید ذخیره کنید:

```bash
MIRROR=https://repo.iut.ac.ir
```

## ۶. آزمودن دسترس‌پذیری میرور

```bash
mirava debian status "$MIRROR/debian/"
```

خروجی مورد انتظار:

```
Status: ✅ OK
URL: https://repo.iut.ac.ir/debian/
Test Path: https://repo.iut.ac.ir/debian/dists/stable/InRelease
Status Code: 200
```

شکست پیام `Error: request to https://.../debian/ failed: invalid mirror` را چاپ می‌کند و با کد ۱ خارج می‌شود. برای مقایسه دید چهار resolver از این host، `--dns` را اضافه کنید.

## ۷. آزمودن سرعت دانلود

```bash
mirava debian speed "$MIRROR/debian/" -t 15
```

خروجی مورد انتظار:

```
Speed: 9.87 MB/s
URL: https://repo.iut.ac.ir/debian/
Package: 
Timeout: 15 seconds
Download Size: 148.04 MB
```

CLI فایل `ls-lR.gz` میرور را تا `-t` ثانیه دانلود می‌کند. برای رتبه‌بندی همه میرورهای Debian بدون هیچ تغییری:

```bash
~/Mirava/check_mirrors.sh --fastest Debian
```

اسکریپت جدول `RANK  MIRROR  SPEED  TTFB  HTTP  PACKAGE ROOT` را (با سرعت بر حسب Mbps) چاپ می‌کند و سپس می‌پرسد `Apply '<name>' using the detected apt-get backend? [y/N]`؛ برای فقط اندازه‌گیری `N` را بزنید.

## ۸. بررسی وجود بسته

```bash
mirava debian package "$MIRROR/debian/" curl -r trixie -c main -a amd64
```

خروجی مورد انتظار:

```
Status: ✅ EXISTS
URL: https://repo.iut.ac.ir/debian/
Package: curl
Version: 8.14.1-2
```

نام رمز خود را با `-r` بدهید (`bookworm` در Debian 12) و روی ARM از `-a arm64` استفاده کنید. اگر گزینه‌ها را ندهید، CLI جدیدترین مجموعه‌ای را که پیدا کند انتخاب می‌کند که شاید مال شما نباشد.

## ۹. پیکربندی APT برای استفاده از میرور

ابتدا پشتیبان بگیرید:

```bash
sudo mkdir -p /root/apt-backup
sudo cp -a /etc/apt/sources.list /etc/apt/sources.list.d /root/apt-backup/ 2>/dev/null; ls /root/apt-backup
```

### روش الف (پیشنهادی): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

پس از محک‌زنی، در پاسخ به پرسش `y` را بزنید. اسکریپت `<codename>` و `<codename>-updates` را بررسی می‌کند، این محتوا را در `debian.sources` (یا معادل قدیمی آن را در `sources.list`) می‌نویسد، آن را با یک `apt-get update` جداگانه اعتبارسنجی می‌کند و در صورت شکست برمی‌گرداند:

```
Types: deb
URIs: https://repo.iut.ac.ir/debian
Suites: trixie trixie-updates
Components: main contrib non-free non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg

Types: deb
URIs: https://security.debian.org/debian-security
Suites: trixie-security
Components: main contrib non-free non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg
```

موفقیت پیام `✅ Debian APT mirror applied. Backup: /var/backups/mirava/apt-YYYYMMDD-HHMMSS` را چاپ می‌کند. اجرای بدون اپراتور: `~/Mirava/check_mirrors.sh --apply-system-repo --yes`.

چون خط امنیتی روی `security.debian.org` می‌ماند، اگر آن میزبان در دسترس نباشد اعتبارسنجی شکست می‌خورد؛ بخش رفع اشکال را ببینید.

### روش ب (یک میرور مشخص، دستی)

در Debian 13 به بعد:

```bash
sudo sed -i -E "s#https?://deb\.debian\.org/debian/?#$MIRROR/debian/#g" /etc/apt/sources.list.d/debian.sources
sudo apt update
```

در Debian 12 و قدیمی‌تر، همان `sed` را روی `/etc/apt/sources.list` اجرا کنید. اگر میرور شما `debian-security` را هم دارد و میزبان امنیتی رسمی در دسترس نیست، عبارت `s#https?://(deb|security)\.debian\.org/debian-security/?#$MIRROR/debian-security/#g` را هم به دستور اضافه کنید.

### روش ج (فقط اضطراری): mirava set debian

این دستور فقط host را می‌گیرد و `/debian` را اضافه می‌کند، ولی بررسی‌اش host خالی را می‌آزماید، پس ابتدا تأیید کنید و سپس از `--force` استفاده کنید:

```bash
mirava debian status "$MIRROR/debian/"
sudo mirava set debian "$MIRROR" --force
```

خروجی مورد انتظار در Debian 13:

```
Disabled stock /etc/apt/sources.list.d/debian.sources (renamed to /etc/apt/sources.list.d/debian.sources.mirava-bak)
Wrote /etc/apt/sources.list.d/mirava.sources:
Types: deb
URIs: https://repo.iut.ac.ir/debian
Suites: trixie
Components: main
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg
✅ debian mirror set to https://repo.iut.ac.ir
```

در Debian 12 پیام‌های `Backed up original to /etc/apt/sources.list.mirava-bak` و `Wrote deb https://repo.iut.ac.ir/debian bookworm main` چاپ می‌شوند. تا زمانی که بازگردانی نکنید، به‌روزرسانی‌های امنیتی و `contrib`، `non-free` و `non-free-firmware` حذف شده‌اند.

## ۱۰. بررسی پیکربندی جدید

```bash
sudo apt update
apt-cache policy curl
```

خطوط `Hit:` باید نام میرور شما را داشته باشند، مثلاً `Hit:1 https://repo.iut.ac.ir/debian trixie InRelease`، و `apt-cache policy` باید نشانی میرور را زیر نسخه نامزد نشان دهد. `mirava get debian` فایل قدیمی و نام فایل‌های `sources.list.d/` را چاپ می‌کند.

## ۱۱. بازگرداندن پیکربندی اصلی

پس از روش الف:

```bash
ls /var/backups/mirava/
sudo cp -a /var/backups/mirava/apt-YYYYMMDD-HHMMSS/debian.sources /etc/apt/sources.list.d/debian.sources
sudo apt update
```

(در Debian 12 فایل پشتیبان `sources.list` است.)

پس از روش ج: `sudo mirava reset debian` که پیام‌های `Removed /etc/apt/sources.list.d/mirava.sources`، `Restored ... from backup` و `✅ apt sources restored for debian` را چاپ می‌کند و سپس `apt-get update` را اجرا می‌کند. در Debian 12، اجرای دوم `set` فایل `sources.list.mirava-bak` را بازنویسی می‌کند، پس از نسخه خودتان استفاده کنید.

از پشتیبان خودتان، برای هر روش:

```bash
sudo rm -f /etc/apt/sources.list.d/mirava.sources
sudo cp -a /root/apt-backup/sources.list /etc/apt/sources.list 2>/dev/null
sudo cp -a /root/apt-backup/sources.list.d/. /etc/apt/sources.list.d/
sudo find /etc/apt -name '*.mirava-bak' -delete
sudo apt update
```

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `bash: sudo: command not found` | Debian بدون sudo نصب شده | از `su -` استفاده کنید یا sudo را مطابق مرحله ۳ نصب کنید |
| `Selected Debian mirror failed isolated APT validation; nothing changed.` | معمولاً `security.debian.org` در دسترس نیست | روش ب را به‌کار ببرید و security را به `debian-security` میرور اشاره دهید |
| `Selected mirror lacks trixie-updates for architecture amd64; nothing changed.` | میرور ناقص | میرور دیگری انتخاب کنید |
| `Error: mirror check failed: ...; use --force` | بررسی CLI host خالی را آزموده | با `status` روی `$MIRROR/debian/` تأیید کنید و سپس `--force` را اضافه کنید |
| پس از `mirava set debian` روی Kali، `apt update` با خطای 404 شکست می‌خورد | mirava جلوی شما را نمی‌گیرد: Kali در `ID_LIKE` مقدار `debian` دارد، پس `set debian` (با `--force`) اجرا می‌شود و منابعی به سبک Debian می‌نویسد که با مخزن Kali نمی‌خواند | هرگز `set debian` را روی Kali اجرا نکنید؛ راهنمای Kali را ببینید |
| `E: The repository '... Release' does not have a Release file` | مسیر یا نام رمز اشتباه | `status` و نام رمز خود را در `/etc/os-release` بررسی کنید |
| `W: ... firmware` یا نبود درایورها پس از روش ج | `non-free-firmware` حذف شده | بازگردانی کنید و سپس روش الف یا ب را به‌کار ببرید |
| `Error: writing apt sources requires root; re-run with sudo` | دسترسی root ندارید | از `sudo` یا `su -` استفاده کنید |
| `speed test of ... produced no usable sample` | میرور `ls-lR.gz` ندارد | از `--fastest Debian` استفاده کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. Debian فقط `pip3` دارد (بسته `python3-pip`)؛ CLI ابتدا `pip` و سپس `pip3` را امتحان می‌کند.
