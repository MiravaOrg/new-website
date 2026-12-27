---
title: "لینوکس روی دستگاه‌های ARM"
description: "روی ARM شصت‌وچهار بیتی (aarch64)، mirava CLI همه جا اجرا می‌شود و check_mirrors.sh می‌تواند Debian، Raspberry Pi OS (۶۴ بیتی)، Ubuntu، Fedora، Rocky…"
---

روی ARM شصت‌وچهار بیتی (aarch64)، mirava CLI همه جا اجرا می‌شود و `check_mirrors.sh` می‌تواند Debian، Raspberry Pi OS (۶۴ بیتی)، Ubuntu، Fedora، Rocky، AlmaLinux، Alpine و openSUSE Leap را تغییر دهد؛ بردهای ARM سی‌ودو بیتی باینری CLI ندارند و Arch Linux ARM و Manjaro ARM پشتیبانی نمی‌شوند.

## ۱. مقدمه

بردهای ARM (Raspberry Pi، Orange Pi، Rock Pi، Jetson و سرورهای ابری ARM مانند AWS Graviton) همان توزیع‌های رایانه‌های شخصی را اجرا می‌کنند، ولی برخی توزیع‌ها بسته‌های ARM را در جای دیگری نگه می‌دارند:

| توزیع | محل بسته‌های ARM64 | پشتیبانی Mirava |
| --- | --- | --- |
| Debian، Raspberry Pi OS (۶۴ بیتی) | همان آرشیو x86\_64 | بله: اسکریپت و CLI |
| Ubuntu | آرشیوی جداگانه، `ubuntu-ports` (`ports.ubuntu.com`) | فقط اسکریپت: مسیرهای `ubuntu-ports` را امتحان می‌کند؛ `mirava set ubuntu` مسیر `/ubuntu` را می‌نویسد و خراب می‌کند |
| Fedora، Rocky، AlmaLinux | همان درخت، پوشه‌های `aarch64` | اسکریپت (از `aarch64` استفاده می‌کند) |
| Alpine | همان درخت، پوشه‌های `aarch64` | اسکریپت |
| openSUSE Leap | همان درخت | اسکریپت |
| openSUSE Tumbleweed | `ports/aarch64/` | خیر: اسکریپت مسیرهای x86\_64 را می‌نویسد |
| Arch Linux ARM | پروژه و ساختار متفاوت (`$arch/$repo`) | خیر |
| Manjaro ARM | شاخه‌های `arm-stable` و مشابه | تأیید نشده |

ابتدا ببینید چه دارید:

```bash
uname -m
grep -E '^(ID|ID_LIKE|VERSION_ID|VERSION_CODENAME)=' /etc/os-release
```

`aarch64` یعنی ARM شصت‌وچهار بیتی. `armv7l` یا `armv6l` یعنی سی‌ودو بیتی.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | aarch64 (ARM64) | armv7 / armhf (۳۲ بیتی) |
| --- | --- | --- |
| باینری انتشار mirava CLI | بله، `mirava-linux-arm64.tar.gz` | باینری انتشار ندارد |
| ساخت CLI از کد منبع | بله | کامپایل می‌شود (`GOARCH=arm GOARM=7`، برای این راهنما بررسی شد)؛ روی سخت‌افزار اجرا نشده |
| `check_mirrors.sh` | بله | بله (برای APT از `armhf` و برای Alpine از `armv7` استفاده می‌کند) |

Raspberry Pi OS سی‌ودو بیتی مقدار `ID=raspbian` را گزارش می‌دهد که اسکریپت آن را مشتق Debian می‌داند: محک می‌زند ولی اعمال نمی‌کند. نسخه ۶۴ بیتی `ID=debian` را گزارش می‌دهد و به‌طور کامل پشتیبانی می‌شود.

## ۳. نصب Mirava CLI

روی aarch64:

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-arm64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-arm64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

مرحله checksum باید `mirava-linux-arm64.tar.gz: OK` را چاپ کند.

