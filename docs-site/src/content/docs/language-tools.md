---
title: "ابزارهای زبان و کانتینر"
description: "npm، pip، ماژول‌های Go، Cargo، Composer و Docker روی هر سیستمی که mirava CLI اجرا شود به یک شکل تغییر داده می‌شوند."
---

npm، pip، ماژول‌های Go، Cargo، Composer و Docker روی هر سیستمی که mirava CLI اجرا شود به یک شکل تغییر داده می‌شوند. این صفحه تنها جایی است که آن‌ها را توضیح می‌دهد. راهنماهای سیستم‌عامل به اینجا ارجاع می‌دهند و فقط تفاوت‌های همان سیستم را اضافه می‌کنند.

## ۱. هر دستور چه چیزی را تغییر می‌دهد

هر `set` ابتدا `status` را روی میرور اجرا می‌کند و اگر شکست بخورد متوقف می‌شود، مگر اینکه `--force` را اضافه کنید.

| ابزار | آزمودن | تغییر | `set` چه چیزی را تغییر می‌دهد | نمایش | بازگردانی با `reset` |
| --- | --- | --- | --- | --- | --- |
| npm | `mirava npm status <url>` | `mirava set npm <url>` | دستور `npm config set registry <url>` را اجرا می‌کند (فایل `~/.npmrc` شما) | `mirava get npm` | دستور `npm config delete registry` را اجرا می‌کند |
| pip (PyPI) | `mirava pypi status <url>` | `mirava set pypi <url>` | دستور `pip config set global.index-url <url>` را اجرا می‌کند و در نبود آن از `pip3` استفاده می‌کند | `mirava get pypi` | دستور `pip config unset global.index-url` را اجرا می‌کند |
| ماژول‌های Go | `mirava go status <url>` | `mirava set go <url>` | دستور `go env -w GOPROXY=<url>` را اجرا می‌کند | `mirava get go` | مقدار `GOPROXY=https://proxy.golang.org,direct` را تنظیم می‌کند |
| Cargo | `mirava cargo status <url>` | `mirava set cargo <url>` | بخش‌های `[source.crates-io] replace-with = "mirava"` و `[source.mirava] registry = "sparse+<url>"` را به `~/.cargo/config.toml` اضافه می‌کند | `mirava get cargo` | آن بخش‌ها را حذف می‌کند؛ اگر فایل خالی شود آن را پاک می‌کند |
| Composer | `mirava composer status <url>` | `mirava set composer <url>` | `packagist.org` را غیرفعال می‌کند و مخزنی به نام `mirava` در پیکربندی سراسری Composer اضافه می‌کند | `mirava get composer` | مخزن `mirava` را حذف و packagist را دوباره فعال می‌کند |
| Docker | `mirava docker status <url>` | `sudo mirava set docker <url>` | نشانی را به `registry-mirrors` در `/etc/docker/daemon.json` اضافه می‌کند، کلیدهای دیگر را نگه می‌دارد و `systemctl reload docker` را اجرا می‌کند | `mirava get docker` | **کل** کلید `registry-mirrors` را حذف می‌کند، حتی مواردی که خودتان اضافه کرده‌اید |

دو نکته مهم است:

- **نشانی‌های PyPI** می‌توانند با `/simple` تمام شوند یا نه؛ CLI فقط وقتی `/simple/` را اضافه می‌کند که وجود نداشته باشد.
- **دستور `set docker`** در عمل فقط روی لینوکس کار می‌کند. روی ویندوز اجرا نمی‌شود و روی macOS در `/etc/docker/daemon.json` می‌نویسد که Docker Desktop آن را نمی‌خواند. Docker Desktop را از مسیر Settings، Docker Engine پیکربندی کنید (راهنماهای ویندوز و macOS را ببینید).

## ۲. پیدا کردن میرور برای ابزارتان

فهرست میرورها برای هر مورد، ابزارهایی را که ارائه می‌دهد برچسب زده است. روی لینوکس، macOS یا FreeBSD:

```bash
curl -fsSL https://raw.githubusercontent.com/MiravaOrg/Mirava/main/mirrors_list.yaml -o /tmp/mirrors_list.yaml
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - PyPI$/{print n" -> "u}' /tmp/mirrors_list.yaml
```

به جای `PyPI` یکی از `npm`، `Go`، `Composer` یا `Docker Registry` (برچسبی که میرورهای Docker دارند) را بگذارید. فهرست تا دسامبر ۲۰۲۶ **هیچ میرور Cargo ندارد**، پس `mirava set cargo` به یک sparse index برای crates.io نیاز دارد که باید از جای دیگری پیدا کنید. کاربران ویندوز: نسخه PowerShell در راهنماهای ویندوز آمده است.

