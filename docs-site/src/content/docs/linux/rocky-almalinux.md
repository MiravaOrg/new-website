---
title: "Rocky Linux و AlmaLinux"
description: "Rocky Linux و AlmaLinux هر دو بازسازی RHEL هستند، ساختار مخزن یکسانی دارند و کد یکسانی در check_mirrors.sh آن‌ها را مدیریت می‌کند."
---

Rocky Linux و AlmaLinux هر دو بازسازی RHEL هستند، ساختار مخزن یکسانی دارند و کد یکسانی در `check_mirrors.sh` آن‌ها را مدیریت می‌کند. این راهنمای واحد هر دو را پوشش می‌دهد. هر جا دستوری متفاوت باشد، برای هر کدام جداگانه آمده است.

هر دو از طریق `check_mirrors.sh` پشتیبانی می‌شوند که مخازن BaseOS، AppStream و Extras از Mirava را با بالاترین اولویت اضافه می‌کند. mirava CLI دستوری برای DNF ندارد؛ اینجا فقط برای ابزارهای زبان به‌کار می‌رود.

## ۱. مقدمه

هر دو نرم‌افزار را با DNF نصب می‌کنند. مخازن پیش‌فرض (`baseos`، `appstream`، `extras`) در `/etc/yum.repos.d/rocky*.repo` (Rocky) یا `/etc/yum.repos.d/almalinux-*.repo` (AlmaLinux) تعریف شده‌اند و میرورها را از طریق `mirrorlist=https://mirrors.rockylinux.org/...` یا `https://mirrors.almalinux.org/...` پیدا می‌کنند که میزبان‌هایی خارج از ایران‌اند.

`check_mirrors.sh` به آن فایل‌ها دست نمی‌زند و `/etc/yum.repos.d/mirava.repo` را با `mirava-baseos`، `mirava-appstream` و (اگر میرور داشته باشد) `mirava-extras` می‌نویسد، همه با `priority=1` تا DNF آن‌ها را ترجیح دهد. مخازن پیش‌فرض به‌عنوان پشتیبان فعال می‌مانند؛ وقتی در دسترس نیستند، غیرفعالشان می‌کنید (مرحله ۹).

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | Rocky یا AlmaLinux 8، 9، 10 روی x86\_64 | ARM64 (aarch64) |
| --- | --- | --- |
| باینری mirava CLI (ابزارهای زبان) | بله | بله |
| محک‌زنی و اعمال با `check_mirrors.sh` | بله | بله (از مسیرهای `aarch64` استفاده می‌کند) |
| آزمودن یا تغییر مخازن DNF با CLI | خیر (پیاده‌سازی نشده) | خیر |

اسکریپت نسخه اصلی را از `VERSION_ID` می‌گیرد (`9.6` می‌شود `9`) و وجود `repodata/repomd.xml` معتبر را در `<root>/9/BaseOS/<arch>/os` و `<root>/9/AppStream/<arch>/os` بررسی می‌کند. اگر میرور فقط پوشه نسخه کامل (`9.6`) را داشته باشد، از همان استفاده می‌کند.

**نکته sudo:** `secure_path` در sudo روی هر دو سیستم مسیر `/usr/local/bin` را ندارد، پس `sudo mirava` پیام `command not found` می‌دهد. وقتی یک دستور mirava به root نیاز دارد، از `sudo "$(command -v mirava)"` استفاده کنید.

## ۳. نصب Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
sudo dnf install -y git curl python3 dnf-plugins-core
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

