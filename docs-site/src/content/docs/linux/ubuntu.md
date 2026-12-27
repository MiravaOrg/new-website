---
title: "Ubuntu"
description: "Ubuntu به‌طور کامل پشتیبانی می‌شود: check_mirrors.sh همه بخش‌ها و کامپوننت‌های APT را به یک میرور Mirava منتقل می‌کند، و mirava CLI میرورها را می‌آزماید و…"
---

Ubuntu به‌طور کامل پشتیبانی می‌شود: `check_mirrors.sh` همه بخش‌ها و کامپوننت‌های APT را به یک میرور Mirava منتقل می‌کند، و mirava CLI میرورها را می‌آزماید و می‌تواند یک تغییر سریع و محدود انجام دهد.

## ۱. مقدمه

Ubuntu نرم‌افزار را با APT نصب می‌کند که نشانی میرورها را در Ubuntu 24.04 به بعد از `/etc/apt/sources.list.d/ubuntu.sources` و در 23.10 و قدیمی‌تر از `/etc/apt/sources.list` می‌خواند. وقتی APT به میروری داخل ایران اشاره کند، `apt update` و `apt install` حتی هنگام کندی یا قطعی ارتباط بین‌الملل کار می‌کنند.

از دو ابزار رسمی استفاده خواهید کرد:

- **mirava CLI** برای آزمودن سلامت، سرعت و فهرست بسته‌های یک میرور، و برای تغییر npm، pip، Go، Cargo، Composer و Docker.
- **check\_mirrors.sh** برای محک‌زدن همه میرورهای Ubuntu در فهرست Mirava و اعمال سریع‌ترین آن‌ها با همه بخش‌ها (`noble`، `noble-updates`، `noble-backports`، `noble-security`) و همه کامپوننت‌ها (`main restricted universe multiverse`).

دستور `mirava set ubuntu` در خود CLI فقط بخش release و کامپوننت `main` را می‌نویسد و به این ترتیب به‌روزرسانی‌های امنیتی و بسته‌های `universe` را که بیشتر کاربران لازم دارند حذف می‌کند. از آن فقط برای یک تغییر اضطراری کوتاه استفاده کنید؛ برای استفاده روزانه اسکریپت یا روش دستی را به‌کار ببرید.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x86\_64 (amd64) | ARM64 (aarch64) |
| --- | --- | --- |
| باینری mirava CLI | بله، `mirava-linux-amd64.tar.gz` | بله، `mirava-linux-arm64.tar.gz` |
| `mirava ubuntu status`، `package`، `speed` | بله | بله؛ به `package` گزینه `-a arm64` بدهید |
| `mirava set ubuntu` | بله، محدود به `main` | خیر: `<host>/ubuntu` را می‌نویسد ولی بسته‌های ARM64 در `ubuntu-ports` هستند |
| اعمال با `check_mirrors.sh` | بله | بله؛ مسیرهای `ubuntu-ports` را هم امتحان می‌کند |

هر نسخه Ubuntu که در `/etc/os-release` مقدار `ID=ubuntu` و یک `VERSION_CODENAME` داشته باشد با اسکریپت کار می‌کند؛ اسکریپت پیش از هر تغییر بررسی می‌کند که میرور نام رمز شما، `-updates` و `-security` را برای معماری شما داشته باشد. بررسی `status` در CLI مجموعه‌های `noble` و `jammy` را می‌آزماید، پس حتی اگر نسخه دیگری داشته باشید تأیید می‌کند که میرور یک آرشیو Ubuntu است. `mirava set ubuntu` در 24.04 به بعد قالب deb822 و در نسخه‌های قدیمی‌تر قالب یک‌خطی قدیمی را می‌نویسد.

## ۳. نصب Mirava CLI

به `curl` و `tar` نیاز دارید که Ubuntu به‌طور پیش‌فرض دارد. فایل مناسب سیستم خود را دانلود، بررسی و در `/usr/local/bin` نصب کنید.

