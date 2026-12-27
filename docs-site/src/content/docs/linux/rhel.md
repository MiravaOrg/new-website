---
title: "Red Hat Enterprise Linux (RHEL)"
description: "ابزارهای مخزن Mirava از RHEL پشتیبانی نمی‌کنند: بسته‌های خود RHEL از CDN اشتراکی Red Hat می‌آیند و اسکریپت، RHEL را یک مشتق پشتیبانی‌نشده می‌داند."
---

ابزارهای مخزن Mirava از RHEL پشتیبانی نمی‌کنند: بسته‌های خود RHEL از CDN اشتراکی Red Hat می‌آیند و اسکریپت، RHEL را یک مشتق پشتیبانی‌نشده می‌داند. با این حال Mirava روی RHEL با میرورهای EPEL (با پیکربندی دستی) و ابزارهای زبان کمک می‌کند.

## ۱. مقدمه

RHEL نرم‌افزار را با DNF از مخازنی نصب می‌کند که `subscription-manager` در `/etc/yum.repos.d/redhat.repo` می‌نویسد. دسترسی به `cdn.redhat.com` به گواهی‌های اشتراک نیاز دارد، پس یک میرور عمومی نمی‌تواند جای BaseOS و AppStream را بگیرد. سازمان‌هایی که محتوای آفلاین RHEL لازم دارند از Red Hat Satellite یا یک مخزن محلی همگام‌شده با CDN استفاده می‌کنند.

آنچه Mirava روی RHEL انجام می‌دهد (از روی کد منبع):

- **`check_mirrors.sh`** مقدار `ID=rhel` را می‌خواند که جزو شناسه‌های پشتیبانی‌شده‌اش نیست. به `ID_LIKE="fedora"` برمی‌گردد، میرورهای *Fedora* را محک می‌زند (که برای RHEL مفید نیست) و از اعمال خودداری می‌کند: `Detected 'rhel' is a derivative/unsupported auto-apply target`.
- **mirava CLI** از DNF پشتیبانی نمی‌کند.
- **فهرست میرورها** یک مورد با برچسب `RHEL` (`http://mirror.aminidc.com`) و شش مورد با برچسب `EPEL` دارد. پیش از تکیه بر مورد RHEL، از گرداننده میرور بپرسید چه محتوایی دارد.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | RHEL 8، 9، 10 روی x86\_64 | ARM64 (aarch64) |
| --- | --- | --- |
| باینری mirava CLI (ابزارهای زبان) | بله | بله |
| BaseOS و AppStream از طریق Mirava | خیر | خیر |
| EPEL از طریق میرور Mirava (دستی) | بله | بله، اگر میرور `aarch64` را داشته باشد |
| اعمال با `check_mirrors.sh` | خیر | خیر |

## ۳. نصب Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

روی ARM64 از `mirava-linux-arm64.tar.gz` استفاده کنید. `secure_path` در sudo روی RHEL مسیر `/usr/local/bin` را ندارد، پس برای هر دستوری که root لازم دارد از `sudo "$(command -v mirava)"` استفاده کنید.

اسکریپت روی RHEL اختیاری است (فقط برای محک‌زدن EPEL):

```bash
sudo dnf install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار روی RHEL 9:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              rhel
Version:            9.6
Codename:           unknown
Package manager:    dnf
Repository family:  Fedora
Auto-apply backend: no
```

`Repository family: Fedora` حدس پیش‌فرض اسکریپت است و روی RHEL باید نادیده گرفته شود.

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (EPEL|Fedora EPEL)$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

موارد EPEL شامل `MobinHost Full -> https://mirror.mobinhost.com` و `https://ir.epel.sindad.cloud` هستند. EPEL معمولاً در `<host>/epel/` است.

```bash
MIRROR=https://mirror.mobinhost.com/epel
MAJOR=$(rpm -E %rhel)
ARCH=$(uname -m)
```

## ۶. آزمودن دسترس‌پذیری میرور

فراداده EPEL را بررسی کنید (curl دستی):

```bash
curl -fsSI "$MIRROR/$MAJOR/Everything/$ARCH/repodata/repomd.xml" | head -1
```

