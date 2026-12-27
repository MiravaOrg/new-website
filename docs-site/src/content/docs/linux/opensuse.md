---
title: "openSUSE (Leap، Tumbleweed، MicroOS)"
description: "openSUSE از طریق check_mirrors.sh پشتیبانی می‌شود که روی Leap، Tumbleweed و خانواده تراکنشی MicroOS مخازن Zypper از Mirava را با اولویت ۱ اضافه می‌کند."
---

openSUSE از طریق `check_mirrors.sh` پشتیبانی می‌شود که روی Leap، Tumbleweed و خانواده تراکنشی MicroOS مخازن Zypper از Mirava را با اولویت ۱ اضافه می‌کند؛ mirava CLI دستوری برای Zypper ندارد و اینجا فقط برای ابزارهای زبان به‌کار می‌رود.

## ۱. مقدمه

openSUSE نرم‌افزار را با Zypper نصب می‌کند. مخازن فایل‌های `.repo` در `/etc/zypp/repos.d/` هستند؛ مخازن پیش‌فرض `repo-oss`، `repo-non-oss`، `repo-update` و چند مورد دیگر نام دارند (مخازن خود را با `zypper lr` ببینید) و از `download.opensuse.org` دریافت می‌کنند که به میرورهای سراسر جهان هدایت می‌کند.

`check_mirrors.sh` آن مخازن را نگه می‌دارد و `/etc/zypp/repos.d/mirava.repo` را با `priority=1` اضافه می‌کند (Zypper عدد کمتر را ترجیح می‌دهد؛ مخازن پیش‌فرض ۹۹ دارند). وقتی میزبان پیش‌فرض در دسترس نیست، مخازن پیش‌فرض را غیرفعال می‌کنید (مرحله ۹).

## ۲. نسخه‌ها و معماری‌های پشتیبانی‌شده

| مورد | Leap (x86\_64) | Tumbleweed (x86\_64) | MicroOS، Aeon، Kalpa | ARM64 (aarch64) |
| --- | --- | --- | --- | --- |
| باینری mirava CLI (ابزارهای زبان) | بله | بله | بله | بله |
| اعمال با `check_mirrors.sh` | بله | بله | بله (`ID` با `opensuse` شروع می‌شود) | Leap: بله. Tumbleweed: خیر، پایین را ببینید |
| آزمودن یا تغییر مخازن Zypper با CLI | خیر | خیر | خیر | خیر |

آنچه اسکریپت پیش از نوشتن هر چیزی بررسی می‌کند:

- **Leap:** `<root>/distribution/leap/<VERSION_ID>/repo/oss` باید `repodata/repomd.xml` معتبر داشته باشد؛ در صورت وجود، `non-oss`، `update/leap/<ver>/oss` و `update/leap/<ver>/non-oss` را هم اضافه می‌کند. اگر یک Leap جدیدتر روی میرور ساختار پوشه متفاوتی داشته باشد، بررسی شکست می‌خورد و چیزی تغییر نمی‌کند.
- **Tumbleweed:** `<root>/tumbleweed/repo/oss` و در صورت وجود `non-oss` و `update/tumbleweed`.

Tumbleweed برای aarch64 زیر `ports/aarch64/` منتشر می‌شود، ولی اسکریپت همیشه مسیرهای x86\_64 را به‌کار می‌برد؛ بررسی ممکن است موفق شود در حالی که مخزن هیچ بسته aarch64 ندارد. آن را روی Tumbleweed ARM اعمال نکنید.

## ۳. نصب Mirava CLI

```bash
sudo zypper install -y curl tar git python3
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

روی ARM64 از `mirava-linux-arm64.tar.gz` استفاده کنید. روی MicroOS و Aeon ابزارها را با `sudo transactional-update pkg install curl git python3` نصب و ابتدا راه‌اندازی مجدد کنید، یا آن‌ها را در یک کانتینر toolbox یا distrobox اجرا کنید. sudo در openSUSE به‌طور پیش‌فرض رمز **root** را می‌پرسد، نه رمز شما را.

## ۴. بررسی نصب

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

خروجی مورد انتظار روی Tumbleweed:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              opensuse-tumbleweed
Version:            20261210
Codename:           unknown
Package manager:    zypper
Repository family:  OpenSUSE
Auto-apply backend: yes
```