برای x86\_64:

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

برای ARM64 در دستورهای اول و چهارم `amd64` را با `arm64` جایگزین کنید.

خط checksum باید `mirava-linux-amd64.tar.gz: OK` را چاپ کند. اگر `FAILED` چاپ کرد، فایل‌ها را پاک کنید و دوباره دانلود کنید.

اگر GitHub در دسترس نیست ولی یک میرور npm کار می‌کند، همان باینری را از طریق npm نصب کنید (Node.js 18 یا جدیدتر):

```bash
sudo apt install -y nodejs npm
sudo npm install -g mirava-cli --registry https://YOUR-NPM-MIRROR/
```

حالا اسکریپت را نصب کنید که به `git`، `curl` و `python3` نیاز دارد:

```bash
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
cd ~/Mirava
chmod +x check_mirrors.sh
```

## ۴. بررسی نصب

```bash
mirava
```

خروجی مورد انتظار:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

سپس بررسی کنید که اسکریپت سیستم شما را می‌شناسد:

```bash
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار در Ubuntu 24.04:

```
OS ID:              ubuntu
Version:            24.04
Codename:           noble
Package manager:    apt-get
Repository family:  Ubuntu
Auto-apply backend: yes
```

`Auto-apply backend: yes` یعنی اسکریپت می‌تواند منابع APT شما را تغییر دهد. دستور `~/Mirava/check_mirrors.sh --doctor` یک بررسی سلامت مفصل‌تر چاپ می‌کند، از جمله اینکه از `sudo` استفاده خواهد کرد یا نه.

## ۵. پیدا کردن میرورهای موجود

همه میرورهای Ubuntu در داده‌های Mirava را فهرست کنید:

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Ubuntu$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

ابتدای خروجی مورد انتظار چنین است (۶۰ مورد در نسخه 3.4.1):

```
Shatel -> https://mirror.shatel.ir
Hamravesh -> https://hamravesh.com/blog/container-registry-mirroring-and-caching/
IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir
```

برخی موارد صفحه توضیحات هستند، نه مخزن. بیشتر میرورهای واقعی Ubuntu را در `<host>/ubuntu/` ارائه می‌دهند. میروری را که می‌خواهید امتحان کنید در یک متغیر ذخیره کنید تا دستورهای بعدی را بتوانید همان‌طور که هست کپی کنید:

```bash
MIRROR=https://mirror.iranserver.com
```

نشانی را با هر host دیگری از فهرست جایگزین کنید. همه دستورهای پایین از `$MIRROR` استفاده می‌کنند.

## ۶. آزمودن دسترس‌پذیری میرور

```bash
mirava ubuntu status "$MIRROR/ubuntu/"
```

خروجی مورد انتظار برای یک میرور سالم:

```
Status: ✅ OK
URL: https://mirror.iranserver.com/ubuntu/
Test Path: https://mirror.iranserver.com/ubuntu/dists/noble/InRelease
Status Code: 200
```

CLI میرور را فقط وقتی می‌پذیرد که `dists/noble/InRelease` (یا `jammy`) به‌عنوان فراداده واقعی APT تجزیه شود، پس صفحه HTML که به هر نشانی پاسخ 200 بدهد رد می‌شود. شکست چنین است و با کد ۱ خارج می‌شود:

```
Error: request to https://mirror.example.ir/ubuntu/ failed: invalid mirror
```

اگر نشانی درست است ولی به فیلترینگ DNS شک دارید، `--dns` را اضافه کنید: CLI نام را از طریق resolver سیستم، Cloudflare، Google و Quad9 حل می‌کند و اگر با هم نخوانند هشدار می‌دهد.

## ۷. آزمودن سرعت دانلود

برای یک میرور:

```bash
mirava ubuntu speed "$MIRROR/ubuntu/" -t 15
```

خروجی مورد انتظار:

```
Speed: 11.42 MB/s
URL: https://mirror.iranserver.com/ubuntu/
Package: 
Timeout: 15 seconds
Download Size: 171.30 MB
```

این آزمون فایل `ls-lR.gz` میرور را تا `-t` ثانیه (پیش‌فرض ۱۰) دانلود می‌کند. اگر میروری این فایل را نداشته باشد پیام `speed test of ... produced no usable sample` را می‌بینید؛ به جای آن از محک‌زنی اسکریپت (پایین) استفاده کنید.

برای رتبه‌بندی همه میرورهای Ubuntu به‌یکباره، بدون هیچ تغییری، اجرا کنید:

```bash
~/Mirava/check_mirrors.sh --fastest Ubuntu
```

اسکریپت هر گزینه را برای نام رمز و معماری شما اعتبارسنجی می‌کند، از هر میرور معتبر دو بار ۱ مگابایت دانلود می‌کند و جدولی رتبه‌بندی‌شده چاپ می‌کند:

```
RANK  MIRROR                                SPEED       TTFB   HTTP  PACKAGE ROOT
1     IranServer                      92.31 Mbps      41ms    206  https://mirror.iranserver.com/ubuntu
2     Shatel                          77.05 Mbps      55ms    206  https://mirror.shatel.ir/ubuntu
✅ Fastest measured 'Ubuntu' mirror: IranServer -> https://mirror.iranserver.com/ubuntu
Apply 'IranServer' using the detected apt-get backend? [y/N]:
```

اگر فقط می‌خواستید اندازه بگیرید، `N` را بزنید. سرعت‌های اسکریپت بر حسب مگابیت بر ثانیه و سرعت‌های CLI بر حسب مگابایت بر ثانیه است.

## ۸. بررسی وجود بسته

```bash
mirava ubuntu package "$MIRROR/ubuntu/" curl
```

خروجی مورد انتظار:

```
Status: ✅ EXISTS
URL: https://mirror.iranserver.com/ubuntu/
Package: curl
Version: 8.5.0-2ubuntu10.6
```

بدون گزینه، CLI جدیدترین مجموعه را در فراداده میرور پیدا می‌کند، ابتدا در `main` جست‌وجو می‌کند و معماری را `amd64` فرض می‌کند. وقتی نسخه دقیق خود را لازم دارید آن‌ها را مشخص کنید:

```bash
mirava ubuntu package "$MIRROR/ubuntu/" htop -r noble -c universe -a amd64
```

روی ARM از `-a arm64` استفاده کنید. `Status: ❌ NOT FOUND` یعنی بسته در آن مجموعه و کامپوننت وجود ندارد، نه اینکه دستور شکست خورده است.

## ۹. پیکربندی APT برای استفاده از میرور

ابتدا از منابع فعلی پشتیبان بگیرید. این نسخه مال شماست و چیزی آن را بازنویسی نمی‌کند:

```bash
sudo mkdir -p /root/apt-backup
sudo cp -a /etc/apt/sources.list /etc/apt/sources.list.d /root/apt-backup/
```

سپس یکی از روش‌ها را انتخاب کنید.

### روش الف (پیشنهادی): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

اسکریپت همه میرورهای Ubuntu را محک می‌زند، جدول مرحله ۷ را نشان می‌دهد و می‌پرسد `Apply '<name>' using the detected apt-get backend? [y/N]`. حرف `y` را بزنید. سپس:

1. بررسی می‌کند که میرور نام رمز شما، `-updates` و `-security` را برای معماری شما دارد، و `-backports` را اگر موجود باشد.
2. یک منبع جدید با هر چهار کامپوننت می‌نویسد و یک `apt-get update` جداگانه روی آن اجرا می‌کند.
3. فایل `/etc/apt/sources.list.d/ubuntu.sources` (در 24.04 به بعد) یا `/etc/apt/sources.list` (نسخه‌های قدیمی‌تر) را جایگزین می‌کند و خطوط مخازن شخص ثالث را در فایل قدیمی نگه می‌دارد.
4. فایل قبلی را در `/var/backups/mirava/apt-YYYYMMDD-HHMMSS/` ذخیره می‌کند و اگر اعتبارسنجی شکست بخورد خودکار آن را برمی‌گرداند.

موفقیت با `✅ Ubuntu APT mirror applied. Backup: /var/backups/mirava/apt-...` تمام می‌شود. برای سرورهای بدون اپراتور، `~/Mirava/check_mirrors.sh --apply-system-repo --yes` همین کار را بدون پرسش انجام می‌دهد.

### روش ب (یک میرور مشخص، دستی)

وقتی میروری را که خودتان انتخاب کرده‌اید به جای سریع‌ترین میرور می‌خواهید، از این روش استفاده کنید. در Ubuntu 24.04 به بعد:

```bash
sudo sed -i -E "s#https?://([a-z]+\.)?(archive|security)\.ubuntu\.com/ubuntu/?#$MIRROR/ubuntu/#g" /etc/apt/sources.list.d/ubuntu.sources
sudo apt update
```

در Ubuntu 23.10 و قدیمی‌تر، همان `sed` را روی `/etc/apt/sources.list` اجرا کنید. در ARM64 نشانی پیش‌فرض `ports.ubuntu.com/ubuntu-ports` است؛ راهنمای «لینوکس روی ARM» را ببینید.

### روش ج (فقط اضطراری): mirava set ubuntu

`mirava set ubuntu` host را بدون `/ubuntu` می‌گیرد و خودش آن را اضافه می‌کند، ولی بررسی داخلی‌اش host را بدون این پسوند می‌آزماید و برای همین روی بیشتر میرورها شکست می‌خورد. ابتدا مسیر واقعی را بررسی کنید و سپس بررسی معیوب را با `--force` رد کنید:

```bash
mirava ubuntu status "$MIRROR/ubuntu/"
sudo mirava set ubuntu "$MIRROR" --force
```

خروجی مورد انتظار در Ubuntu 24.04:

```
Disabled stock /etc/apt/sources.list.d/ubuntu.sources (renamed to /etc/apt/sources.list.d/ubuntu.sources.mirava-bak)
Disabled stock /etc/apt/sources.list (renamed to .mirava-bak)
Wrote /etc/apt/sources.list.d/mirava.sources:
Types: deb
URIs: https://mirror.iranserver.com/ubuntu
Suites: noble
Components: main
Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg
✅ ubuntu mirror set to https://mirror.iranserver.com
```

در 23.10 و قدیمی‌تر پیام‌های `Backed up original to /etc/apt/sources.list.mirava-bak` و `Wrote deb https://.../ubuntu <codename> main` چاپ می‌شوند. در هر دو حالت فقط `main` از بخش release پیکربندی می‌شود: بدون اصلاحات امنیتی و بدون `universe`. وقتی قطعی تمام شد با مرحله ۱۱ برگردید.

