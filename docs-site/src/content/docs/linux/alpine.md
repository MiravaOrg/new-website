---
title: "Alpine Linux"
description: "Alpine Linux از طریق check_mirrors.sh پشتیبانی می‌شود که /etc/apk/repositories را به سریع‌ترین میرور Mirava تغییر می‌دهد و اگر apk update شکست بخورد…"
---

Alpine Linux از طریق `check_mirrors.sh` پشتیبانی می‌شود که `/etc/apk/repositories` را به سریع‌ترین میرور Mirava تغییر می‌دهد و اگر `apk update` شکست بخورد برمی‌گرداند؛ mirava CLI روی Alpine اجرا می‌شود (باینری ایستا است) ولی دستوری برای APK ندارد.

## ۱. مقدمه

Alpine نرم‌افزار را با APK نصب می‌کند. فهرست مخازنش یک فایل متنی ساده، `/etc/apk/repositories`، است که در هر خط یک نشانی دارد، مثلاً:

```
https://dl-cdn.alpinelinux.org/alpine/v3.23/main
https://dl-cdn.alpinelinux.org/alpine/v3.23/community
```

Alpine کوچک است: نصب تازه `bash`، `curl`، `python3` یا `sudo` ندارد. اسکریپت Mirava این را تشخیص می‌دهد و پیش از شروع `bash`، `curl` و `ca-certificates` را با `apk add` نصب می‌کند و اگر `python3` نباشد آن را هم نصب می‌کند. این مراحل را با root اجرا کنید یا `doas` (جایگزین معمول sudo در Alpine) را نصب کنید؛ اسکریپت وقتی root نباشد از `sudo` یا `doas` استفاده می‌کند.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x86\_64 | aarch64 | سایر (armv7، armhf، x86، ppc64le، s390x، riscv64) |
| --- | --- | --- | --- |
| باینری mirava CLI | بله (ایستا، با musl کار می‌کند) | بله | باینری ندارد |
| اعمال با `check_mirrors.sh` | بله | بله | بله، اگر میرور آن معماری را داشته باشد |
| آزمودن یا تغییر مخازن APK با CLI | خیر | خیر | خیر |

اسکریپت شاخه شما (`v3.23`، `edge` و غیره) را از فایل مخازن موجود یا از `/etc/alpine-release` می‌خواند و پیش از هر تغییری `<root>/<branch>/main/<arch>/APKINDEX.tar.gz` را بررسی می‌کند.

## ۳. نصب Mirava CLI

با root:

```sh
apk add curl git bash python3
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
grep ' mirava-linux-amd64.tar.gz$' checksums.txt | sha256sum -c -
tar -xzf mirava-linux-amd64.tar.gz
install -m 0755 mirava /usr/local/bin/mirava
git clone https://github.com/MiravaOrg/Mirava.git /root/Mirava
chmod +x /root/Mirava/check_mirrors.sh
```

`sha256sum` در BusyBox گزینه `--ignore-missing` ندارد، پس `grep` همان یک خط لازم را جدا می‌کند؛ باید `mirava-linux-amd64.tar.gz: OK` چاپ شود. روی aarch64 از `mirava-linux-arm64.tar.gz` استفاده کنید.

## ۴. بررسی نصب

```sh
mirava
/root/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار روی Alpine 3.23:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              alpine
Version:            3.23.2
Codename:           unknown
Package manager:    apk
Repository family:  Alpine
Auto-apply backend: yes
```

## ۵. پیدا کردن میرورهای موجود

```sh
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Alpine$/{print n" -> "u}' /root/Mirava/mirrors_list.yaml
```

در نسخه 3.4.1 یازده مورد وجود دارد، مثلاً `Liara Linux Mirrors -> https://linux-mirror.liara.ir` و `MobinHost Full -> https://mirror.mobinhost.com`. Alpine معمولاً در `<host>/alpine/` است.

```sh
MIRROR=https://mirror.mobinhost.com/alpine
BRANCH=v$(cut -d. -f1,2 /etc/alpine-release)
ARCH=$(apk --print-arch)
```

## ۶. آزمودن دسترس‌پذیری میرور

فایل نمایه‌ای را که اسکریپت بررسی می‌کند بررسی کنید (curl دستی):

```sh
curl -fsSI "$MIRROR/$BRANCH/main/$ARCH/APKINDEX.tar.gz" | head -1
```

`HTTP/1.1 200 OK` یا `HTTP/2 200` یعنی میرور شاخه و معماری شما را دارد.

## ۷. آزمودن سرعت دانلود

