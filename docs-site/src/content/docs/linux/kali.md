---
title: "Kali Linux"
description: "ابزارهای مخزن Mirava از Kali Linux پشتیبانی نمی‌کنند و یکی از آن‌ها می‌تواند منابع Kali را خراب کند."
---

ابزارهای مخزن Mirava از Kali Linux پشتیبانی نمی‌کنند و یکی از آن‌ها می‌تواند منابع Kali را خراب کند؛ پس این راهنما از CLI فقط برای ابزارهای زبان استفاده می‌کند و یک تغییر دستی امن به دو میرور Kali موجود در فهرست Mirava را نشان می‌دهد.

## ۱. مقدمه

Kali یک توزیع rolling بر پایه Debian testing است. نرم‌افزار را با APT از یک مجموعه واحد به نام `kali-rolling` نصب می‌کند که در `/etc/apt/sources.list` پیکربندی شده است:

```
deb http://http.kali.org/kali kali-rolling main contrib non-free non-free-firmware
```

آنچه Mirava روی Kali انجام می‌دهد (تأییدشده از روی کد منبع):

- **`mirava set debian` سیستم Kali را خراب می‌کند.** Kali در `ID_LIKE` مقدار `debian` دارد، پس دستور مجاز است؛ بررسی داخلی میرور معمولاً آن را متوقف می‌کند، ولی با `--force` ادامه می‌دهد. مقدار `VERSION_ID` (سالی مانند `2025.4`) را «Debian 2025» می‌خواند، `/etc/apt/sources.list` را به `sources.list.mirava-bak` تغییر نام می‌دهد و نشانی `/debian` با مجموعه `kali-rolling` می‌نویسد که وجود ندارد. APT بدون هیچ منبع کارآمدی می‌ماند. **هرگز آن را روی Kali اجرا نکنید.**
- **`mirava debian status` و `mirava apt status` روی میرورهای Kali شکست می‌خورند**، چون فقط `noble`، `stable`، `trixie`، `bookworm` و `jammy` را بررسی می‌کنند.
- **`check_mirrors.sh`** Kali را در خانواده Debian قرار می‌دهد، هیچ میرور Debian با مجموعه `kali-rolling` پیدا نمی‌کند و چیزی را اعمال نمی‌کند. ولی همچنان می‌تواند موارد Kali فهرست را با `--fastest Kali` اندازه بگیرد.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x86\_64 (amd64) | ARM64 (arm64) |
| --- | --- | --- |
| باینری mirava CLI | بله | بله |
| آزمودن مخازن Kali با CLI | خیر | خیر |
| `mirava set debian` | ناامن: منابع را خراب می‌کند | ناامن |
| `check_mirrors.sh --fastest Kali` | بله (دسترس‌پذیری و سرعت) | بله |
| تغییر خودکار | خیر | خیر |

## ۳. نصب Mirava CLI

با کاربر عادی خود اجرا کنید؛ Kali به‌طور پیش‌فرض از `sudo` استفاده می‌کند.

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

روی ARM64 (مثلاً Kali روی Raspberry Pi 4 یا 5) از `mirava-linux-arm64.tar.gz` استفاده کنید.

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              kali
Version:            2025.4
Codename:           kali-rolling
Package manager:    apt-get
Repository family:  Debian
Auto-apply backend: no
```

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Kali$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

خروجی مورد انتظار:

```
Shatel -> https://mirror.shatel.ir
FreeDif -> https://mirror.freedif.org/
```

میرورهای Kali معمولاً آرشیو را در `<host>/kali/` ارائه می‌دهند. host را ذخیره کنید:

```bash
MIRROR=https://mirror.shatel.ir
```

## ۶. آزمودن دسترس‌پذیری میرور

CLI نمی‌تواند مخزن Kali را بیازماید، پس از curl استفاده کنید (دستی، نه یک دستور Mirava):

```bash
curl -fsSI "$MIRROR/kali/dists/kali-rolling/InRelease" | head -1
```

`HTTP/1.1 200 OK` یا `HTTP/2 200` یعنی مجموعه وجود دارد؛ `404` یعنی مسیر دیگری دارد یا مخزن Kali ندارد.

## ۷. آزمودن سرعت دانلود

```bash
~/Mirava/check_mirrors.sh --fastest Kali
```

اسکریپت هر مورد Kali را بررسی می‌کند، دو بار ۱ مگابایت دانلود می‌کند و جدول `RANK  MIRROR  SPEED  TTFB  HTTP  PACKAGE ROOT` را بر حسب Mbps چاپ می‌کند. چون Kali خانواده سیستم تشخیص‌داده‌شده نیست، پیشنهاد اعمال نمی‌دهد.

جایگزین دستی: `curl -o /dev/null -w '%{speed_download}\n' "$MIRROR/kali/dists/kali-rolling/main/binary-amd64/Packages.gz"` سرعت را بر حسب بایت بر ثانیه چاپ می‌کند.

## ۸. بررسی وجود بسته

پس از تغییر، با خود APT بررسی کنید:

```bash
apt-cache policy nmap
```

خط `Candidate:` و نشانی زیر آن تأیید می‌کنند که بسته از میرور شما می‌آید. دستور `mirava apt package` روی مخزن Kali تأیید نشده است.

## ۹. پیکربندی APT برای استفاده از میرور (دستی)

هیچ دستور Mirava این کار را روی Kali به‌طور امن انجام نمی‌دهد. پشتیبان بگیرید و سپس host را جایگزین کنید:

```bash
sudo cp -a /etc/apt/sources.list /root/sources.list.bak
sudo sed -i -E "s#https?://http\.kali\.org/kali/?#$MIRROR/kali/#g" /etc/apt/sources.list
```

خط به این شکل درمی‌آید: `deb https://mirror.shatel.ir/kali/ kali-rolling main contrib non-free non-free-firmware`.

## ۱۰. بررسی پیکربندی جدید

```bash
sudo apt update
```

انتظار: `Hit:1 https://mirror.shatel.ir/kali kali-rolling InRelease` (یا `Get:1` در اجرای اول)، سپس شمار بسته‌ها و بدون خطا.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo cp -a /root/sources.list.bak /etc/apt/sources.list
sudo apt update
```

اگر روزی `mirava set debian` روی این سیستم اجرا شده، ابتدا آن را تعمیر کنید:

```bash
sudo mirava reset debian
```

این دستور `Removed /etc/apt/sources.list.d/mirava.sources`، `Restored /etc/apt/sources.list from backup` و `✅ apt sources restored for debian` را چاپ می‌کند. اگر بگوید `/etc/apt/sources.list has no mirava backup`، پشتیبان خودتان را مانند بالا برگردانید.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `E: The repository '.../debian kali-rolling Release' does not have a Release file` | `mirava set debian` اجرا شده | `sudo mirava reset debian` |
| `Error: request to ... failed: invalid mirror` از `mirava debian status` | CLI فقط نام مجموعه‌های Debian را می‌شناسد | از آزمون curl در مرحله ۶ استفاده کنید |
| `No valid/reachable repository was found for 'Debian'` | `--system-repo` دنبال میرورهای Debian با `kali-rolling` گشته | طبیعی است؛ از `--fastest Kali` استفاده کنید |
| `NO_PUBKEY ...` یا `Missing key ...` | keyring کالی قدیمی است | `sudo apt install --reinstall kali-archive-keyring` از یک منبع سالم |
| `404 Not Found` روی فایل‌های بسته | میرور با Kali همگام نیست | میرور دیگر را امتحان کنید یا منتظر همگام‌سازی بعدی بمانید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید.