روی Leap، `OS ID` برابر `opensuse-leap` و `Version` نسخه شماست، مثلاً `15.6`.

## ۵. پیدا کردن میرورهای موجود

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - OpenSUSE$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

در نسخه 3.4.1 چهار مورد وجود دارد، از جمله `IUT (Isfahan University of Technology) -> https://repo.iut.ac.ir` و `ArvanCloud Consolidated Mirror -> https://mirror.arvancloud.ir`. openSUSE معمولاً در `<host>/opensuse/` است.

```bash
MIRROR=https://repo.iut.ac.ir/opensuse
```

## ۶. آزمودن دسترس‌پذیری میرور

فایل فراداده‌ای را که اسکریپت بررسی می‌کند بررسی کنید (curl دستی). Tumbleweed:

```bash
curl -fsSI "$MIRROR/tumbleweed/repo/oss/repodata/repomd.xml" | head -1
```

Leap (به جای `15.6` مقدار `VERSION_ID` خود را بگذارید):

```bash
curl -fsSI "$MIRROR/distribution/leap/15.6/repo/oss/repodata/repomd.xml" | head -1
```

وضعیت `200` یعنی مخزن وجود دارد.

## ۷. آزمودن سرعت دانلود

```bash
~/Mirava/check_mirrors.sh --fastest OpenSUSE
```

اسکریپت مخزن OSS نسخه شما را روی هر مورد اعتبارسنجی می‌کند، از هر مورد معتبر دو بار نمونه می‌گیرد، جدولی رتبه‌بندی‌شده بر حسب Mbps چاپ می‌کند و می‌پرسد `Apply '<name>' using the detected zypper backend? [y/N]`. برای فقط اندازه‌گیری `N` بزنید.

## ۸. بررسی وجود بسته

میرور را به‌عنوان یک مخزن موقت و غیرفعال اضافه کنید و بدون دست زدن به پیکربندی واقعی جست‌وجو کنید:

```bash
sudo zypper addrepo --disable "$MIRROR/tumbleweed/repo/oss" mirava-test
sudo zypper --plus-content mirava-test search -s --repo mirava-test htop
sudo zypper removerepo mirava-test
```

ردیفی با `htop` و یک نسخه یعنی میرور آن را دارد. روی Leap از مسیر Leap در مرحله ۶ استفاده کنید.

## ۹. پیکربندی Zypper برای استفاده از میرور

ابتدا پشتیبان بگیرید:

```bash
sudo cp -a /etc/zypp/repos.d /root/zypp-repos.d.bak
```

### روش الف (پیشنهادی): check\_mirrors.sh

```bash
~/Mirava/check_mirrors.sh --system-repo
```

`y` بزنید. روی Tumbleweed اسکریپت `/etc/zypp/repos.d/mirava.repo` را با بخش‌هایی مانند این می‌نویسد:

```
[mirava-oss]
name=Mirava Tumbleweed OSS - IUT (Isfahan University of Technology)
enabled=1
autorefresh=1
baseurl=https://repo.iut.ac.ir/opensuse/tumbleweed/repo/oss
type=rpm-md
gpgcheck=1
priority=1
```

به‌علاوه `mirava-non-oss` و `mirava-update` اگر میرور داشته باشد (روی Leap: `mirava-update-oss` و `mirava-update-non-oss`). هر مخزن جدید را با `zypper --non-interactive --gpg-auto-import-keys refresh` تازه می‌کند، پیام `✅ Mirava Zypper repositories applied with priority 1. Backup: /var/backups/mirava/zypper-...` را چاپ می‌کند و اگر تازه‌سازی شکست بخورد فایل را حذف می‌کند. اجرای بدون اپراتور: `~/Mirava/check_mirrors.sh --apply-system-repo --yes`.