```sh
/root/Mirava/check_mirrors.sh --fastest Alpine
```

اسکریپت هر مورد Alpine را برای شاخه و معماری شما اعتبارسنجی می‌کند، از هر مورد معتبر دو بار نمونه می‌گیرد، جدولی رتبه‌بندی‌شده بر حسب Mbps چاپ می‌کند و می‌پرسد `Apply '<name>' using the detected apk backend? [y/N]`. برای فقط اندازه‌گیری `N` بزنید.

## ۸. بررسی وجود بسته

از APK بخواهید فقط میرور نامزد را بخواند، بدون تغییر پیکربندی:

```sh
apk --repositories-file /dev/null -X "$MIRROR/$BRANCH/main" -X "$MIRROR/$BRANCH/community" --update-cache search -e htop
```

خطی مانند `htop-3.4.1-r0` یعنی بسته وجود دارد؛ نبود خروجی یعنی ندارد.

## ۹. پیکربندی APK برای استفاده از میرور

ابتدا پشتیبان بگیرید:

```sh
cp -a /etc/apk/repositories /root/repositories.bak
```

### روش الف (پیشنهادی): check\_mirrors.sh

```sh
/root/Mirava/check_mirrors.sh --system-repo
```

`y` بزنید. اسکریپت برای هر خط `/etc/apk/repositories` که با `.../alpine/<branch>/main`، `community` یا `testing` منطبق باشد، اگر آن مخزن برای معماری شما روی میرور وجود داشته باشد میرور را جایگزین می‌کند، پیشوندهای `@tag` را نگه می‌دارد و به خطوط دیگر دست نمی‌زند. سپس `apk update` را اجرا می‌کند، پیام `✅ Alpine APK mirror applied. Backup: /var/backups/mirava/apk-...` را چاپ می‌کند و اگر به‌روزرسانی شکست بخورد فایل قبلی را برمی‌گرداند. اجرای بدون اپراتور: `/root/Mirava/check_mirrors.sh --apply-system-repo --yes`.

### روش ب (میروری که خودتان انتخاب می‌کنید): ویرایش فایل

```sh
sed -i "s#https\?://dl-cdn\.alpinelinux\.org/alpine#$MIRROR#" /etc/apk/repositories
apk update
```

## ۱۰. بررسی پیکربندی جدید

```sh
cat /etc/apk/repositories
apk update
```

انتظار:

```
https://mirror.mobinhost.com/alpine/v3.23/main
https://mirror.mobinhost.com/alpine/v3.23/community
fetch https://mirror.mobinhost.com/alpine/v3.23/main/x86_64/APKINDEX.tar.gz
fetch https://mirror.mobinhost.com/alpine/v3.23/community/x86_64/APKINDEX.tar.gz
v3.23.2-12-g0a1b2c3d4e [https://mirror.mobinhost.com/alpine/v3.23/main]
OK: 26443 distinct packages available
```

## ۱۱. بازگرداندن پیکربندی اصلی

```sh
cp -a /root/repositories.bak /etc/apk/repositories
apk update
```

نسخه اسکریپت هم در `/var/backups/mirava/apk-YYYYMMDD-HHMMSS/repositories` قرار دارد.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Selected mirror lacks Alpine v3.23 main/x86_64 index.` | میرور شاخه یا معماری شما را ندارد | میرور دیگری انتخاب کنید |
| `Community index was not detected; any existing community entry will be preserved on its old mirror.` | میرور فقط `main` دارد | طبیعی است؛ `community` روی میزبان قبلی می‌ماند |
| `apk update failed; restoring repositories file.` | میرور خراب یا در دسترس نیست | چیزی تغییر نکرد |
| `ERROR: Could not install bash/curl/ca-certificates automatically.` | به هیچ مخزنی دسترسی ندارید یا root نیستید | با root اجرا کنید؛ ابتدا `/etc/apk/repositories` را دستی درست کنید (روش ب) |
| `ERROR: ... UNTRUSTED signature` | کلیدها موجود نیستند | پوشه `/etc/apk/keys` را از یک سیستم Alpine مطمئن با همان نسخه کپی کنید؛ هرگز بررسی امضا را غیرفعال نکنید |
| `mirava: not found` | `/usr/local/bin` در `PATH` پوسته شما نیست | از `/usr/local/bin/mirava` استفاده کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. با root، `sudo` را حذف کنید. Alpine از OpenRC استفاده می‌کند، پس پس از `set docker` تغییر را با `rc-service docker restart` اعمال کنید.
