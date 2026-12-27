---
title: "Gentoo"
description: "ابزارهای مخزن Mirava از Gentoo پشتیبانی نمی‌کنند: نه CLI و نه check_mirrors.sh با Portage آشنا نیستند."
---

ابزارهای مخزن Mirava از Gentoo پشتیبانی نمی‌کنند: نه CLI و نه `check_mirrors.sh` با Portage آشنا نیستند. با این حال CLI برای ابزارهای زبان روی Gentoo اجرا می‌شود و این راهنما تنظیمات دستی Portage را برای تنها میرور Gentoo فهرست نشان می‌دهد.

## ۱. مقدمه

مدیر بسته Gentoo، یعنی Portage (`emerge`)، از میرورها به دو شکل استفاده می‌کند:

- **Distfiles** (آرشیوهای کد منبع) از میزبان‌های `GENTOO_MIRRORS` در `/etc/portage/make.conf` می‌آیند.
- **مخزن ebuild** با `emerge --sync` و با استفاده از `sync-uri` در `/etc/portage/repos.conf/gentoo.conf` (rsync یا git) همگام می‌شود.

آنچه Mirava اینجا انجام می‌دهد (از روی کد منبع): `check_mirrors.sh` دنبال `apt-get`، `dnf`، `yum`، `microdnf`، `pacman`، `apk` یا `zypper` می‌گردد و هیچ‌کدام را پیدا نمی‌کند، پس نمی‌تواند چیزی را راه‌اندازی یا اعمال کند (`Could not map this Linux distribution to a supported repository family`). CLI دستوری برای Portage ندارد. فهرست میرورها یک مورد با برچسب‌های `Gentoo` و `Gentoo Portage` دارد: `MIT -> https://mirrors.mit.edu` که خارج از ایران است.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | amd64 | arm64 |
| --- | --- | --- |
| باینری mirava CLI (ابزارهای زبان) | بله | بله |
| Portage از طریق Mirava | خیر | خیر |
| `check_mirrors.sh` | خیر (مدیر بسته پشتیبانی‌شده‌ای نیست) | خیر |

Gentoo به‌صورت rolling است.

## ۳. نصب Mirava CLI

با root (یا با `sudo` اگر نصبش کرده‌اید):

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
install -m 0755 mirava /usr/local/bin/mirava
```

روی arm64 از `mirava-linux-arm64.tar.gz` استفاده کنید. اگر `curl` نصب نیست، به جای `curl -LO` از `wget` استفاده کنید یا `emerge --ask net-misc/curl` را اجرا کنید.

## ۴. بررسی نصب

```bash
mirava
```

خروجی مورد انتظار: `mirava cli version 0.3.3 -- Core version v0.4.6`.

## ۵. پیدا کردن میرورهای موجود

```bash
curl -fsSL https://raw.githubusercontent.com/MiravaOrg/Mirava/refs/heads/main/mirrors_list.yaml -o /tmp/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (Gentoo|Gentoo Portage)$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

خروجی مورد انتظار:

```
MIT -> https://mirrors.mit.edu
MIT -> https://mirrors.mit.edu
```

میرورهای عمومی ایرانی در فهرست شاید بدون برچسب، `gentoo/` را هم داشته باشند؛ برای بررسی آن‌ها را در مرورگر باز کنید.

```bash
MIRROR=https://mirrors.mit.edu/gentoo-distfiles
```

## ۶. آزمودن دسترس‌پذیری میرور

هیچ دستور Mirava میرورهای Gentoo را نمی‌آزماید. یک میرور distfiles فایل `distfiles/layout.conf` دارد (curl دستی):

```bash
curl -fsSI "$MIRROR/distfiles/layout.conf" | head -1
```

وضعیت `200` یعنی میرور distfiles سالمی است.

## ۷. آزمودن سرعت دانلود

دستی، با curl:

```bash
curl -o /dev/null -w 'speed: %{speed_download} bytes/s\n' "$MIRROR/snapshots/portage-latest.tar.xz" --max-time 15
```

اگر میرور snapshot ندارد، از هر فایل بزرگی که در فهرستش می‌بینید استفاده کنید.

## ۸. بررسی وجود بسته

Portage از کد منبع می‌سازد، پس «موجود بودن» یعنی آرشیو کد منبع آن روی میرور باشد. از Portage بپرسید یک بسته به چه فایل‌هایی نیاز دارد و سپس یکی را بیازمایید:

```bash
emerge --pretend --fetchonly app-misc/hello
```

خروجی نشانی‌های کد منبع را فهرست می‌کند؛ اجرای موفق `emerge --fetchonly app-misc/hello` پس از مرحله ۹ تأیید می‌کند که میرور آن‌ها را ارائه می‌دهد.

## ۹. پیکربندی Portage برای استفاده از میرور (دستی)

پشتیبان بگیرید و سپس میرور را در ابتدای `GENTOO_MIRRORS` بگذارید:

```bash
cp -a /etc/portage/make.conf /root/make.conf.bak
echo "GENTOO_MIRRORS=\"$MIRROR\"" >> /etc/portage/make.conf
```

برای مخزن ebuild، فقط اگر میرور شما rsync یا git برای Gentoo ارائه می‌دهد `sync-uri` را تغییر دهید؛ بیشترشان ارائه نمی‌دهند، پس پیش‌فرض را نگه دارید.

## ۱۰. بررسی پیکربندی جدید

```bash
portageq envvar GENTOO_MIRRORS
emerge --fetchonly app-misc/hello
```

دستور اول میرور شما را چاپ می‌کند؛ دومی از آن دانلود می‌کند.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
cp -a /root/make.conf.bak /etc/portage/make.conf
```

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Could not map this Linux distribution to a supported repository family.` | `check_mirrors.sh` روی Gentoo | طبیعی است؛ مراحل دستی را به‌کار ببرید |
| `!!! Couldn't download '...'. Aborting.` | میرور آن فایل را ندارد | میرور دومی را با یک فاصله به `GENTOO_MIRRORS` اضافه کنید |
| `emerge --sync` متوقف می‌ماند | rsync بالادستی در دسترس نیست | اگر میروری در دسترس `snapshots/` دارد، از `emerge-webrsync` با آن استفاده کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. روی OpenRC، `set docker` را با `rc-service docker restart` اعمال کنید.