وقتی `download.opensuse.org` در دسترس نیست، مخازن پیش‌فرض را غیرفعال کنید (از نام‌هایی که `zypper lr` نشان می‌دهد استفاده کنید):

```bash
sudo zypper modifyrepo --disable repo-oss repo-non-oss repo-update
```

روی MicroOS، Aeon و Kalpa پس از آن بسته‌ها را با `sudo transactional-update pkg install <name>` نصب و راه‌اندازی مجدد کنید.

### روش ب (میروری که خودتان انتخاب می‌کنید): افزودن دستی مخازن

Tumbleweed:

```bash
sudo zypper addrepo --priority 1 --refresh "$MIRROR/tumbleweed/repo/oss" mirava-oss
sudo zypper addrepo --priority 1 --refresh "$MIRROR/update/tumbleweed" mirava-update
sudo zypper --gpg-auto-import-keys refresh
```

Leap (بک‌اسلش، `$releasever` را نگه می‌دارد تا Zypper آن را پر کند):

```bash
sudo zypper addrepo --priority 1 --refresh "$MIRROR/distribution/leap/\$releasever/repo/oss" mirava-oss
sudo zypper addrepo --priority 1 --refresh "$MIRROR/update/leap/\$releasever/oss" mirava-update
sudo zypper --gpg-auto-import-keys refresh
```

## ۱۰. بررسی پیکربندی جدید

```bash
zypper lr -P
zypper info htop
```

`zypper lr -P` مخازن را با اولویتشان فهرست می‌کند؛ مخازن `mirava-*` اولویت `1` دارند. `zypper info htop` مقدار `Repository : Mirava ...` را نشان می‌دهد.

## ۱۱. بازگرداندن پیکربندی اصلی

```bash
sudo rm -f /etc/zypp/repos.d/mirava.repo
sudo zypper removerepo mirava-oss mirava-update 2>/dev/null
sudo zypper modifyrepo --enable repo-oss repo-non-oss repo-update
sudo zypper refresh
```

خط دوم فقط پس از روش ب لازم است. بازگردانی کامل از نسخه خودتان: `sudo rm -rf /etc/zypp/repos.d && sudo cp -a /root/zypp-repos.d.bak /etc/zypp/repos.d`.

## ۱۲. رفع اشکال و خطاهای رایج

| پیام | علت | راه‌حل |
| --- | --- | --- |
| `Selected mirror lacks openSUSE Leap 16.0 OSS metadata.` | میرور نسخه شما را ندارد یا ساختار دیگری دارد | چیزی تغییر نکرد؛ میرور دیگری انتخاب کنید یا روش ب را با مسیر واقعی میرور به‌کار ببرید |
| `Repository 'repo-oss' is invalid` یا مهلت‌های طولانی روی `download.opensuse.org` | مخازن پیش‌فرض در دسترس نیستند | مانند روش الف غیرفعالشان کنید |
| `zypper refresh failed; rolling back Mirava repo file.` | فراداده خراب یا مشکل کلید | چیزی تغییر نکرد؛ دوباره امتحان کنید |
| `Signature verification failed` | کلید مخزن جدید | `sudo zypper --gpg-auto-import-keys refresh` را اجرا کنید و مطمئن شوید اثر انگشت کلید متعلق به openSUSE است |
| نبود بسته‌ها روی Tumbleweed ARM | مسیرهای x86\_64 اعمال شده | بازگردانی کنید؛ مسیر `ports/aarch64/tumbleweed` را دستی به‌کار ببرید |
| `Zypper auto-apply is only enabled on openSUSE.` | `ID` از نوع openSUSE نیست (مثلاً SLES) | SLES پشتیبانی نمی‌شود |

## ابزارهای زبان و کانتینر

npm، pip، Go، Cargo، Composer و Docker در همه توزیع‌های لینوکس به یک شکل تغییر داده می‌شوند: صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را دنبال کنید. اگر sudo پیام `command not found` داد، از `sudo "$(command -v mirava)"` استفاده کنید.
