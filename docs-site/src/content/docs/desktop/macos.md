---
title: "macOS (Apple Silicon و Intel)"
description: "این راهنما همه Macهایی را پوشش می‌دهد که macOS 12 Monterey یا جدیدتر را با تراشه Apple (M1 به بعد) یا پردازنده Intel اجرا می‌کنند. مراحل یکسان‌اند."
---

این راهنما همه Macهایی را پوشش می‌دهد که macOS 12 Monterey یا جدیدتر را با تراشه Apple (M1 به بعد) یا پردازنده Intel اجرا می‌کنند. مراحل یکسان‌اند؛ فقط نام فایل دانلود فرق می‌کند و هر مرحله هر جا لازم باشد این را می‌گوید.

## ۱. مقدمه

Mirava فهرستی گزینش‌شده از میرورهای بسته میزبانی‌شده در ایران است، به‌علاوه یک ابزار خط فرمان به نام `mirava` که این میرورها را می‌آزماید و ابزارهای توسعه را به آن‌ها هدایت می‌کند. روی macOS، CLI **رجیستری‌های زبان** را پوشش می‌دهد: npm، pip (PyPI)، Go modules، Cargo و Composer. همچنین می‌تواند میرورهای Docker Hub را بیازماید؛ در Docker Desktop میرور را در تنظیمات خود Docker اضافه می‌کنید (مرحله ۹).

| مدیر بسته | پشتیبانی Mirava | توضیح |
| --- | --- | --- |
| Homebrew | **خیر** | در CLI یا کتابخانه هسته نیست و هیچ میرور فهرست Mirava بسته‌های Homebrew را ندارد |
| MacPorts | خیر | در CLI یا کتابخانه هسته نیست |
| App Store، `softwareupdate` | خیر | قابل پیکربندی نیست |
| npm، pip، Go، Cargo، Composer | بله | `mirava set`، `get` و `reset` |
| Docker Desktop | فقط آزمون | `mirava set docker` در `/etc/docker/daemon.json` می‌نویسد که Docker Desktop آن را نمی‌خواند |

`check_mirrors.sh` از مخزن Mirava فقط برای لینوکس است و روی macOS اجرا نمی‌شود.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | Apple Silicon (M1 به بعد) | Intel |
| --- | --- | --- |
| نسخه‌های macOS | 12 Monterey یا جدیدتر | 12 Monterey یا جدیدتر (Macهای Intel که روی macOS 11 یا قدیمی‌تر مانده‌اند نمی‌توانند اجرا کنند) |
| خروجی `uname -m` | `arm64` | `x86_64` |
| فایل انتشار | `mirava-darwin-arm64.tar.gz` | `mirava-darwin-amd64.tar.gz` |
| نسخه CLI مستندشده | mirava 0.3.3 (core v0.4.6) | mirava 0.3.3 (core v0.4.6) |

ابزار Go که mirava 0.3.3 با آن ساخته شده به macOS 12 یا جدیدتر نیاز دارد. Mac خود را در Terminal (Applications، Utilities، Terminal) بررسی کنید:

```bash
uname -m
sw_vers -productVersion
```

اگر یک Mac با Apple Silicon مقدار `x86_64` چاپ کرد، Terminal شما زیر Rosetta اجرا می‌شود: در پنجره Get Info برنامه Terminal تیک **Open using Rosetta** را بردارید.

**sudo در macOS.** حساب شما باید administrator باشد تا از `sudo` استفاده کنید، و رمز ورود شما را می‌پرسد (هنگام تایپ چیزی نمایش داده نمی‌شود). `sudo` فقط برای کپی `mirava` به `/usr/local/bin` لازم است. همه `mirava set`ها برای npm، pip، Go، Cargo و Composer را **بدون** sudo اجرا کنید، وگرنه مالک فایل‌ها root می‌شود.

## ۳. نصب Mirava CLI

نام فایل را برای Mac خود تنظیم کنید و سپس دانلود و بررسی کنید:

```bash
ARCH=$(uname -m); [ "$ARCH" = x86_64 ] && ARCH=amd64
cd /tmp
VER=v0.3.3
curl -fLO https://github.com/miravaOrg/mirava-cli/releases/download/$VER/mirava-darwin-$ARCH.tar.gz
curl -fLO https://github.com/miravaOrg/mirava-cli/releases/download/$VER/checksums.txt
grep " mirava-darwin-$ARCH.tar.gz\$" checksums.txt | shasum -a 256 -c
```

خروجی مورد انتظار (نمونه Apple Silicon؛ Intel مقدار `amd64` را چاپ می‌کند):

```
mirava-darwin-arm64.tar.gz: OK
```

اگر `FAILED` نوشت، فایل را حذف و دوباره دانلود کنید. سپس نصب کنید:

```bash
tar -xzf mirava-darwin-$ARCH.tar.gz
sudo mkdir -p /usr/local/bin
sudo install -m 0755 mirava /usr/local/bin/mirava
sudo xattr -d com.apple.quarantine /usr/local/bin/mirava 2>/dev/null || true
```

خط آخر پرچم قرنطینه Gatekeeper را در صورت وجود برمی‌دارد (فایل‌هایی که با `curl` دریافت می‌شوند معمولاً این پرچم را ندارند). `/usr/local/bin` در `PATH` پیش‌فرض zsh در macOS هست. اگر بعداً `mirava` پیدا نشد، `echo 'export PATH="/usr/local/bin:$PATH"' >> ~/.zprofile` را اجرا کنید و پنجره جدیدی از Terminal باز کنید.

**جایگزین‌ها:** با Node.js 18 به بعد، `npm install -g mirava-cli` همان نسخه را نصب می‌کند. با Go، `go install github.com/miravaOrg/mirava-cli@latest` آن را به نام `~/go/bin/mirava-cli` نصب می‌کند (به نام متفاوت توجه کنید).

## ۴. بررسی نصب

```bash
command -v mirava
file /usr/local/bin/mirava
mirava
```

انتظار: مسیر `/usr/local/bin/mirava`؛ `file` مقدار `Mach-O 64-bit executable arm64` (یا روی Intel `x86_64`) را گزارش می‌دهد؛ خط اولی که `mirava` چاپ می‌کند:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

اگر macOS گفت mirava باز نمی‌شود چون توسعه‌دهنده قابل تأیید نیست، System Settings (در Monterey: System Preferences) را باز کنید، به Privacy & Security بروید، کنار پیام مربوط به mirava روی **Allow Anyway** کلیک کنید و دوباره اجرا کنید.

## ۵. پیدا کردن میرورهای موجود

```bash
curl -fsSL https://raw.githubusercontent.com/MiravaOrg/Mirava/main/mirrors_list.yaml -o /tmp/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - PyPI$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

برای ابزارهای دیگر به جای `PyPI` بنویسید `npm`، `Go`، `Composer` یا `Docker Registry` (فهرست هیچ میرور Cargo ندارد). هر خط نام میرور و نشانی پایه آن را نشان می‌دهد. آن نشانی را در Safari باز کنید: بیشتر میرورها نشانی دقیق رجیستری هر ابزار را نشان می‌دهند که اغلب یک زیرمسیر مانند `/pypi/simple` است. همین فهرست در [miravaorg.ir](https://miravaorg.ir) هم هست.

## ۶. آزمودن دسترس‌پذیری میرور

```bash
MIRROR=https://YOUR-PYPI-MIRROR/simple
mirava pypi status "$MIRROR"
mirava npm status https://YOUR-NPM-MIRROR/
mirava go status https://YOUR-GO-PROXY/
mirava composer status https://YOUR-COMPOSER-MIRROR/
mirava docker status https://YOUR-DOCKER-MIRROR/
```

میرور سالم `Status: ✅ OK` چاپ می‌کند و با کد ۰ خارج می‌شود (`echo $?` کد خروج را نشان می‌دهد). میرور خراب خطی که با `Error:` شروع می‌شود چاپ می‌کند، مانند `Error: request to https://example.invalid/ failed: invalid mirror`، و با کد ۱ خارج می‌شود. اگر DNS شما قابل اعتماد نیست `--dns` یا `--dns 1.1.1.1` را اضافه کنید؛ اگر به پروکسی نیاز دارید `HTTPS_PROXY` را تنظیم کنید.

