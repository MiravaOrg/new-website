---
title: "Fedora"
description: "Fedora از طریق check_mirrors.sh پشتیبانی می‌شود که یک مخزن DNF به نام Mirava با بالاترین اولویت اضافه می‌کند."
---

Fedora از طریق `check_mirrors.sh` پشتیبانی می‌شود که یک مخزن DNF به نام Mirava با بالاترین اولویت اضافه می‌کند؛ mirava CLI دستوری برای DNF ندارد، پس اینجا فقط برای ابزارهای زبان به‌کار می‌رود.

## ۱. مقدمه

Fedora نرم‌افزار را با DNF نصب می‌کند (از Fedora 41 به بعد DNF5). تعریف مخازن فایل‌های `.repo` در `/etc/yum.repos.d/` هستند؛ مخازن پیش‌فرض `fedora` و `updates` میرورها را از طریق یک نشانی `metalink=` روی `mirrors.fedoraproject.org` پیدا می‌کنند که خارج از ایران است.

`check_mirrors.sh` آن فایل‌های پیش‌فرض را ویرایش نمی‌کند. یک فایل جداگانه `/etc/yum.repos.d/mirava.repo` با دو مخزن `mirava-fedora` و `mirava-fedora-updates` و `priority=1` می‌نویسد (DNF عدد کمتر را ترجیح می‌دهد؛ پیش‌فرض مخازن اصلی ۹۹ است). مخازن پیش‌فرض شما به‌عنوان پشتیبان فعال می‌مانند که در رفع اشکال اهمیت دارد: وقتی دنیای بیرون در دسترس نیست، DNF همچنان آن‌ها را امتحان می‌کند.

کتابخانه هسته mirava CLI مقادیر `yum` و `dnf` را «not implemented yet» فهرست کرده، پس `mirava dnf` یا `mirava set dnf` وجود ندارد.

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | x86\_64 | ARM64 (aarch64) |
| --- | --- | --- |
| باینری mirava CLI (ابزارهای زبان) | بله | بله |
| محک‌زنی و اعمال با `check_mirrors.sh` | بله | بله (از مسیرهای `aarch64` استفاده می‌کند) |
| Fedora Silverblue، Kinoite، CoreOS | فقط دستی (بخش ۹، روش ب) | فقط دستی |

اسکریپت نسخه شما را با `rpm -E %fedora` می‌خواند و بررسی می‌کند که میرور `linux/releases/<ver>/Everything/<arch>/os` و `linux/updates/<ver>/Everything/<arch>` را، هر دو با `repodata/repomd.xml` معتبر، داشته باشد. هر نسخه فعلی Fedora که میرور داشته باشد کار می‌کند.

## ۳. نصب Mirava CLI

`secure_path` در sudo روی Fedora مسیر `/usr/local/bin` را شامل نمی‌شود. برای ابزارهای زبان که بدون sudo اجرا می‌شوند مشکلی نیست؛ برای Docker از `sudo "$(command -v mirava)"` استفاده کنید.

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

روی ARM64 از `mirava-linux-arm64.tar.gz` استفاده کنید. نصب اسکریپت:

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

خروجی مورد انتظار (نمونه Fedora 43):

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              fedora
Version:            43
Codename:           unknown
Package manager:    dnf
Repository family:  Fedora
Auto-apply backend: yes
```

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - Fedora$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

در نسخه 3.4.1 هفت مورد وجود دارد، مثلاً `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` و `0-1 Cloud Mirror -> https://mirror.0-1.cloud`. Fedora معمولاً در `<host>/fedora/` است. آن را همراه با نسخه و معماری خود ذخیره کنید:

```bash
MIRROR=https://repo.iut.ac.ir/fedora
VER=$(rpm -E %fedora)
ARCH=$(uname -m)
```

## ۶. آزمودن دسترس‌پذیری میرور

هیچ دستور Mirava مخزن DNF را مستقیم نمی‌آزماید، پس همان فایل فراداده‌ای را که اسکریپت بررسی می‌کند بررسی کنید (curl دستی):

```bash
curl -fsSI "$MIRROR/linux/releases/$VER/Everything/$ARCH/os/repodata/repomd.xml" | head -1
curl -fsSI "$MIRROR/linux/updates/$VER/Everything/$ARCH/repodata/repomd.xml" | head -1
```

هر دو باید `HTTP/1.1 200 OK` یا `HTTP/2 200` چاپ کنند.

## ۷. آزمودن سرعت دانلود

```bash
~/Mirava/check_mirrors.sh --fastest Fedora
```

اسکریپت Base و Updates را برای نسخه و معماری شما روی همه میرورهای Fedora اعتبارسنجی می‌کند، از هر میرور معتبر دو بار ۱ مگابایت نمونه می‌گیرد و چاپ می‌کند:

```
RANK  MIRROR                                SPEED       TTFB   HTTP  PACKAGE ROOT
1     IUT (Isfahan University of Tec  84.10 Mbps      38ms    206  https://repo.iut.ac.ir/fedora
✅ Fastest measured 'Fedora' mirror: IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir/fedora
Apply 'IUT (Isfahan University of Technology)' using the detected dnf backend? [y/N]:
```

برای فقط اندازه‌گیری `N` بزنید.

## ۸. بررسی وجود بسته

از DNF بخواهید میرور را به‌عنوان یک مخزن موقت بخواند، بدون تغییر هیچ پیکربندی:

```bash
dnf --repofrompath=mirava-test,"$MIRROR/linux/releases/$VER/Everything/$ARCH/os" --repo=mirava-test repoquery curl
```