## ۱۰. بررسی پیکربندی جدید

```bash
sudo apt update
```

همه خطوط `Hit:` یا `Get:` باید نام میرور شما را داشته باشند:

```
Hit:1 https://mirror.iranserver.com/ubuntu noble InRelease
Hit:2 https://mirror.iranserver.com/ubuntu noble-updates InRelease
Hit:3 https://mirror.iranserver.com/ubuntu noble-backports InRelease
Hit:4 https://mirror.iranserver.com/ubuntu noble-security InRelease
```

بررسی کنید یک بسته از کجا نصب می‌شود و CLI چه می‌بیند:

```bash
apt-cache policy curl
mirava get ubuntu
```

`mirava get ubuntu` فایل قدیمی `sources.list` (یا `(not present)`) و نام فایل‌های `sources.list.d/` را چاپ می‌کند؛ محتوای آن‌ها را نشان نمی‌دهد، پس برای آن از `cat /etc/apt/sources.list.d/*.sources` استفاده کنید.

## ۱۱. بازگرداندن پیکربندی اصلی

روشی را که استفاده کرده‌اید برگردانید.

پس از روش الف، پوشه پشتیبان را پیدا کنید و فایل را برگردانید:

```bash
ls /var/backups/mirava/
sudo cp -a /var/backups/mirava/apt-YYYYMMDD-HHMMSS/ubuntu.sources /etc/apt/sources.list.d/ubuntu.sources
sudo apt update
```