## ۷. آزمودن سرعت دانلود

```bash
mirava pypi speed "$MIRROR"
mirava npm speed https://YOUR-NPM-MIRROR/ -p lodash -t 20
```

آزمون به‌طور پیش‌فرض ۱۰ ثانیه دانلود می‌کند (`-t` تعداد ثانیه‌ها را تعیین می‌کند) و `Speed: <n> MB/s` را چاپ می‌کند. دو یا سه میرور را امتحان کنید و سریع‌ترین را نگه دارید.

## ۸. بررسی وجود بسته

```bash
mirava pypi package "$MIRROR" requests
mirava npm package https://YOUR-NPM-MIRROR/ react
mirava docker package https://YOUR-DOCKER-MIRROR/ library/nginx
```

خروجی `Status: ✅ EXISTS` یا `Status: ❌ NOT FOUND` را نشان می‌دهد. نبودن بسته یک نتیجه عادی است، نه خطا.

## ۹. پیکربندی ابزارها برای استفاده از میرور

### ۹.۱ ابتدا پشتیبان بگیرید

```bash
for t in npm pypi go cargo composer; do echo "== $t =="; mirava get $t 2>&1; done > ~/mirava-before.txt
cat ~/mirava-before.txt
```

ابزارهایی که نصب نکرده‌اید خطا نشان می‌دهند؛ مشکلی نیست.

### ۹.۲ ابزارهای زبان (بدون sudo)

```bash
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY/
mirava set cargo https://YOUR-CARGO-SPARSE-INDEX/
mirava set composer https://YOUR-COMPOSER-MIRROR/
```

هر `set` ابتدا میرور را بررسی می‌کند و اگر بررسی شکست بخورد چیزی را تغییر نمی‌دهد؛ `--force` بررسی را رد می‌کند. محل ذخیره هر تنظیم: npm در `~/.npmrc`؛ pip در `pip.conf` کاربری شما (`pip3 config debug` فایل را نشان می‌دهد)؛ Go در `~/Library/Application Support/go/env`؛ Cargo در `~/.cargo/config.toml`؛ Composer در `~/.composer/config.json`.

macOS فقط `pip3` دارد (از Xcode Command Line Tools، python.org یا Homebrew)؛ mirava ابتدا `pip` و سپس `pip3` را امتحان می‌کند، پس این کار می‌کند. npm، Go و Python نصب‌شده با Homebrew در `/opt/homebrew/bin` (Apple Silicon) یا `/usr/local/bin` (Intel) قرار دارند؛ mirava هر کدام را که اول در `PATH` باشد فراخوانی می‌کند.

### ۹.۳ Homebrew

پشتیبانی نمی‌شود. هیچ میرور فهرست Mirava بسته‌های Homebrew یا Homebrew API را ارائه نمی‌دهد، پس `HOMEBREW_BOTTLE_DOMAIN` یا `HOMEBREW_API_DOMAIN` را روی یک میرور Mirava تنظیم نکنید.

### ۹.۴ Docker Desktop (دستی)

از `sudo mirava set docker` با Docker Desktop استفاده نکنید: در `/etc/docker/daemon.json` می‌نویسد که Docker Desktop آن را نادیده می‌گیرد، و پیام `Note: could not reload docker automatically` را چاپ می‌کند چون macOS دستور `systemctl` ندارد. به جای آن:

1. Docker Desktop را باز کنید و به Settings، Docker Engine بروید.
2. JSON را برای پشتیبان در جای امنی کپی کنید.
3. `"registry-mirrors": ["https://YOUR-DOCKER-MIRROR"]` را داخل آکولادهای بیرونی اضافه کنید (در صورت نیاز با یک ویرگول پیش از آن).
4. روی **Apply & restart** کلیک کنید.

Docker Desktop این را در `~/.docker/daemon.json` ذخیره می‌کند. میرورها فقط ایمیج‌های Docker Hub را سریع‌تر می‌کنند.

## ۱۰. بررسی پیکربندی جدید

```bash
for t in npm pypi go cargo composer; do echo "== $t =="; mirava get $t; done
npm view react version
```

دستورهای `get` نشانی در حال استفاده را نشان می‌دهند؛ `npm view` ثابت می‌کند npm فراداده را از طریق میرور می‌خواند. برای Docker: `docker info | grep -A2 "Registry Mirrors"`.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
mirava reset npm
mirava reset pypi
mirava reset go
mirava reset cargo
mirava reset composer
```

با `~/mirava-before.txt` مقایسه کنید و هر رجیستری سفارشی که پیش از Mirava داشتید را برگردانید. برای Docker Desktop، JSON ذخیره‌شده را در Settings، Docker Engine بچسبانید و Apply & restart را بزنید. اگر اشتباهاً `sudo mirava set docker` را اجرا کرده‌اید، آن را با `sudo mirava reset docker` برگردانید.

برای حذف CLI: `sudo rm /usr/local/bin/mirava` (یا `npm uninstall -g mirava-cli`).

## ۱۲. رفع اشکال

| نشانه | علت | راه‌حل |
| --- | --- | --- |
| `zsh: command not found: mirava` | `/usr/local/bin` در `PATH` نیست | آن را به `~/.zprofile` اضافه کنید (مرحله ۳) و پنجره جدیدی باز کنید |
| «cannot be opened because the developer cannot be verified» | Gatekeeper | Privacy & Security و Allow Anyway، یا خط `xattr` در مرحله ۳ |
| `zsh: bad CPU type in executable` | فایل نامناسب برای تراشه شما | فایلی را دانلود کنید که با `uname -m` می‌خواند |
| فوراً خارج می‌شود یا خطاهای `dyld` | macOS 11 یا قدیمی‌تر | به macOS 12 یا جدیدتر ارتقا دهید |
| `Permission denied` روی `~/.npmrc` یا `~/.cargo` | یک `sudo mirava set` قبلی | `sudo chown -R "$(whoami)" ~/.npmrc ~/.cargo ~/.config` و سپس بدون sudo دوباره اجرا کنید |
| `set pypi` پیپ را پیدا نمی‌کند | Python نصب نیست | `xcode-select --install` را اجرا کنید یا Python را از python.org نصب کنید |
| `Error: ... failed: invalid mirror` | مسیر رجیستری اشتباه یا میرور از کار افتاده | نشانی دقیق را از صفحه میرور به‌کار ببرید؛ میرور دیگری امتحان کنید |
| `Note: could not reload docker automatically` | `set docker` روی macOS اجرا شده | طبیعی است؛ از تنظیمات Docker Desktop استفاده کنید (۹.۴) |
| `set ubuntu`، `debian` یا `pacman` شکست می‌خورند | دستورهای مخصوص لینوکس | برای macOS کاربرد ندارند |
| یک `mirava` دیگر اجرا می‌شود | `pip install mirava-tui` دستور `mirava` خودش را نصب می‌کند | `which -a mirava`؛ نسخه‌ای را که نمی‌خواهید حذف یا تغییر نام دهید |
| `brew` همچنان کند است | Homebrew پشتیبانی نمی‌شود | هیچ میرور Mirava برای Homebrew وجود ندارد |

صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» هر `set`، `get` و `reset` را با جزئیات بیشتر توضیح می‌دهد.

*خروجی‌های مورد انتظار از کد منبع mirava 0.3.3 گرفته شده‌اند. دستورها برای این راهنما روی یک Mac واقعی اجرا نشده‌اند.*
