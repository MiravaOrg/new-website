---
title: "FreeBSD"
description: "Mirava فهرستی گزینش‌شده از میرورهای بسته میزبانی‌شده در ایران است، به‌علاوه یک ابزار خط فرمان به نام mirava که این میرورها را می‌آزماید و ابزارهای توسعه را به…"
---

## ۱. مقدمه

Mirava فهرستی گزینش‌شده از میرورهای بسته میزبانی‌شده در ایران است، به‌علاوه یک ابزار خط فرمان به نام mirava که این میرورها را می‌آزماید و ابزارهای توسعه را به آن‌ها هدایت می‌کند.

**FreeBSD سکوی رسمی پشتیبانی‌شده نیست.** باینری انتشار برای FreeBSD وجود ندارد و پروژه نامی از FreeBSD نمی‌برد. آنچه برای این راهنما تأیید شد: mirava 0.3.3 برای freebsd/amd64 و freebsd/arm64 بدون خطا به‌صورت باینری ایستا کامپایل می‌شود. روی یک سیستم FreeBSD واقعی **اجرا نشده**، پس آن را «از کد منبع ساخته می‌شود و احتمالاً کار می‌کند» در نظر بگیرید.

| مدیر بسته | پشتیبانی Mirava | توضیح |
| --- | --- | --- |
| pkg (بسته‌های باینری) | **خیر** (فقط دستی) | CLI دستوری برای pkg ندارد. چهار میرور در فهرست Mirava برچسب FreeBSD دارند؛ اگر یکی درخت pkg را داشته باشد می‌توانید pkg را دستی به آن هدایت کنید (بخش ۹.۲). |
| درخت Ports (git / portsnap) | خیر | در CLI نیست. |
| freebsd-update | خیر | در CLI نیست. |
| npm، pip، Go، Cargo، Composer | انتظار می‌رود کار کند | کد `mirava set` برای این ابزارها فقط با فایل‌ها و دستورها کار می‌کند و بررسی مخصوص لینوکس ندارد. |
| Docker | خیر | `mirava set docker` اجرا نمی‌شود: «docker daemon config can only be set on Linux or macOS». |

اسکریپت `check_mirrors.sh` فقط برای لینوکس است.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | مقدار |
| --- | --- |
| نسخه‌های FreeBSD | 13.x، 14.x و 15.x که هدف ابزار Go 1.26 هستند؛ نسخه‌های قدیمی‌تر را Go پشتیبانی نمی‌کند |
| معماری‌ها | amd64 و arm64 (aarch64) بدون خطا ساخته می‌شوند |
| روش دریافت mirava | ساخت از کد منبع با Go (باینری انتشار ندارد) |
| نسخه CLI مستندشده | mirava 0.3.3 (core v0.4.6) |

سیستم خود را بررسی کنید:

```sh
freebsd-version
uname -m
```

انتظار: نسخه‌ای مانند `14.3-RELEASE` و `amd64` یا `arm64`.

**root در FreeBSD.** تغییرات سیستمی (نصب بسته‌ها، ویرایش `/usr/local/etc/pkg`) به root نیاز دارند. از `su -` استفاده کنید (حساب شما باید در گروه `wheel` باشد)، یا اگر `doas` / `sudo` را نصب کرده‌اید از آن‌ها. ساخت mirava و اجرای `mirava set` برای npm، pip، Go، Cargo و Composer باید با کاربر عادی انجام شود، نه root.

## ۳. نصب Mirava CLI (ساخت از کد منبع)

Go و git را با root نصب کنید:

```sh
su -
pkg install -y go git
exit
```

سپس با کاربر عادی:

```sh
go version
go install github.com/miravaOrg/mirava-cli@latest
```

mirava-cli به Go 1.26.3 نیاز دارد. اگر Go بسته‌بندی‌شده قدیمی‌تر باشد، Go بار اول ابزار مناسب را خودش (از proxy.golang.org) دانلود می‌کند؛ این کار به اینترنت نیاز دارد و یک دقیقه طول می‌کشد. باینری به نام `~/go/bin/mirava-cli` نصب می‌شود. نام معمول را به آن بدهید:

```sh
su -
install -m 0755 /home/YOUR-USER/go/bin/mirava-cli /usr/local/bin/mirava
exit
```

(به جای `YOUR-USER` نام کاربری خود را بگذارید. بدون root از `mkdir -p ~/bin` و `cp ~/go/bin/mirava-cli ~/bin/mirava` استفاده کنید و سپس `~/bin` را در پروفایل پوسته خود به `PATH` اضافه کنید.)

اگر اتصال به proxy.golang.org کند است، برای ساخت می‌توانید از یک میرور Go در فهرست Mirava استفاده کنید: `env GOPROXY=https://YOUR-GO-PROXY/,direct go install github.com/miravaOrg/mirava-cli@latest`.

## ۴. بررسی نصب

```sh
which mirava
file /usr/local/bin/mirava
mirava
```

انتظار: `/usr/local/bin/mirava`؛ `file` یک فایل اجرایی ELF 64-bit FreeBSD با لینک ایستا گزارش می‌دهد؛ خط اول mirava:

```
mirava cli version 0.3.3 -- Core version v0.4.6
```

اگر از یک commit جدیدتر ساخته‌اید، شماره نسخه‌ها ممکن است بالاتر باشد.

## ۵. پیدا کردن میرورهای موجود

```sh
fetch -o /tmp/mirrors_list.yaml https://raw.githubusercontent.com/MiravaOrg/Mirava/main/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - FreeBSD$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

خروجی مورد انتظار (فهرست تا دسامبر ۲۰۲۶):

```
MobinHost Full -> https://mirror.mobinhost.com
0-1 Cloud Mirror -> https://mirror.0-1.cloud
MIT -> https://mirrors.mit.edu
Sefroyek Pardaz (.ir) -> https://mirror.0-1.ir
```

این‌ها نشانی‌های پایه هستند. هر کدام را در مرورگر باز کنید تا پوشه FreeBSD آن را پیدا کنید. بسیاری از میرورهای FreeBSD فقط تصاویر انتشار (فایل‌های ISO و مجموعه‌های توزیع) را دارند، نه مخزن pkg را. برای ابزارهای زبان، در خط awk به جای `FreeBSD` بنویسید `PyPI`، `npm`، `Go` یا `Composer`.

## ۶. آزمودن دسترس‌پذیری میرور

CLI بررسی‌کننده‌ای برای FreeBSD ندارد. درخت pkg را خودتان بررسی کنید. ابتدا ABI خود را پیدا کنید:

```sh
pkg config abi
```

انتظار: چیزی مانند `FreeBSD:14:amd64`. سپس بیازمایید که آیا یک میرور بسته‌های آن را دارد (پوشه را با آنچه در بخش ۵ پیدا کردید جایگزین کنید):

```sh
ABI=$(pkg config abi)
MIRROR=https://YOUR-FREEBSD-MIRROR/FreeBSD/pkg
fetch -o /dev/null "$MIRROR/$ABI/quarterly/meta.conf" && echo "pkg tree OK"
```

اگر `fetch` پیام `Not Found` داد، این میرور مخزن pkg برای سیستم شما ندارد: همچنان از سرورهای رسمی pkg استفاده کنید.

برای رجیستری‌های زبان از CLI استفاده کنید:

```sh
mirava pypi status https://YOUR-PYPI-MIRROR/simple
mirava npm status https://YOUR-NPM-MIRROR/
mirava go status https://YOUR-GO-PROXY/
mirava cargo status https://YOUR-CARGO-INDEX/
```

شکست پیام `Error: ...` را چاپ می‌کند و با کد ۱ خارج می‌شود.

## ۷. آزمودن سرعت دانلود

میرور pkg (فهرست بسته‌ها را دانلود و زمان‌سنجی می‌کند):

```sh
time fetch -o /dev/null "$MIRROR/$ABI/quarterly/packagesite.pkg"
```

`fetch` در پایان اندازه و سرعت را چاپ می‌کند. رجیستری‌های زبان: `mirava pypi speed https://YOUR-PYPI-MIRROR/simple` (به‌طور پیش‌فرض ۱۰ ثانیه؛ با `-t` تغییر دهید).

## ۸. بررسی وجود بسته

pkg ابزاری برای بررسی یک بسته روی میرور راه دور ندارد؛ پس از تغییر (بخش ۹.۲) از `pkg search NAME` استفاده کنید. پیش از تغییر، تازه بودن فهرست را بررسی کنید:

```sh
fetch -v -o /dev/null "$MIRROR/$ABI/quarterly/packagesite.pkg" 2>&1 | grep -i modified
```

تاریخ قدیمی یعنی میرور به‌روز نیست.

رجیستری‌های زبان: `mirava npm package https://YOUR-NPM-MIRROR/ express`، `mirava pypi package https://YOUR-PYPI-MIRROR/simple requests`.

## ۹. پیکربندی مدیرهای بسته

### ۹.۱ پشتیبان‌گیری

```sh
su -
mkdir -p /root/pkg-backup
cp -a /etc/pkg /root/pkg-backup/etc-pkg
[ -d /usr/local/etc/pkg ] && cp -a /usr/local/etc/pkg /root/pkg-backup/usr-local-etc-pkg
pkg -vv | sed -n '/^Repositories:/,$p'
```

دستور آخر مخازن فعلی و نام‌هایشان را فهرست می‌کند. نام مخزن اصلی ports را یادداشت کنید (در 13 و 14 برابر `FreeBSD`؛ در 15 ممکن است نام دیگری مانند `FreeBSD-ports` داشته باشد).

### ۹.۲ هدایت pkg به یک میرور (دستی، با root)

هرگز `/etc/pkg/FreeBSD.conf` را ویرایش نکنید (به‌روزرسانی‌های سیستم آن را بازنویسی می‌کنند). به جای آن یک فایل جایگزین با همان نام مخزن بسازید:

```sh
mkdir -p /usr/local/etc/pkg/repos
cat > /usr/local/etc/pkg/repos/FreeBSD.conf <<'EOF'
FreeBSD: {
  url: "https://YOUR-FREEBSD-MIRROR/FreeBSD/pkg/${ABI}/quarterly",
  mirror_type: "none",
  signature_type: "fingerprints",
  fingerprints: "/usr/share/keys/pkg",
  enabled: yes
}
EOF
pkg update -f
```

اگر نام مخزن شما چیزی غیر از `FreeBSD` است (بخش ۹.۱)، همان نام را در خط اول بگذارید. اگر از شاخه `latest` استفاده می‌کنید، آن را به جای `quarterly` بنویسید. `signature_type` و `fingerprints` را نگه دارید: باعث می‌شوند pkg امضای رسمی FreeBSD را بررسی کند تا میرور نتواند بسته‌های دست‌کاری‌شده جا بزند.

انتظار: `pkg update -f` پیام `Updating FreeBSD repository catalogue...` را چاپ می‌کند، `meta.conf` و `packagesite` را دریافت می‌کند و با `FreeBSD repository is up to date` تمام می‌شود.

### ۹.۳ ابزارهای زبان (کاربر عادی)

```sh
for t in npm pypi go cargo composer; do echo "== $t =="; mirava get $t 2>&1; done > ~/mirava-before.txt
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY/
mirava set cargo https://YOUR-CARGO-INDEX/
mirava set composer https://YOUR-COMPOSER-MIRROR/
```

(حلقه `for` نحو sh است؛ اگر پوسته شما csh یا tcsh است، ابتدا `sh` را تایپ کنید.) این دستورها `~/.npmrc`، پیکربندی pip (از طریق pip یا pip3؛ ابتدا یک بسته `pyXY-pip` نصب کنید)، فایل env مربوط به Go در `~/.config/go/env`، `~/.cargo/config.toml` و پیکربندی سراسری Composer را می‌نویسند.

## ۱۰. بررسی پیکربندی جدید

```sh
pkg -vv | sed -n '/^Repositories:/,$p'
pkg search -e nginx
```

`url` مخزن اکنون باید میرور شما را نشان دهد و جست‌وجو باید نتیجه برگرداند. برای ابزارهای زبان: `mirava get npm` (و بقیه) نشانی جدید را چاپ می‌کنند.

## ۱۱. بازگرداندن پیکربندی اصلی

```sh
su -
rm /usr/local/etc/pkg/repos/FreeBSD.conf
[ -d /root/pkg-backup/usr-local-etc-pkg ] && cp -a /root/pkg-backup/usr-local-etc-pkg/. /usr/local/etc/pkg/
pkg update -f
exit
```

ابزارهای زبان، با کاربر خودتان: `mirava reset npm`، `mirava reset pypi`، `mirava reset go`، `mirava reset cargo`، `mirava reset composer`.

حذف CLI: `rm /usr/local/bin/mirava` (با root) و `rm ~/go/bin/mirava-cli`.

## ۱۲. رفع اشکال

| نشانه | علت | راه‌حل |
| --- | --- | --- |
| `go: downloading go1.26.3 ...` و سپس خطای شبکه | دانلود ابزار Go مسدود است | از یک میرور Go به‌عنوان `GOPROXY` استفاده کنید (بخش ۳) یا بسته go جدیدتری نصب کنید. |
| `go install` می‌گوید به go جدیدتر نیاز دارد و `GOTOOLCHAIN=local` | دانلود خودکار ابزار غیرفعال است | با `GOTOOLCHAIN=auto` اجرا کنید. |
| `mirava: Command not found` (csh/tcsh) | جدول hash پوسته | `rehash` را اجرا کنید یا پوسته جدیدی باز کنید. |
| `fetch: ... Not Found` | میرور درخت pkg برای ABI شما ندارد | میرور دیگری به‌کار ببرید یا روی سرورهای رسمی بمانید. |
| `pkg: No signature found` / عدم تطابق امضا | میرور همگام نیست یا مسیر اشتباه است | پیکربندی اصلی را برگردانید (بخش ۱۱)؛ هرگز `signature_type` را `none` نکنید. |
| pkg نمی‌تواند `meta.conf` یا `packagesite` را دریافت کند | مسیر `url` اشتباه است (ABI یا شاخه وجود ندارد) | `url` را با آنچه مرورگر نشان می‌دهد دوباره مقایسه کنید. |
| هم مخزن جایگزین و هم مخزن پیش‌فرض استفاده می‌شوند | نام مخزن در فایل جایگزین با پیش‌فرض فرق دارد | دقیقاً نامی را که `pkg -vv` نشان می‌دهد به‌کار ببرید. |
| `set docker` شکست می‌خورد | روی FreeBSD پشتیبانی نمی‌شود | طبیعی است. |
| `set ubuntu` / `debian` / `pacman` شکست می‌خورند | دستورهای مخصوص لینوکس | کاربرد ندارند. |

*ساخت FreeBSD به‌صورت cross-compile انجام و بررسی شد، نه اجرا. دستورهای pkg از مستندات خود FreeBSD پیروی می‌کنند و برای این راهنما روی این میرورها اجرا نشده‌اند.*

صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» هر `set`، `get` و `reset` را با جزئیات بیشتر توضیح می‌دهد.