روی ARM سی‌ودو بیتی، آن را روی رایانه دیگری با Go 1.26.3 یا جدیدتر از کد منبع بسازید و فایل را منتقل کنید:

```bash
git clone https://github.com/MiravaOrg/mirava-cli.git
cd mirava-cli
GOOS=linux GOARCH=arm GOARM=7 CGO_ENABLED=0 go build -o mirava-armv7 .
scp mirava-armv7 pi@raspberrypi.local:/tmp/mirava
```

سپس روی برد: `sudo install -m 0755 /tmp/mirava /usr/local/bin/mirava`. برای Raspberry Pi Zero یا Pi 1 از `GOARM=6` استفاده کنید.

اسکریپت را روی هر برد ARM با مدیر بسته توزیع خود نصب کنید، مثلاً روی Debian و Raspberry Pi OS:

```bash
sudo apt install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## ۴. بررسی نصب

```bash
mirava
file /usr/local/bin/mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار روی Raspberry Pi OS ۶۴ بیتی (بر پایه Debian 13):

```
mirava cli version 0.3.3 -- Core version v0.4.6
/usr/local/bin/mirava: ELF 64-bit LSB executable, ARM aarch64, version 1 (SYSV), statically linked, stripped
OS ID:              debian
Version:            13
Codename:           trixie
Package manager:    apt-get
Repository family:  Debian
Auto-apply backend: yes
```

اگر `mirava` پیام `cannot execute binary file: Exec format error` داد، معماری اشتباه را دانلود کرده‌اید.

## ۵. پیدا کردن میرورهای موجود

از دستور فهرست‌گیری در راهنمای توزیع خود استفاده کنید. دو نکته مخصوص ARM:

- **Ubuntu روی ARM:** دنبال میرورهایی با پوشه `ubuntu-ports` بگردید. فهرست یک مورد با برچسب `Ubuntu ports` دارد (`MIT -> https://mirrors.mit.edu`)؛ میرورهای ایرانی Ubuntu شاید بدون برچسب `ubuntu-ports` را هم داشته باشند، پس آن‌ها را در مرورگر بررسی کنید.
- **Raspberry Pi OS:** بسته‌های Debian از هر میرور Debian می‌آیند؛ مخزن خود Raspberry Pi (`archive.raspberrypi.com`) در `/etc/apt/sources.list.d/raspi.sources` (یا `raspi.list`) است و در فهرست میرور ندارد (یک مورد `Raspbian` به MIT اشاره می‌کند).

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (Ubuntu ports|Raspbian)$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

## ۶. آزمودن دسترس‌پذیری میرور

Debian و Raspberry Pi OS (۶۴ بیتی):

```bash
MIRROR=https://repo.iut.ac.ir
mirava debian status "$MIRROR/debian/"
```

Ubuntu روی ARM (curl دستی، چون بررسی Ubuntu در CLI فقط فایل release را می‌خواند که وجود بسته‌های ARM را ثابت نمی‌کند):

```bash
curl -fsSI "$MIRROR/ubuntu-ports/dists/noble/main/binary-arm64/Packages.gz" | head -1
```

وضعیت `200` یعنی میرور بسته‌های ARM64 اوبونتو را دارد.

## ۷. آزمودن سرعت دانلود

```bash
mirava debian speed "$MIRROR/debian/" -t 15
~/Mirava/check_mirrors.sh --system-repo
```

اسکریپت معماری شما را با `dpkg --print-architecture` (APT) یا `uname -m` (سایرین) تشخیص می‌دهد، نامزدها را برای آن اعتبارسنجی و رتبه‌بندی می‌کند؛ برای فقط اندازه‌گیری، در پاسخ به `Apply ...? [y/N]` بزنید `N`. روی Ubuntu ARM موارد `Ubuntu ports` را هم به نامزدها اضافه می‌کند.

## ۸. بررسی وجود بسته

همیشه معماری را به CLI بدهید، وگرنه `amd64` فرض می‌کند:

```bash
mirava debian package "$MIRROR/debian/" curl -a arm64 -r trixie -c main
mirava ubuntu package "$MIRROR/ubuntu-ports/" curl -a arm64 -r noble -c main
```

