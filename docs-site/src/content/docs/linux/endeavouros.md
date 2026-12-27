---
title: "EndeavourOS"
description: "EndeavourOS به‌طور نسبی پشتیبانی می‌شود: از مخازن Arch استفاده می‌کند، پس mirava CLI می‌تواند میرورهای Arch را بیازماید و بخش Arch در Pacman را تغییر دهد، ولی…"
---

EndeavourOS به‌طور نسبی پشتیبانی می‌شود: از مخازن Arch استفاده می‌کند، پس mirava CLI می‌تواند میرورهای Arch را بیازماید و بخش Arch در Pacman را تغییر دهد، ولی مخزن کوچک خود EndeavourOS روی میرورهای خودش می‌ماند.

## ۱. مقدمه

EndeavourOS همان Arch با چند بسته اضافه است. Pacman دو فایل میرور را می‌خواند:

- `/etc/pacman.d/mirrorlist` برای مخازن Arch (`core`، `extra`، `multilib`) با ساختار Arch. Mirava می‌تواند این یکی را تغییر دهد.
- `/etc/pacman.d/endeavouros-mirrorlist` برای مخزن `endeavouros`. هیچ میرور Mirava آن را ندارد، پس به آن دست نزنید.

آنچه Mirava اینجا انجام می‌دهد (از روی کد منبع):

- **`mirava set pacman`** کار می‌کند: وجود `/etc/pacman.d` را بررسی می‌کند، میرور را تأیید می‌کند، `mirrorlist` را با یک سرور Arch جایگزین می‌کند و `pacman -Sy` را اجرا می‌کند.
- **`check_mirrors.sh`** EndeavourOS را مشتق Arch تشخیص می‌دهد، میرورهای Arch را محک می‌زند و از اعمال خودداری می‌کند (`Detected 'endeavouros' is a derivative/unsupported auto-apply target`).

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x86\_64 | ARM |
| --- | --- | --- |
| باینری mirava CLI | بله | بله (arm64) |
| `mirava pacman status`، `package`، `speed` | بله، برای میرورهای Arch | خیر |
| `mirava set pacman` | بله، فقط مخازن Arch | خیر |
| `check_mirrors.sh` | فقط محک‌زنی | خیر |

EndeavourOS به‌صورت rolling است. نسخه ARM آن از Arch Linux ARM استفاده می‌کند و پشتیبانی نمی‌شود.

## ۳. نصب Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
sudo pacman -S --needed git python
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

مرحله checksum باید `mirava-linux-amd64.tar.gz: OK` را چاپ کند.

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              endeavouros
Version:            unknown
Codename:           unknown
Package manager:    pacman
Repository family:  Arch Linux
Auto-apply backend: no
```

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Arch Linux$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
MIRROR=https://repo.iut.ac.ir/archlinux
```

دستور اول هشت میرور Arch را فهرست می‌کند؛ دومی ریشه Arch میرور مورد نظر شما را ذخیره می‌کند (پوشه‌ای که `core/` و `extra/` را دارد).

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

## ۷. آزمودن سرعت دانلود

```bash
mirava pacman speed "$MIRROR/" -t 15
~/Mirava/check_mirrors.sh --fastest "Arch Linux"
```

CLI فایل `extra.db` را دانلود و `Speed: <n> MB/s` را چاپ می‌کند؛ اسکریپت همه میرورهای Arch را بر حسب Mbps رتبه‌بندی می‌کند. سپس اسکریپت می‌پرسد `Apply ...? [y/N]`؛ `N` بزنید، چون روی EndeavourOS اعمال نمی‌کند.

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

CLI فقط مخزن `core` را جست‌وجو می‌کند؛ بسته‌های `extra` را پس از تغییر با `pacman -Si <name>` بررسی کنید.

## ۹. پیکربندی Pacman برای استفاده از میرور

ابتدا پشتیبان بگیرید و سپس mirrorlist مربوط به Arch را تغییر دهید:

```bash
sudo cp -a /etc/pacman.d/mirrorlist /root/mirrorlist.bak
sudo mirava set pacman "$MIRROR/"
sudo pacman -Syu
```

خروجی مورد انتظار از `set`:

```
Checking mirror https://repo.iut.ac.ir/archlinux/ ...
Mirror is up (status 200, path https://repo.iut.ac.ir/archlinux/core/os/x86_64/)
Backed up original to /etc/pacman.d/mirrorlist.mirava-bak
Wrote Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
✅ pacman mirror set to https://repo.iut.ac.ir/archlinux/
```

همیشه با `sudo pacman -Syu` تمام کنید، چون `set` فقط `pacman -Sy` را اجرا می‌کند. مخزن `endeavouros` همچنان از `endeavouros-mirrorlist` استفاده می‌کند؛ اگر آن سرورها در دسترس نباشند، `pacman -Syu` فقط برای همان مخزن خطا می‌دهد.

## ۱۰. بررسی پیکربندی جدید

```bash
mirava get pacman
```

انتظار:

```
Servers (uncommented):
  Server = https://repo.iut.ac.ir/archlinux/$repo/os/$arch
```

هنگام `sudo pacman -Syu`، مخازن `core`، `extra` و `multilib` از میرور شما می‌آیند.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo mirava reset pacman
sudo pacman -Syu
```

انتظار: `Restored /etc/pacman.d/mirrorlist from backup` و `✅ pacman mirrorlist restored`. اگر `set` را بیش از یک بار اجرا کرده‌اید، پشتیبان همان خط میرور را دارد؛ پس نسخه خودتان را برگردانید: `sudo cp -a /root/mirrorlist.bak /etc/pacman.d/mirrorlist`.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `error: failed retrieving file 'endeavouros.db'` | سرورهای EndeavourOS در دسترس نیستند | Mirava آن را پوشش نمی‌دهد؛ بخش `[endeavouros]` را در `/etc/pacman.conf` موقتاً کامنت کنید و بعداً برگردانید |
| mirrorlist خودبه‌خود برگشت | `reflector` یا برنامه خوش‌آمد EndeavourOS آن را به‌روز کرده | `systemctl disable --now reflector.timer`؛ هنگام استفاده از Mirava از «Update mirrors» در برنامه خوش‌آمد استفاده نکنید |
| `Error: writing /etc/pacman.d/mirrorlist requires root; re-run with sudo` | دسترسی root ندارید | از `sudo` استفاده کنید |
| `Detected 'endeavouros' is a derivative/unsupported auto-apply target` | در اسکریپت `y` زده‌اید | طبیعی است؛ از `mirava set pacman` استفاده کنید |
| بسته `NOT FOUND` ولی وجود دارد | CLI فقط `core` را جست‌وجو می‌کند | از `pacman -Si` استفاده کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید.
