---
title: "Manjaro"
description: "Manjaro از طریق check_mirrors.sh پشتیبانی می‌شود که ساختار شاخه‌ای میرورهای Manjaro را می‌شناسد."
---

Manjaro از طریق `check_mirrors.sh` پشتیبانی می‌شود که ساختار شاخه‌ای میرورهای Manjaro را می‌شناسد؛ دستورهای Pacman در mirava CLI ساختار Arch را فرض می‌کنند و نباید برای تغییر Manjaro به‌کار بروند.

## ۱. مقدمه

Manjaro مانند Arch از Pacman استفاده می‌کند، ولی میرورهایش بر اساس شاخه چیده شده‌اند: `Server = https://host/manjaro/stable/$repo/$arch`. Manjaro همچنین `/etc/pacman.d/mirrorlist` را با ابزار خودش، `pacman-mirrors`، تولید می‌کند.

آنچه Mirava روی Manjaro انجام می‌دهد (از روی کد منبع):

- **`check_mirrors.sh`** شاخه شما (`stable`، `testing` یا `unstable`) را با `pacman-mirrors --get-branch` تشخیص می‌دهد، وجود `<root>/<branch>/core/<arch>/core.db` را روی هر میرور بررسی می‌کند و سریع‌ترین را در بالای mirrorlist قرار می‌دهد و میرورهای قبلی را پایین نگه می‌دارد.
- **`mirava set pacman`** از بررسی `/etc/pacman.d` عبور می‌کند ولی ساختار Arch یعنی `.../$repo/os/$arch` را می‌نویسد که روی میرورهای Manjaro وجود ندارد. **آن را روی Manjaro اجرا نکنید.**
- **`mirava pacman status`** به همین دلیل روی میرورهای Manjaro شکست می‌خورد.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x86\_64 | ARM64 (Manjaro ARM) |
| --- | --- | --- |
| باینری mirava CLI | بله | بله |
| آزمودن مخازن Manjaro با CLI | خیر | خیر |
| اعمال با `check_mirrors.sh` | بله، هر سه شاخه | تأیید نشده: میرورهای Manjaro ARM درخت جداگانه `arm-stable` دارند |

Manjaro به‌صورت rolling است؛ شاخه، نه شماره نسخه، تعیین می‌کند چه بسته‌هایی دریافت کنید.

## ۳. نصب Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

CLI روی Manjaro برای ابزارهای زبان مفید است (انتهای این راهنما). اسکریپت را که کار سیستمی را انجام می‌دهد نصب کنید:

```bash
sudo pacman -S --needed git python
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
pacman-mirrors --get-branch
```

خروجی مورد انتظار:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              manjaro
Version:            unknown
Codename:           unknown
Package manager:    pacman
Repository family:  Manjaro
Auto-apply backend: yes
stable
```

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Manjaro$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

در نسخه 3.4.1 شش مورد وجود دارد، از جمله `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` و `MobinHost Full -> https://mirror.mobinhost.com`. میرورهای Manjaro معمولاً در `<host>/manjaro/` هستند.

```bash
MIRROR=https://repo.iut.ac.ir/manjaro
BRANCH=$(pacman-mirrors --get-branch)
```

## ۶. آزمودن دسترس‌پذیری میرور

CLI نمی‌تواند ساختار Manjaro را بیازماید، پس همان پایگاه‌داده‌ای را که اسکریپت بررسی می‌کند بررسی کنید (curl دستی):

```bash
curl -fsSI "$MIRROR/$BRANCH/core/x86_64/core.db" | head -1
```

`HTTP/1.1 200 OK` یا `HTTP/2 200` یعنی میرور شاخه شما را دارد.

## ۷. آزمودن سرعت دانلود

```bash
~/Mirava/check_mirrors.sh --fastest Manjaro
```

اسکریپت `core.db` و `extra.db` شاخه شما را روی هر میرور Manjaro اعتبارسنجی می‌کند، از هر میرور معتبر دو بار ۱ مگابایت نمونه می‌گیرد و جدولی رتبه‌بندی‌شده بر حسب Mbps چاپ می‌کند. سپس می‌پرسد `Apply '<name>' using the detected pacman backend? [y/N]`؛ برای فقط اندازه‌گیری `N` بزنید.

## ۸. بررسی وجود بسته

پس از تغییر (مرحله ۹) از Pacman بپرسید:

```bash
pacman -Si firefox
```

خط `Repository` و یک شماره نسخه یعنی بسته از میرورهای پیکربندی‌شده در دسترس است. دستور `mirava pacman package` مسیرهای Arch را می‌خواند و روی Manjaro نتیجه نادرست می‌دهد.

## ۹. پیکربندی Pacman برای استفاده از میرور

ابتدا پشتیبان بگیرید:

```bash
sudo cp -a /etc/pacman.d/mirrorlist /root/mirrorlist.bak
```

سپس اسکریپت را اجرا کنید و در پاسخ به پرسش `y` بزنید:

```bash
~/Mirava/check_mirrors.sh --system-repo
```

این بلوک را بالای سرورهای فعلی شما می‌نویسد:

```
# BEGIN MIRAVA SELECTED MIRROR
# IUT (Isfahan University of Technology)
Server = https://repo.iut.ac.ir/manjaro/stable/$repo/$arch
# END MIRAVA SELECTED MIRROR
```

و پیام `✅ Pacman mirror placed first; existing mirrors remain as fallbacks. Backup: /var/backups/mirava/pacman-...` را چاپ می‌کند. همگام‌سازی انجام نمی‌دهد. با این دستور تمام کنید:

```bash
sudo pacman -Syu
```

برای استفاده از یک میرور مشخص به جای سریع‌ترین، همان خط `Server = $MIRROR/$BRANCH/$repo/$arch` را با یک ویرایشگر متن در بالای mirrorlist اضافه کنید (دستی).

## ۱۰. بررسی پیکربندی جدید

```bash
grep -A3 'BEGIN MIRAVA' /etc/pacman.d/mirrorlist
sudo pacman -Syu
```

دستور اول بلوک Mirava را نشان می‌دهد؛ `pacman -Syu` باید پایگاه‌داده‌های `core`، `extra` و `multilib` را از میرور شما دانلود کند.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo cp -a /root/mirrorlist.bak /etc/pacman.d/mirrorlist
sudo pacman -Syu
```

نسخه اسکریپت در `/var/backups/mirava/pacman-YYYYMMDD-HHMMSS/mirrorlist` است. وقتی دسترسی بین‌الملل برگشت، `sudo pacman-mirrors --fasttrack` هم فهرست را از داده‌های خود Manjaro از نو می‌سازد و بلوک Mirava را حذف می‌کند.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Selected mirror is not a compatible Manjaro stable repository.` | میرور شاخه شما را ندارد | میرور یا شاخه دیگری انتخاب کنید |
| `error: failed retrieving file 'core.db' ... /os/x86_64/` | `mirava set pacman` اجرا شده | `sudo mirava reset pacman` یا پشتیبان را برگردانید |
| بلوک Mirava ناپدید شد | `pacman-mirrors` فایل را از نو ساخته | اسکریپت را دوباره اجرا کنید |
| `error: target not found` | بسته در شاخه شما نیست یا پایگاه‌داده‌ها قدیمی‌اند | `sudo pacman -Syu` و سپس دوباره امتحان کنید |
| `No valid/reachable repository was found for 'Manjaro'` | هیچ میروری برای شاخه و معماری شما در دسترس نیست | شبکه و DNS را بررسی کنید؛ بعداً امتحان کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید.