در 23.10 و قدیمی‌تر فایل پشتیبان `sources.list` است؛ آن را به `/etc/apt/sources.list` کپی کنید.

پس از روش ج:

```bash
sudo mirava reset ubuntu
```

خروجی مورد انتظار:

```
Removed /etc/apt/sources.list.d/mirava.sources
Restored /etc/apt/sources.list.d/ubuntu.sources from backup
Restored /etc/apt/sources.list from backup
✅ apt sources restored for ubuntu
```

در 23.10 و قدیمی‌تر، اجرای دوباره `mirava set ubuntu` فایل `sources.list.mirava-bak` را با خط میرور بازنویسی می‌کند و `reset` همان میرور را «بازمی‌گرداند». در این حالت، یا پس از روش ب، از پشتیبان خودتان استفاده کنید:

```bash
sudo rm -f /etc/apt/sources.list.d/mirava.sources
sudo cp -a /root/apt-backup/sources.list /etc/apt/sources.list
sudo cp -a /root/apt-backup/sources.list.d/. /etc/apt/sources.list.d/
sudo find /etc/apt -name '*.mirava-bak' -delete
sudo apt update
```

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `sudo: mirava: command not found` | `mirava` در مسیر sudo نیست | `sudo "$(command -v mirava)" set ubuntu ...`، یا نصب در `/usr/bin` |
| `Error: writing apt sources requires root; re-run with sudo` | `set` یا `reset` بدون sudo اجرا شده | `sudo` را اول دستور بگذارید |
| `Error: mirror check failed: ...; mirror was NOT set, use --force to set it anyway` | بررسی داخلی host را بدون `/ubuntu` آزموده است | با `mirava ubuntu status "$MIRROR/ubuntu/"` تأیید کنید و سپس `--force` را اضافه کنید |
| `Error: this system is "linuxmint", not ubuntu: refusing to rewrite apt sources for ubuntu` | روی یک توزیع مشتق هستید | راهنمای توزیع خودتان را دنبال کنید |
| `E: The repository '... Release' does not have a Release file` | مسیر اشتباه، یا میرور آن مجموعه را ندارد | `status` را اجرا کنید؛ برای ARM64 از `ubuntu-ports` استفاده کنید |
| `Package 'xyz' has no installation candidate` پس از روش ج | فقط `main` پیکربندی شده | از روش الف یا ب استفاده کنید |
| خطاهای `NO_PUBKEY` یا `Signed-By` | keyring موجود نیست | `sudo apt install --reinstall ubuntu-keyring` |
| `speed test of ... produced no usable sample` | میرور `ls-lR.gz` ندارد یا ارتباط خیلی کند است | از `check_mirrors.sh --fastest Ubuntu` استفاده کنید |
| `Selected mirror lacks noble-security for architecture amd64; nothing changed.` | سریع‌ترین میرور ناقص است | چیزی تغییر نکرد؛ دوباره اجرا کنید یا روش ب را با یک میرور کامل به‌کار ببرید |
| `--apply-system-repo requires --yes ...` | اجرای غیرتعاملی | `--yes` را اضافه کنید |
| `Error: request to ... failed: ... i/o timeout` | شبکه، DNS یا پروکسی | با `--dns` دوباره امتحان کنید؛ CLI متغیرهای `HTTPS_PROXY` و `HTTP_PROXY` را رعایت می‌کند |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. Ubuntu 23.04 به بعد `pip install` سراسری را مسدود می‌کند؛ `pip config` همچنان کار می‌کند و index داخل محیط‌های مجازی اعمال می‌شود.
