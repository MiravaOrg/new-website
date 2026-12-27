---
title: "NixOS"
description: "ابزارهای مخزن Mirava از NixOS پشتیبانی نمی‌کنند و فهرست Mirava هیچ binary cache برای Nix ندارد. mirava CLI برای ابزارهای زبان روی NixOS اجرا می‌شود."
---

ابزارهای مخزن Mirava از NixOS پشتیبانی نمی‌کنند و فهرست Mirava هیچ binary cache برای Nix ندارد. mirava CLI برای ابزارهای زبان روی NixOS اجرا می‌شود؛ بسته‌های سیستمی همچنان از `cache.nixos.org` یا cacheی که خودتان پیکربندی می‌کنید می‌آیند.

## ۱. مقدمه

NixOS نرم‌افزار را به‌صورت اعلانی نصب می‌کند: `/etc/nixos/configuration.nix` سیستم را توصیف می‌کند و `nixos-rebuild switch` آن را می‌سازد. بسته‌های از پیش ساخته‌شده از binary cacheهای فهرست‌شده در `nix.settings.substituters` می‌آیند؛ تعریف بسته‌ها از کانال‌های Nixpkgs یا flakeها می‌آید. چون سیستم از روی پیکربندی از نو ساخته می‌شود، ویرایش دستی فایل‌های `/etc` ماندگار نیست؛ به همین دلیل ابزارهایی که فایل‌های مخزن را بازنویسی می‌کنند (مانند `check_mirrors.sh`) پشتیبانی برای NixOS ندارند.

آنچه Mirava اینجا انجام می‌دهد (از روی کد منبع):

- **`check_mirrors.sh`** هیچ‌یک از مدیرهای بسته پشتیبانی‌شده را پیدا نمی‌کند و `Could not map this Linux distribution to a supported repository family` را گزارش می‌دهد.
- **mirava CLI** دستوری برای Nix ندارد.
- **فهرست میرورها** هیچ مورد با برچسب Nix یا NixOS ندارد.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x86\_64-linux | aarch64-linux |
| --- | --- | --- |
| باینری mirava CLI (ابزارهای زبان) | بله (ایستا، بدون وصله اجرا می‌شود) | بله |
| cacheهای Nix از طریق Mirava | خیر | خیر |
| `check_mirrors.sh` | خیر | خیر |

## ۳. نصب Mirava CLI

باینری انتشار به‌صورت ایستا لینک شده، پس روی NixOS بدون `patchelf` یا `steam-run` اجرا می‌شود. آن را برای کاربر خود نصب کنید:

```bash
mkdir -p ~/.local/bin
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
install -m 0755 mirava ~/.local/bin/mirava
```

روی aarch64 از `mirava-linux-arm64.tar.gz` استفاده کنید. مطمئن شوید `~/.local/bin` در `PATH` شماست (در صورت نیاز `export PATH="$HOME/.local/bin:$PATH"` را به `~/.bashrc` اضافه کنید). Mirava در Nixpkgs بسته‌بندی نشده است. اگر curl ندارید، ابتدا با `nix-shell -p curl` پوسته‌ای با آن باز کنید.

## ۴. بررسی نصب

```bash
mirava
```

خروجی مورد انتظار: `mirava cli version 0.3.3 -- Core version v0.4.6`.

## ۵. پیدا کردن میرورهای موجود

فهرست Mirava چیزی برای Nix ندارد. برای ابزارهای زبان، موارد مربوط را فهرست کنید:

```bash
curl -fsSL https://raw.githubusercontent.com/MiravaOrg/Mirava/refs/heads/main/mirrors_list.yaml -o /tmp/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (npm|PyPI|Go|Composer|Docker Registry)$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

## ۶. آزمودن دسترس‌پذیری میرور

برای یک رجیستری زبان، مثلاً npm:

```bash
mirava npm status https://YOUR-NPM-MIRROR/
```

خروجی مورد انتظار با `Status: ✅ OK` شروع می‌شود. برای یک binary cache که خودتان راه انداخته‌اید، فایل اطلاعاتش را بررسی کنید (curl دستی): `curl -fsS https://YOUR-NIX-CACHE/nix-cache-info` باید `StoreDir: /nix/store` را چاپ کند.

## ۷. آزمودن سرعت دانلود

```bash
mirava npm speed https://YOUR-NPM-MIRROR/ -p lodash -t 15
```

CLI مقدار `Speed: <n> MB/s` را چاپ می‌کند. Mirava آزمون سرعتی برای cacheهای Nix ندارد.

## ۸. بررسی وجود بسته

```bash
mirava npm package https://YOUR-NPM-MIRROR/ lodash
mirava pypi package https://YOUR-PYPI-MIRROR/simple requests
```

برای بسته‌های Nix، `nix search nixpkgs hello` تعریف بسته‌ها را جست‌وجو می‌کند؛ وجود نسخه از پیش ساخته‌شده به cacheهای شما بستگی دارد.

## ۹. پیکربندی Nix برای استفاده از یک cache (دستی)

فقط اگر یک binary cache برای Nix داخل شبکه خود دارید (Mirava هیچ‌کدام را فهرست نمی‌کند). پشتیبان بگیرید و سپس آن را در `/etc/nixos/configuration.nix` اضافه کنید:

```nix
nix.settings.substituters = [ "https://YOUR-NIX-CACHE" "https://cache.nixos.org" ];
nix.settings.trusted-public-keys = [ "your-cache-1:PUBLIC-KEY-FROM-THE-OPERATOR" "cache.nixos.org-1:6NCHdD59X431o0gWypbMrAURkbJ16ZPMQFGspcDShjY=" ];
```

```bash
sudo cp -a /etc/nixos/configuration.nix /root/configuration.nix.bak
sudo nixos-rebuild switch
```

## ۱۰. بررسی پیکربندی جدید

```bash
grep substituters /etc/nix/nix.conf
```

خروجی cache شما را اول فهرست می‌کند.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo cp -a /root/configuration.nix.bak /etc/nixos/configuration.nix
sudo nixos-rebuild switch
```

یا نسل (generation) قبلی را از منوی بوت انتخاب کنید، یا `sudo nixos-rebuild switch --rollback` را اجرا کنید.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Could not map this Linux distribution to a supported repository family.` | `check_mirrors.sh` روی NixOS | طبیعی است |
| `Could not start dynamically linked executable` | یک باینری غیر از Mirava اجرا کرده‌اید | باینری انتشار Mirava ایستا است؛ دوباره دانلودش کنید |
| `warning: ignoring untrusted substituter` | کاربر شما مورد اعتماد نیست | آن را مانند بالا در `configuration.nix` تنظیم کنید، نه در `~/.config/nix/nix.conf` |
| تغییرات `pip config` اثری ندارد | Python نصب‌شده با Nix محیط خودش را دارد | از `pip` داخل یک محیط مجازی یا `nix-shell` استفاده کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. پنج ابزار زبان کار می‌کنند چون در پوشه خانگی شما می‌نویسند. از `mirava set docker` **استفاده نکنید**؛ به جای آن `registry-mirrors` را در `virtualisation.docker.daemon.settings` تنظیم کنید.