هر خط نام یک میرور و نشانی پایه آن را نشان می‌دهد. نشانی رجیستری برای هر ابزار معمولاً یک زیرمسیر است (مثلاً `/pypi/simple` یا `/npm/`). نشانی پایه را در مرورگر باز کنید: بیشتر میرورها صفحه‌ای دارند که نشانی دقیق هر ابزار را نشان می‌دهد. همین فهرست در [miravaorg.ir](https://miravaorg.ir) هم هست.

## ۳. پیش از تغییر، بیازمایید

```bash
mirava pypi status https://YOUR-PYPI-MIRROR/simple
mirava pypi package https://YOUR-PYPI-MIRROR/simple requests
mirava pypi speed https://YOUR-PYPI-MIRROR/simple -t 15
```

همین سه زیردستور برای همه ابزارها وجود دارد، مثلاً `mirava npm package <url> lodash` یا `mirava docker package <url> library/nginx`.

`status` چهار خط چاپ می‌کند:

```
Status: ✅ OK
URL: https://registry.npmmirror.com
Test Path: https://registry.npmmirror.com/-/v1/search?text=...
Status Code: 200
```

`package` عبارت `Status: ✅ EXISTS` یا `Status: ❌ NOT FOUND` و سپس `URL`، `Package` و `Version` را چاپ می‌کند. نبودن یک بسته نتیجه‌ای عادی است، نه خطا.

`speed` مقادیر `Speed: <n> MB/s`، `URL`، `Package`، `Timeout: <n> seconds` و `Download Size: <n> MB` را چاپ می‌کند. بازه پیش‌فرض ۱۰ ثانیه است و با `-t` تغییر می‌کند. سرعت بر حسب مگابایت بر ثانیه است، در حالی که `check_mirrors.sh` مگابیت بر ثانیه (Mbps) گزارش می‌دهد؛ هر ۱ MB/s تقریباً ۸ Mbps است.

هر خطا عبارت `Error: ...` را در stderr چاپ می‌کند و با کد ۱ خارج می‌شود، پس اسکریپت‌ها می‌توانند `$?` را بررسی کنند.

## ۴. پشتیبان‌گیری، تغییر، بررسی

ابتدا تنظیمات فعلی را ذخیره کنید. ابزارهایی که نصب نکرده‌اید خطا چاپ می‌کنند؛ اشکالی ندارد.

```bash
for t in npm pypi go cargo composer; do echo "== $t =="; mirava get $t 2>&1; done > ~/mirava-before.txt
```

ابزارهایی را که استفاده می‌کنید تغییر دهید. این دستورها را با کاربر عادی و **بدون sudo** اجرا کنید، وگرنه تغییر در پیکربندی root اعمال می‌شود نه شما. Docker استثناست و به root نیاز دارد:

```bash
mirava set npm https://YOUR-NPM-MIRROR/
mirava set pypi https://YOUR-PYPI-MIRROR/simple
mirava set go https://YOUR-GO-PROXY
mirava set cargo https://YOUR-CARGO-SPARSE-INDEX
mirava set composer https://YOUR-PACKAGIST-MIRROR
sudo mirava set docker https://YOUR-DOCKER-MIRROR
```

اگر `sudo` خطای `mirava: command not found` داد (Fedora، RHEL، Rocky، AlmaLinux، openSUSE)، از `sudo "$(command -v mirava)" set docker ...` استفاده کنید.

بررسی:

```bash
for t in npm pypi go cargo composer docker; do echo "== $t =="; mirava get $t; done
npm view lodash version
```

دستورهای `get` نشانی در حال استفاده را چاپ می‌کنند. یک نصب یا جست‌وجوی واقعی (مثل `npm view`، `pip download requests --no-deps -d /tmp` یا `go list -m golang.org/x/text@latest`) ثابت می‌کند که ابزار واقعاً از میرور استفاده می‌کند. برای Docker، دستور `docker info` میرور را زیر `Registry Mirrors` نشان می‌دهد.

## ۵. بازگرداندن تنظیمات اصلی

```bash
mirava reset npm
mirava reset pypi
mirava reset go
mirava reset cargo
mirava reset composer
sudo mirava reset docker
```

هر `reset` تنظیم Mirava را حذف می‌کند تا ابزار به رجیستری رسمی خود برگردد. با `~/mirava-before.txt` مقایسه کنید: اگر پیش از Mirava از رجیستری سفارشی (مثلاً رجیستری سازمان) استفاده می‌کردید، آن را با دستور خود ابزار دوباره تنظیم کنید، مثلاً `npm config set registry YOUR-OLD-URL`. به یاد داشته باشید که `reset docker` همه موارد `registry-mirrors` را حذف می‌کند، نه فقط مورد Mirava را.

## ۶. محل ذخیره تنظیمات در هر سیستم

| ابزار | لینوکس و FreeBSD | macOS | ویندوز |
| --- | --- | --- | --- |
| npm | `~/.npmrc` | `~/.npmrc` | `%USERPROFILE%\.npmrc` |
| pip | `~/.config/pip/pip.conf` | فایل `pip.conf` کاربر (`pip3 config debug` مسیرش را نشان می‌دهد) | `%APPDATA%\pip\pip.ini` |
| Go | `~/.config/go/env` | `~/Library/Application Support/go/env` | `%APPDATA%\go\env` |
| Cargo | `~/.cargo/config.toml` | `~/.cargo/config.toml` | `%USERPROFILE%\.cargo\config.toml` |
| Composer | `~/.config/composer/config.json` (یا `~/.composer`) | `~/.composer/config.json` | `%APPDATA%\Composer\config.json` |
| Docker | `/etc/docker/daemon.json` (با mirava، فقط لینوکس) | Docker Desktop، بخش Settings، Docker Engine | تنظیمات Docker Desktop، یا `C:\ProgramData\docker\config\daemon.json` در Windows Server |

## ۷. نکته‌های مخصوص هر سیستم

| سیستم | چه چیزی فرق دارد |
| --- | --- |
| Ubuntu 23.04 به بعد، Debian 12 به بعد | `pip install` سراسری مسدود است (PEP 668). `pip config` همچنان کار می‌کند و index داخل محیط‌های مجازی اعمال می‌شود. Debian فقط `pip3` دارد (بسته `python3-pip`)؛ CLI ابتدا `pip` و سپس `pip3` را امتحان می‌کند. |
| Fedora، RHEL، Rocky، AlmaLinux | برای Docker از `sudo "$(command -v mirava)"` استفاده کنید. `set docker` فقط Docker Engine را پیکربندی می‌کند. Podman فایل `/etc/containers/registries.conf` را می‌خواند و Mirava آن را پیکربندی نمی‌کند. RHEL به‌طور پیش‌فرض Podman دارد، نه Docker. |
| openSUSE | اگر sudo برنامه mirava را پیدا نکرد، از `sudo "$(command -v mirava)"` استفاده کنید. |
| Alpine و Gentoo با OpenRC | پس از `set docker`، CLI پیام `Note: could not reload docker automatically ...` را چاپ می‌کند؛ با `rc-service docker restart` اعمالش کنید. در Alpine با کاربر root، `sudo` را حذف کنید. |
| NixOS | پنج ابزار زبان در پوشه خانه شما می‌نویسند که NixOS مدیریتش نمی‌کند، پس کار می‌کنند. از `mirava set docker` **استفاده نکنید**: فایل `/etc/docker/daemon.json` از `virtualisation.docker.daemon.settings` ساخته می‌شود، پس `registry-mirrors` را آنجا تنظیم کنید. |
| بردهای ARM | همه‌چیز مانند x86\_64 کار می‌کند. میرورهای Docker image چندمعماری ارائه می‌دهند، پس اگر image نسخه ARM داشته باشد دریافت آن کار می‌کند. |
| macOS، ویندوز | Docker Desktop در پنجره تنظیمات خودش پیکربندی می‌شود؛ راهنمای همان سیستم را ببینید. |
| FreeBSD | انتظار می‌رود ابزارهای زبان کار کنند؛ `set docker` اجرا نمی‌شود. |

## ۸. بررسی DNS و خطاهای رایج

برای حل نام میرور از طریق resolver سیستم، Cloudflare، Google و Quad9، به هر آزمون `--dns` اضافه کنید، یا `--dns 1.1.1.1` را برای امتحان یک resolver به‌کار ببرید. اگر resolverها نشانی‌های متفاوتی برگردانند، CLI هشدار ناهمخوانی چاپ می‌کند که معمولاً نشانه فیلترینگ یا مسموم‌سازی DNS است، نه خرابی میرور.

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Error: request to ... failed: invalid mirror` | نشانی اشتباه (صفحه اصلی به جای مسیر رجیستری) یا میرور از کار افتاده | نشانی دقیق رجیستری را از صفحه میرور بردارید؛ میرور دیگری را امتحان کنید |
| `Error: ... i/o timeout` | شبکه، DNS یا پروکسی | با `--dns` دوباره امتحان کنید؛ CLI متغیرهای `HTTPS_PROXY` و `HTTP_PROXY` را رعایت می‌کند |
| `speed test of ... produced no usable sample` | میرور داده خیلی کمی فرستاد | `-t` طولانی‌تر یا میرور دیگری را امتحان کنید |
| `set pypi` به دلیل پیدا نشدن pip شکست می‌خورد | Python یا pip نصب نیست | `python3-pip` (لینوکس) یا Python را از python.org نصب کنید |
| `Permission denied` روی `~/.npmrc`، `~/.cargo` و مانند آن | یک `sudo mirava set` قبلی مالکیت فایل را به root داده است | `sudo chown -R "$(whoami)" ~/.npmrc ~/.cargo ~/.config` و سپس بدون sudo دوباره اجرا کنید |
| `docker daemon config can only be set on Linux or macOS` | `set docker` روی ویندوز یا FreeBSD | Docker را دستی پیکربندی کنید (راهنماهای ویندوز) |
| یک `mirava` دیگر اجرا می‌شود | `pip install mirava-tui` هم دستوری به نام `mirava` نصب می‌کند | `which -a mirava` (در ویندوز: `Get-Command mirava -All`)؛ یکی را که نمی‌خواهید حذف یا تغییر نام دهید |