`HTTP/1.1 200 OK` یا `HTTP/2 200` یعنی EPEL نسخه شما وجود دارد. در RHEL 10، EPEL از پوشه‌های نسخه جزئی مانند `10.1` استفاده می‌کند؛ اگر دستور 404 برگرداند، پوشه `epel/` میرور را در مرورگر ببینید و پوشه‌ای را که با `rpm -E %rhel` می‌خواند به‌کار ببرید.

## ۷. آزمودن سرعت دانلود

```bash
~/Mirava/check_mirrors.sh --fastest EPEL
```

این دستور موارد EPEL را بر اساس دسترس‌پذیری و سرعت (Mbps) رتبه‌بندی می‌کند. چون EPEL خانواده سیستم تشخیص‌داده‌شده شما نیست، چیزی برای اعمال پیشنهاد نمی‌دهد. بررسی دستی یک میرور: `curl -o /dev/null -w '%{speed_download}\n' "$MIRROR/$MAJOR/Everything/$ARCH/repodata/repomd.xml"`.

## ۸. بررسی وجود بسته

```bash
dnf --repofrompath=epel-test,"$MIRROR/$MAJOR/Everything/$ARCH" --repo=epel-test repoquery htop
```

خطی مانند `htop-0:3.3.0-5.el9.x86_64` یعنی EPEL روی آن میرور بسته را دارد.

## ۹. پیکربندی DNF برای استفاده از میرور (دستی، فقط EPEL)

پشتیبان بگیرید و سپس یک مخزن EPEL که به میرور اشاره می‌کند اضافه کنید:

```bash
sudo cp -a /etc/yum.repos.d /root/yum.repos.d.bak
sudo tee /etc/yum.repos.d/mirava-epel.repo >/dev/null <<EOF
[mirava-epel]
name=Mirava EPEL \$releasever
baseurl=$MIRROR/$MAJOR/Everything/\$basearch
enabled=1
gpgcheck=1
gpgkey=https://dl.fedoraproject.org/pub/epel/RPM-GPG-KEY-EPEL-$MAJOR
EOF
```

اگر `dl.fedoraproject.org` در دسترس نیست، فایل کلید را از میرور (`$MIRROR/RPM-GPG-KEY-EPEL-$MAJOR`) در `/etc/pki/rpm-gpg/` دانلود کنید و `gpgkey=` را به `file:///etc/pki/rpm-gpg/RPM-GPG-KEY-EPEL-$MAJOR` تغییر دهید. بسته‌های EPEL اغلب به مخزن CodeReady Builder نیاز دارند: `sudo subscription-manager repos --enable codeready-builder-for-rhel-$MAJOR-$ARCH-rpms`.

## ۱۰. بررسی پیکربندی جدید

```bash
sudo dnf makecache --refresh
dnf repolist
dnf info htop
```

`mirava-epel` باید در `dnf repolist` دیده شود و `dnf info htop` باید `Repository : mirava-epel` را نشان دهد.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo rm -f /etc/yum.repos.d/mirava-epel.repo
sudo dnf makecache --refresh
```

یا کل پوشه را برگردانید: `sudo rm -rf /etc/yum.repos.d && sudo cp -a /root/yum.repos.d.bak /etc/yum.repos.d`.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Detected 'rhel' is a derivative/unsupported auto-apply target` | روی RHEL طبیعی است | مراحل دستی EPEL را به‌کار ببرید |
| `This system is not registered with an entitlement server` | اشتراک ندارید، پس BaseOS/AppStream هم ندارید | ثبت کنید، یا از Rocky Linux یا AlmaLinux که Mirava پشتیبانی می‌کند استفاده کنید |
| `Curl error (6): Couldn't resolve host name ... cdn.redhat.com` | دسترسی بین‌الملل قطع است | با میرورهای عمومی حل نمی‌شود؛ از Satellite یا همگام‌سازی محلی استفاده کنید |
| `GPG check FAILED` روی بسته‌های EPEL | کلید وارد نشده | کلید EPEL را مطابق مرحله ۹ وارد کنید |
| `nothing provides ...` برای یک بسته EPEL | CodeReady Builder فعال نیست | آن را مطابق مرحله ۹ فعال کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. RHEL به جای Docker، Podman دارد؛ `set docker` فقط وقتی کاربرد دارد که Docker Engine را نصب کرده باشید و به `sudo "$(command -v mirava)"` نیاز دارد.
