---
title: "Arch Linux"
description: "Arch Linux روی x86_64 به‌طور کامل پشتیبانی می‌شود: mirava CLI میرورهای Arch را می‌آزماید و می‌تواند Pacman را به یکی از آن‌ها منتقل کند، و check_mirrors.sh…"
---

Arch Linux روی x86\_64 به‌طور کامل پشتیبانی می‌شود: mirava CLI میرورهای Arch را می‌آزماید و می‌تواند Pacman را به یکی از آن‌ها منتقل کند، و `check_mirrors.sh` می‌تواند سریع‌ترین میرور را در صدر قرار دهد و میرورهای فعلی شما را به‌عنوان پشتیبان نگه دارد.

## ۱. مقدمه

Arch نرم‌افزار را با Pacman نصب می‌کند که میرورها را از `/etc/pacman.d/mirrorlist` می‌خواند. هر خط شبیه `Server = https://host/archlinux/$repo/os/$arch` است؛ Pacman خودش `$repo` (`core`، `extra`، `multilib`) و `$arch` (`x86_64`) را پر می‌کند و سرورها را از بالا به پایین امتحان می‌کند.

دو ابزار Mirava این فایل را به دو شکل متفاوت تغییر می‌دهند:

|  | `mirava set pacman` | `check_mirrors.sh` |
| --- | --- | --- |
| چه می‌نویسد | کل فایل را با یک خط `Server` جایگزین می‌کند | یک بلوک علامت‌دار در بالا اضافه می‌کند و بقیه خطوط را نگه می‌دارد |
| میرورهای پشتیبان | ندارد | میرورهای قبلی پایین می‌مانند |
| همگام‌سازی پس از نوشتن | `pacman -Sy` را اجرا می‌کند | چیزی اجرا نمی‌کند؛ می‌گوید از `pacman -Syu` استفاده کنید |
| پشتیبان | `/etc/pacman.d/mirrorlist.mirava-bak` (در اجرای دوم بازنویسی می‌شود) | `/var/backups/mirava/pacman-YYYYMMDD-HHMMSS/` |
| میرور انتخاب‌شده | همانی که نام می‌برید | سریع‌ترین میرور اندازه‌گیری‌شده |

Pacman هرگز نباید پایگاه‌داده‌ها را بدون ارتقا تازه کند (`pacman -Sy` و سپس `pacman -S pkg`)، چون باعث ارتقای ناقص می‌شود. این راهنما پس از هر تغییر میرور همیشه `sudo pacman -Syu` را اجرا می‌کند.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

Arch به‌صورت rolling منتشر می‌شود، پس نسخه‌ای برای انتخاب وجود ندارد. Arch Linux رسمی فقط x86\_64 است.

| مورد | x86\_64 | ARM (Arch Linux ARM) |
| --- | --- | --- |
| باینری mirava CLI | بله | بله (باینری arm64) |
| `mirava pacman status`، `package`، `speed` | بله | خیر: CLI فقط مسیرهای `x86_64` را بررسی می‌کند |
| `mirava set pacman` | بله | خیر: ساختار x86\_64 را می‌نویسد |
| اعمال با `check_mirrors.sh` | بله | خیر: Arch Linux ARM یک مشتق است (`ID=archarm`) |

## ۳. نصب Mirava CLI

Arch دارای `curl` و `tar` است. اگر `sudo` راه‌اندازی نشده، پس از `su -` خطوط `sudo` را با کاربر root اجرا کنید.

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

مرحله checksum باید `mirava-linux-amd64.tar.gz: OK` را چاپ کند. Mirava در مخازن رسمی یا AUR نیست.

نصب اسکریپت:

```bash
sudo pacman -S --needed git python
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              arch
Version:            unknown
Codename:           unknown
Package manager:    pacman
Repository family:  Arch Linux
Auto-apply backend: yes
```

`Version: unknown` در توزیع rolling طبیعی است.

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Arch Linux$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

فهرست در نسخه 3.4.1 هشت مورد Arch دارد، مثلاً `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` و `MobinHost Full -> https://mirror.mobinhost.com`. میرورهای Arch معمولاً در `<host>/archlinux/` هستند. ریشه مخزن را ذخیره کنید:

```bash
MIRROR=https://repo.iut.ac.ir/archlinux
```

## ۶. آزمودن دسترس‌پذیری میرور

```bash
mirava pacman status "$MIRROR/"
```

خروجی مورد انتظار:

```
Status: ✅ OK
URL: https://repo.iut.ac.ir/archlinux/
Test Path: https://repo.iut.ac.ir/archlinux/core/os/x86_64/
Status Code: 200
```

CLI پوشه‌های `core/os/x86_64/` و `extra/os/x86_64/` را بررسی می‌کند. شکست پیام `Error: ...` را چاپ می‌کند و با کد ۱ خارج می‌شود.

## ۷. آزمودن سرعت دانلود

```bash
mirava pacman speed "$MIRROR/" -t 15
```

خروجی مورد انتظار:

```
Speed: 7.95 MB/s
URL: https://repo.iut.ac.ir/archlinux/
Package: 
Timeout: 15 seconds
Download Size: 8.12 MB
```

آزمون فایل `extra/os/x86_64/extra.db` (حدود ۸ مگابایت) را دانلود می‌کند، پس میرور سریع پیش از پایان مهلت تمام می‌کند. برای رتبه‌بندی همه میرورهای Arch بدون هیچ تغییری:

```bash
~/Mirava/check_mirrors.sh --fastest "Arch Linux"
```

جدولی رتبه‌بندی‌شده (Mbps) چاپ می‌کند و می‌پرسد `Apply '<name>' using the detected pacman backend? [y/N]`؛ برای فقط اندازه‌گیری `N` بزنید.

## ۸. بررسی وجود بسته

```bash
mirava pacman package "$MIRROR/" linux
```

خروجی مورد انتظار:

```
Status: ✅ EXISTS
URL: https://repo.iut.ac.ir/archlinux/
Package: linux
Version: 6.18.1.arch1-1
```

CLI فقط مخزن **`core`** را جست‌وجو می‌کند. بسته‌های `extra` یا `multilib` (مثلاً `firefox` یا `steam`) حتی اگر روی میرور باشند `Status: ❌ NOT FOUND` گزارش می‌شوند. آن‌ها را پس از تغییر با `pacman -Si firefox` بررسی کنید.

## ۹. پیکربندی Pacman برای استفاده از میرور

ابتدا پشتیبان بگیرید:

```bash
sudo cp -a /etc/pacman.d/mirrorlist /root/mirrorlist.bak
```

### روش الف (پیشنهادی): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

در پاسخ به پرسش `y` بزنید. اسکریپت وجود `core.db` و `extra.db` را برای معماری شما تأیید می‌کند و سپس این بلوک را در بالای mirrorlist قرار می‌دهد:

```
# BEGIN MIRAVA SELECTED MIRROR
# IUT (Isfahan University of Technology)
Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
# END MIRAVA SELECTED MIRROR
```

در پایان پیام `✅ Pacman mirror placed first; existing mirrors remain as fallbacks. Backup: /var/backups/mirava/pacman-...` را چاپ می‌کند. سپس ارتقا دهید:

```bash
sudo pacman -Syu
```

### روش ب: mirava set pacman (میروری که خودتان انتخاب می‌کنید)

```bash
sudo mirava set pacman "$MIRROR/"
```

خروجی مورد انتظار:

```
Checking mirror https://repo.iut.ac.ir/archlinux/ ...
Mirror is up (status 200, path https://repo.iut.ac.ir/archlinux/core/os/x86_64/)
Backed up original to /etc/pacman.d/mirrorlist.mirava-bak
Wrote Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
✅ pacman mirror set to https://repo.iut.ac.ir/archlinux/
```

دستور خودش `pacman -Sy` را اجرا می‌کند. پیش از نصب هر چیزی، با یک ارتقای کامل کار را تمام کنید:

```bash
sudo pacman -Syu
```

mirrorlist جدید فقط همان یک سرور را دارد، پس اگر میرور از کار بیفتد Pacman جای دیگری برای رفتن ندارد.

## ۱۰. بررسی پیکربندی جدید

```bash
mirava get pacman
sudo pacman -Syu
```

`mirava get pacman` سرورهای فعال را فهرست می‌کند:

```
Servers (uncommented):
  Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
```

با روش الف، سرورهای قبلی زیر آن دیده می‌شوند. هنگام `pacman -Syu` دانلودهای `core`، `extra` و `multilib` باید از میرور شما بیایند.

## ۱۱. بازگرداندن پیکربندی اصلی

پس از روش ب:

```bash
sudo mirava reset pacman
sudo pacman -Syu
```

انتظار: `Restored /etc/pacman.d/mirrorlist from backup` و `✅ pacman mirrorlist restored`. اگر `set pacman` را دو بار اجرا کرده‌اید، پشتیبان همان خط میرور را دارد؛ از نسخه خودتان استفاده کنید.

پس از روش الف، یا از نسخه خودتان:

```bash
sudo cp -a /root/mirrorlist.bak /etc/pacman.d/mirrorlist
sudo pacman -Syu
```

نسخه اسکریپت هم در `/var/backups/mirava/pacman-YYYYMMDD-HHMMSS/mirrorlist` قرار دارد.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Error: writing /etc/pacman.d/mirrorlist requires root; re-run with sudo` | دسترسی root ندارید | از `sudo` استفاده کنید |
| `Error: mirror check failed (status 404, ...); mirror was NOT set` | نشانی ریشه Arch نیست | پوشه‌ای را بدهید که `core/` و `extra/` را دارد |
| `pacman -Sy failed: ...` پس از `set pacman` | میرور قدیمی یا در دسترس نیست | `sudo mirava reset pacman` |
| `error: failed retrieving file 'core.db' from ...` | میرور در دسترس نیست | روش الف پشتیبان دارد؛ با روش ب، reset کنید |
| بسته `NOT FOUND` گزارش می‌شود ولی وجود دارد | CLI فقط `core` را جست‌وجو می‌کند | با `pacman -Si` بررسی کنید |
| mirrorlist خودبه‌خود برگشت | تایمر `reflector` آن را بازنویسی کرده | `systemctl disable --now reflector.timer` یا میرور را به `/etc/xdg/reflector/reflector.conf` اضافه کنید |
| `invalid or corrupted package (PGP signature)` | keyring قدیمی | `sudo pacman -Sy archlinux-keyring && sudo pacman -Su` |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید.