روی ARM64 در خطوط دانلود و `tar` به جای `amd64` بنویسید `arm64`. خط checksum باید `mirava-linux-amd64.tar.gz: OK` را چاپ کند.

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار روی Rocky 9.6 (روی AlmaLinux شناسه‌ها `almalinux` و `AlmaLinux` هستند):

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              rocky
Version:            9.6
Codename:           unknown
Package manager:    dnf
Repository family:  Rocky
Auto-apply backend: yes
```

## ۵. پیدا کردن میرورهای موجود

Rocky:

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (Rocky|Rocky Linux)$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

AlmaLinux:

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - AlmaLinux$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

هر کدام در نسخه 3.4.1 پنج مورد دارند. Rocky: چهار مورد با برچسب `Rocky` (IUT، Liara، AminIDC، linuxmirrors.ir) و FreeDif با برچسب `Rocky Linux`؛ Rocky معمولاً در `<host>/rocky/` است. AlmaLinux: از جمله MobinHost Full و 0-1 Cloud Mirror؛ معمولاً در `<host>/almalinux/` است.

متغیرهایی را که مراحل بعد استفاده می‌کنند تنظیم کنید. خط `MIRROR` مربوط به سیستم خود را انتخاب کنید:

```bash
MIRROR=https://repo.iut.ac.ir/rocky            # Rocky
MIRROR=https://mirror.mobinhost.com/almalinux  # AlmaLinux
MAJOR=$(rpm -E %rhel)
ARCH=$(uname -m)
```

## ۶. آزمودن دسترس‌پذیری میرور

همان فایل‌های فراداده‌ای را که اسکریپت اعتبارسنجی می‌کند بررسی کنید (بررسی دستی با curl):

```bash
curl -fsSI "$MIRROR/$MAJOR/BaseOS/$ARCH/os/repodata/repomd.xml" | head -1
curl -fsSI "$MIRROR/$MAJOR/AppStream/$ARCH/os/repodata/repomd.xml" | head -1
```

هر دو باید `HTTP/1.1 200 OK` یا `HTTP/2 200` چاپ کنند.

## ۷. آزمودن سرعت دانلود

```bash
~/Mirava/check_mirrors.sh --fastest Rocky       # Rocky
~/Mirava/check_mirrors.sh --fastest AlmaLinux   # AlmaLinux
```

اسکریپت BaseOS و AppStream را برای نسخه و معماری شما روی همه موارد منطبق اعتبارسنجی می‌کند، از هر مورد معتبر دو بار نمونه می‌گیرد، جدولی رتبه‌بندی‌شده بر حسب Mbps چاپ می‌کند و می‌پرسد `Apply '<name>' using the detected dnf backend? [y/N]`. برای فقط اندازه‌گیری `N` بزنید. روی Rocky، مورد FreeDif برچسب متفاوتی دارد؛ آن را با `--fastest "Rocky Linux"` اندازه بگیرید (پیشنهاد اعمال نمی‌دهد).

## ۸. بررسی وجود بسته

```bash
dnf --repofrompath=mirava-test,"$MIRROR/$MAJOR/AppStream/$ARCH/os" --repo=mirava-test repoquery nginx
```

خطی مانند `nginx-2:1.20.1-22.el9.x86_64` یعنی بسته وجود دارد. برای بسته‌های پایه مانند `curl` به جای `AppStream` از `BaseOS` استفاده کنید.

## ۹. پیکربندی DNF برای استفاده از میرور

ابتدا پشتیبان بگیرید:

```bash
sudo cp -a /etc/yum.repos.d /root/yum.repos.d.bak
```

### روش الف (پیشنهادی): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

در پاسخ به پرسش `y` بزنید. اسکریپت `/etc/yum.repos.d/mirava.repo` را می‌نویسد، مثلاً روی Rocky:

```
[mirava-baseos]
name=Mirava Rocky BaseOS - IUT (Isfahan University of Technology)
baseurl=https://repo.iut.ac.ir/rocky/9/BaseOS/x86_64/os
enabled=1
gpgcheck=1
repo_gpgcheck=0
priority=1
cost=1
skip_if_unavailable=1
```

همراه با بخش‌های متناظر `[mirava-appstream]` و `[mirava-extras]`. با `dnf -y --disablerepo='*' --enablerepo='mirava-*' makecache --refresh` اعتبارسنجی می‌کند، پیام `✅ Mirava DNF repository priority applied. Backup: /var/backups/mirava/rpm-...` را چاپ می‌کند و در صورت شکست فایل را دوباره حذف می‌کند. اجرای بدون اپراتور: `~/Mirava/check_mirrors.sh --apply-system-repo --yes`.

وقتی میزبان میرور رسمی در دسترس نیست، مخازن پیش‌فرض را غیرفعال کنید تا DNF منتظرشان نماند:

```bash
sudo dnf config-manager --set-disabled baseos appstream extras
```

### روش ب (میروری که خودتان انتخاب می‌کنید): نوشتن دستی مخزن

```bash
sudo tee /etc/yum.repos.d/mirava.repo >/dev/null <<EOT
[mirava-baseos]
name=Mirava BaseOS
baseurl=$MIRROR/\$releasever/BaseOS/\$basearch/os
gpgcheck=1
priority=1

[mirava-appstream]
name=Mirava AppStream
baseurl=$MIRROR/\$releasever/AppStream/\$basearch/os
gpgcheck=1
priority=1
EOT
sudo dnf makecache --refresh
```

DNF مقدار `$releasever` را با نسخه شما (مثلاً `9`) و `$basearch` را با `x86_64` یا `aarch64` پر می‌کند.

## ۱۰. بررسی پیکربندی جدید

```bash
dnf repolist
dnf info nginx
```

`dnf repolist` مخازن `mirava-*` را فهرست می‌کند و `dnf info` مقدار `Repository : mirava-appstream` (یا `mirava-baseos`) را نشان می‌دهد.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo rm -f /etc/yum.repos.d/mirava.repo
sudo dnf config-manager --set-enabled baseos appstream extras
sudo dnf makecache --refresh
```

اگر پیش از اجرای اسکریپت یک `mirava.repo` وجود داشته، نسخه آن در `/var/backups/mirava/rpm-YYYYMMDD-HHMMSS/` است. برای برگرداندن همه چیز: `sudo rm -rf /etc/yum.repos.d && sudo cp -a /root/yum.repos.d.bak /etc/yum.repos.d`.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Curl error (6): Couldn't resolve host name ... mirrors.rockylinux.org` (یا `mirrors.almalinux.org`) | مخازن پیش‌فرض فعال و در دسترس نیستند | مانند روش الف غیرفعالشان کنید |
| `Mirror does not expose compatible Rocky BaseOS metadata.` (یا `AlmaLinux`) | میرور نسخه یا معماری شما را ندارد | میرور دیگری انتخاب کنید |
| `Public key for ... is not installed` | کلید توزیع وارد نشده؛ `mirava.repo` خط `gpgkey=` ندارد | Rocky: `sudo rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-Rocky-$(rpm -E %rhel)`؛ AlmaLinux: `sudo rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-AlmaLinux*` |
| `No such command: config-manager` | افزونه نصب نیست | `sudo dnf install -y dnf-plugins-core` |
| `dnf metadata refresh failed; rolling back Mirava repo file.` | فراداده خراب یا در دسترس نیست | چیزی تغییر نکرد؛ دوباره یا با میرور دیگری امتحان کنید |
| `No valid/reachable repository was found for 'Rocky'` | هیچ مورد منطبقی در دسترس نیست | شبکه را بررسی کنید؛ روش ب را با میرور دیگری امتحان کنید |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه سیستم‌های لینوکس یکسان کار می‌کنند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. اینجا `set docker` فقط برای Docker Engine است، نه Podman، و به `sudo "$(command -v mirava)"` نیاز دارد.