خروجی مورد انتظار:

```
Status: ✅ EXISTS
URL: https://repo.iut.ac.ir/debian/
Package: curl
Version: 8.14.1-2
```

روی بردهای ۳۲ بیتی از `-a armhf` استفاده کنید.

## ۹. پیکربندی مدیر بسته برای استفاده از میرور

ابتدا با دستور راهنمای توزیع خود پشتیبان بگیرید (برای APT: `sudo cp -a /etc/apt/sources.list /etc/apt/sources.list.d /root/`). سپس:

- **Debian، Raspberry Pi OS ۶۴ بیتی، Fedora، Rocky، AlmaLinux، Alpine، openSUSE Leap:** `~/Mirava/check_mirrors.sh --system-repo` را اجرا کنید و `y` بزنید؛ اسکریپت مسیرهای ARM را می‌نویسد. جزئیات در راهنمای هر توزیع آمده است.
- **Ubuntu روی ARM:** همان دستور اسکریپت را اجرا کنید یا در Ubuntu 24.04 به بعد دستی تغییر دهید:

```bash
sudo sed -i -E "s#https?://ports\.ubuntu\.com/ubuntu-ports/?#$MIRROR/ubuntu-ports/#g" /etc/apt/sources.list.d/ubuntu.sources
sudo apt update
```

(در 23.10 و قدیمی‌تر `/etc/apt/sources.list` را ویرایش کنید). روی ARM از `mirava set ubuntu` استفاده نکنید.

- **Raspberry Pi OS ۳۲ بیتی (`raspbian`)، Arch Linux ARM، Manjaro ARM، Tumbleweed ARM:** Mirava تغییری انجام نمی‌دهد؛ فقط اگر میروری پیدا کردید که دقیقاً مخزن شما را دارد، فایل مخزن را دستی ویرایش کنید.

## ۱۰. بررسی پیکربندی جدید

```bash
sudo apt update          # Debian, Ubuntu, Raspberry Pi OS
dnf repolist             # Fedora, Rocky, AlmaLinux
apk update               # Alpine
zypper lr -P             # openSUSE
```

نشانی میرور باید در خروجی دیده شود و معماری شما در مسیرها باشد (`arm64`، `aarch64` یا `armhf`).

## ۱۱. بازگرداندن پیکربندی اصلی

پشتیبان خود یا نسخه اسکریپت را از `/var/backups/mirava/<kind>-YYYYMMDD-HHMMSS/` مطابق راهنمای توزیع خود برگردانید. برای ویرایش دستی Ubuntu ARM:

```bash
sudo cp -a /root/sources.list.d/ubuntu.sources /etc/apt/sources.list.d/ubuntu.sources
sudo apt update
```

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `cannot execute binary file: Exec format error` | باینری نامناسب برای پردازنده | روی aarch64 از `arm64` استفاده کنید؛ روی ۳۲ بیتی برای `arm` بسازید |
| `E: The repository '.../ubuntu noble Release' does not have a Release file` یا نبود `binary-arm64` | به جای `/ubuntu-ports` از `/ubuntu` استفاده شده | به `ubuntu-ports` اشاره دهید؛ اگر `mirava set ubuntu` اجرا شده، بازگردانی کنید |
| `Selected mirror lacks noble for architecture arm64; nothing changed.` | میرور Ubuntu ARM ندارد | میروری با `ubuntu-ports` انتخاب کنید |
| بسته روی ARM `NOT FOUND` است | CLI معماری `amd64` را فرض کرده | `-a arm64` یا `-a armhf` را اضافه کنید |
| `Detected 'raspbian' is a derivative/unsupported auto-apply target` | Raspberry Pi OS سی‌ودو بیتی | طبیعی است؛ `/etc/apt/sources.list` را دستی ویرایش کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. همه چیز مانند x86\_64 کار می‌کند؛ دریافت ایمیج‌های Docker وقتی کار می‌کند که ایمیج نسخه ARM منتشر کرده باشد.