خطی مانند `curl-0:8.15.0-2.fc43.x86_64` یعنی بسته وجود دارد؛ نبود خروجی یعنی ندارد.

## ۹. پیکربندی DNF برای استفاده از میرور

ابتدا از پوشه مخازن پشتیبان بگیرید:

```bash
sudo cp -a /etc/yum.repos.d /root/yum.repos.d.bak
```

### روش الف (پیشنهادی): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

در پاسخ به پرسش `y` بزنید. اسکریپت فایل `/etc/yum.repos.d/mirava.repo` را می‌نویسد:

```
[mirava-fedora]
name=Mirava Fedora - IUT (Isfahan University of Technology)
baseurl=https://repo.iut.ac.ir/fedora/linux/releases/43/Everything/x86_64/os
enabled=1
gpgcheck=1
repo_gpgcheck=0
priority=1
cost=1
skip_if_unavailable=1

[mirava-fedora-updates]
name=Mirava Fedora Updates - IUT (Isfahan University of Technology)
baseurl=https://repo.iut.ac.ir/fedora/linux/updates/43/Everything/x86_64
enabled=1
gpgcheck=1
repo_gpgcheck=0
priority=1
cost=1
skip_if_unavailable=1
```

با `dnf -y --disablerepo='*' --enablerepo='mirava-*' makecache --refresh` اعتبارسنجی می‌کند، پیام `✅ Mirava DNF repository priority applied. Backup: /var/backups/mirava/rpm-...` را چاپ می‌کند و اگر اعتبارسنجی شکست بخورد فایل را دوباره حذف می‌کند. اجرای بدون اپراتور: `~/Mirava/check_mirrors.sh --apply-system-repo --yes`.

اگر دسترسی بین‌الملل قطع است، مخازن پیش‌فرض را هم خاموش کنید تا DNF منتظر آن‌ها نماند (DNF5):

```bash
sudo dnf config-manager setopt fedora.enabled=0 updates.enabled=0 fedora-cisco-openh264.enabled=0
```

### روش ب (Silverblue، Kinoite، CoreOS یا میروری که خودتان انتخاب می‌کنید): نوشتن دستی مخزن

rpm-ostree هم `/etc/yum.repos.d/` را می‌خواند و `$releasever` و `$basearch` خودکار پر می‌شوند:

```bash
sudo tee /etc/yum.repos.d/mirava.repo >/dev/null <<EOF
[mirava-fedora]
name=Mirava Fedora
baseurl=$MIRROR/linux/releases/\$releasever/Everything/\$basearch/os
enabled=1
gpgcheck=1
priority=1

[mirava-fedora-updates]
name=Mirava Fedora Updates
baseurl=$MIRROR/linux/updates/\$releasever/Everything/\$basearch
enabled=1
gpgcheck=1
priority=1
EOF
```

در Fedora معمولی `sudo dnf makecache --refresh` را اجرا کنید. در Silverblue و Kinoite، `rpm-ostree refresh-md` و سپس `rpm-ostree upgrade` را اجرا کنید؛ rpm-ostree مقدار `priority` را نادیده می‌گیرد، پس مخازن پیش‌فرض را هم با گذاشتن `enabled=0` در `/etc/yum.repos.d/fedora.repo` و `fedora-updates.repo` غیرفعال کنید.

## ۱۰. بررسی پیکربندی جدید

```bash
dnf repolist
dnf info curl
```

`dnf repolist` مخازن `mirava-fedora` و `mirava-fedora-updates` را فهرست می‌کند. در `dnf info curl` خط `Repository` باید `mirava-fedora` یا `mirava-fedora-updates` باشد.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo rm -f /etc/yum.repos.d/mirava.repo
sudo dnf config-manager setopt fedora.enabled=1 updates.enabled=1 fedora-cisco-openh264.enabled=1
sudo dnf makecache --refresh
```

اگر پیش از اجرای اسکریپت یک `mirava.repo` وجود داشته، نسخه قدیمی آن در `/var/backups/mirava/rpm-YYYYMMDD-HHMMSS/` است. برای برگرداندن همه چیز به پشتیبان خودتان: `sudo rm -rf /etc/yum.repos.d && sudo cp -a /root/yum.repos.d.bak /etc/yum.repos.d`.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Failed to download metadata for repo 'fedora'` یا توقف طولانی روی `mirrors.fedoraproject.org` | مخازن پیش‌فرض هنوز فعال و در دسترس نیستند | مانند روش الف غیرفعالشان کنید |
| `Mirror does not expose compatible Fedora 43 Base/Updates metadata.` | میرور نسخه یا معماری شما را ندارد | میرور دیگری انتخاب کنید |
| `Public key for ... is not installed` | کلید Fedora هنوز وارد نشده؛ `mirava.repo` خط `gpgkey=` ندارد | `sudo rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-$(rpm -E %fedora)-primary` |
| `dnf metadata refresh failed; rolling back Mirava repo file.` | فراداده میرور خراب یا در دسترس نیست | چیزی تغییر نکرد؛ بعداً یا با میرور دیگری امتحان کنید |
| `Unknown argument "--set-disabled"` | نحو DNF4 روی DNF5 | از `setopt <repo>.enabled=0` استفاده کنید |
| `sudo: mirava: command not found` | `secure_path` | `sudo "$(command -v mirava)" ...` |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. از `sudo "$(command -v mirava)" set docker ...` استفاده کنید. این دستور فقط Docker Engine (`docker-ce` یا `moby-engine`) را پیکربندی می‌کند؛ Mirava، Podman را پیکربندی نمی‌کند.
