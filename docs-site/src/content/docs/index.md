---
title: "راهنمای جامع Mirava برای همه سیستم‌عامل‌ها"
description: "راهنمای گام‌به‌گام Mirava برای همه سیستم‌عامل‌ها: نصب CLI، آزمودن میرورهای ایران، تغییر مدیر بسته و بازگرداندن تنظیمات."
---

به‌روزرسانی: ۱ دی ۱۴۰۵ (۲۲ دسامبر ۲۰۲۶)

## راهنمای استفاده از این کتابچه

راهنمای سیستم‌عامل خود را (فهرست پایین) باز کنید و از ابتدا تا انتها دنبال کنید. هر راهنما نصب CLI، پیدا کردن و آزمودن میرورها، تغییر مدیر بسته سیستم، بررسی و بازگرداندن تغییر، و رفع اشکال را پوشش می‌دهد و فقط دستورهای همان سیستم را دارد. سیستم‌هایی که رفتار یکسانی دارند یک راهنمای مشترک دارند (Rocky Linux و AlmaLinux، ویندوز ۱۰ و ۱۱، مک‌های Apple Silicon و Intel)، و ابزارهای زبان‌های برنامه‌نویسی و کانتینر که همه‌جا یکسان کار می‌کنند یک صفحه مشترک دارند. ادعاهای پشتیبانی از خواندن کد منبع رسمی در سازمان [MiravaOrg](https://github.com/MiravaOrg) در GitHub آمده است، نه از متن‌های تبلیغاتی.

Mirava فهرستی گزینش‌شده از میرورهای بسته در ایران است، به‌همراه دو ابزار رسمی که این میرورها را می‌آزمایند و سیستم شما را به آن‌ها منتقل می‌کنند. این دو ابزار کارهای متفاوتی انجام می‌دهند و بیشتر راهنماها از هر دو استفاده می‌کنند.

| ابزار | چیست | روی چه سیستمی اجرا می‌شود | پیکربندی کدام بخش را می‌تواند تغییر دهد |
| --- | --- | --- | --- |
| [mirava CLI](https://github.com/MiravaOrg/mirava-cli) (`mirava`) نسخه 0.3.3، هسته v0.4.6 | برنامه‌ای به زبان Go که یک میرور را می‌آزماید (`status`، `package`، `speed`) و یک ابزار را به آن منتقل می‌کند (`set`، `get`، `reset`) | لینوکس، macOS و ویندوز روی x86\_64 و ARM64 | APT در Ubuntu و Debian، Pacman در Arch، npm، pip، Go، Cargo، Composer، Docker (لینوکس) |
| [check\_mirrors.sh](https://github.com/MiravaOrg/Mirava) نسخه 3.4.1 | اسکریپت Bash که فهرست میرورها را می‌خواند، همه گزینه‌های توزیع شما را محک می‌زند و می‌تواند سریع‌ترین را اعمال کند | فقط لینوکس | APT (Ubuntu، Debian)، DNF/YUM (Fedora، Rocky، AlmaLinux، CentOS)، Pacman (Arch، Manjaro)، APK (Alpine)، Zypper (openSUSE) |
| [mirrors\_list.yaml](https://github.com/MiravaOrg/Mirava/blob/main/mirrors_list.yaml) | خود فهرست میرورها: ۱۰۰ مورد، هر کدام با نشانی و نوع بسته‌هایی که ارائه می‌دهد | هر جا قابل خواندن است، یا در [miravaorg.ir](https://miravaorg.ir) | هیچ؛ فقط داده است |

سه قاعده در همه راهنماها رعایت می‌شود:

1. **پیش از تغییر، بیازمایید.** هر راهنما پیش از تغییر هر پیکربندی، `status`، `package` و `speed` را روی میرور اجرا می‌کند.
2. **ابتدا خودتان پشتیبان بگیرید.** اگر `set` را دو بار اجرا کنید، پشتیبانی که خود CLI می‌گیرد بازنویسی می‌شود (جزئیات در هر راهنما)، پس هر راهنما پیش از هر تغییر یک نسخه پشتیبان جداگانه می‌سازد.
3. **از نشانی واقعی مخزن استفاده کنید.** چند مورد از فهرست به یک صفحه توضیحات اشاره می‌کنند (مثلاً `https://liara.ir/mirrors`)، نه به مخزن. صفحه را باز کنید، نشانی مخزن را کپی کنید و با `status` تأیید کنید.

دستورهای این کتابچه از کد منبع mirava-cli در commit c8238e2 (۱۱ دسامبر ۲۰۲۶)، mirava-core v0.4.6 و Mirava v3.4.1 خوانده شده‌اند. خروجی‌های مورد انتظار دقیقاً همان خطوطی است که کد چاپ می‌کند؛ سرعت، نسخه‌ها و کدهای وضعیت روی سیستم شما فرق خواهد کرد.

## انتخاب راهنما

| خانواده | مدیر بسته | راهنماها |
| --- | --- | --- |
| خانواده Debian و Ubuntu | APT | [Ubuntu](/docs/linux/ubuntu/) · [Debian](/docs/linux/debian/) · [Linux Mint](/docs/linux/linux-mint/) · [Pop!\_OS](/docs/linux/pop-os/) · [Kali Linux](/docs/linux/kali/) |
| خانواده Arch | Pacman | [Arch Linux](/docs/linux/arch/) · [Manjaro](/docs/linux/manjaro/) · [EndeavourOS](/docs/linux/endeavouros/) |
| خانواده Red Hat | DNF | [Fedora](/docs/linux/fedora/) · [RHEL](/docs/linux/rhel/) · [Rocky Linux و AlmaLinux](/docs/linux/rocky-almalinux/) |
| سایر توزیع‌های لینوکس | Zypper، APK، Portage، Nix | [openSUSE](/docs/linux/opensuse/) · [Alpine Linux](/docs/linux/alpine/) · [Gentoo](/docs/linux/gentoo/) · [NixOS](/docs/linux/nixos/) |
| بردهای ARM | بسته به توزیع | [لینوکس روی ARM](/docs/linux/arm/) |
| ویندوز | Winget، Chocolatey (پشتیبانی نمی‌شوند) | [ویندوز ۱۰ و ۱۱](/docs/desktop/windows/) · [Windows Server](/docs/desktop/windows-server/) |
| macOS | Homebrew (پشتیبانی نمی‌شود) | [macOS (Apple Silicon و Intel)](/docs/desktop/macos/) |
| FreeBSD | pkg (فقط دستی) | [FreeBSD](/docs/desktop/freebsd/) |
| همه سیستم‌ها | npm، pip، Go، Cargo، Composer، Docker | [ابزارهای زبان و کانتینر](/docs/language-tools/) |

جدول پشتیبانی پایین نشان می‌دهد ابزارهای Mirava روی هر سیستم تا کجا کار می‌کنند.

## جدول پشتیبانی تأییدشده

در نُه توزیع لینوکس، یکی از ابزارهای رسمی Mirava می‌تواند مدیر بسته سیستم را تغییر دهد؛ روی بقیه سیستم‌ها هم CLI برای آزمودن میرورها و تغییر مدیر بسته زبان‌های برنامه‌نویسی کار می‌کند. «آزمودن» یعنی `status`، `package` و `speed`؛ «تغییر» یعنی یک دستور Mirava پیکربندی مدیر بسته را بازنویسی می‌کند.

| سیستم | مدیر بسته اصلی | نصب mirava CLI | آزمودن مخزن اصلی با CLI | تغییر مخزن اصلی با CLI | تغییر مخزن اصلی با check\_mirrors.sh | نتیجه |
| --- | --- | --- | --- | --- | --- | --- |
| Ubuntu (x86\_64) | APT | بله | بله (`mirava ubuntu`) | ناقص: فقط `main` و فقط بخش release | بله، کامل (همه بخش‌ها و کامپوننت‌ها) | پشتیبانی می‌شود |
| Ubuntu (ARM64) | APT (ubuntu-ports) | بله | بله | خیر: `/ubuntu` را می‌نویسد ولی ARM64 به `/ubuntu-ports` نیاز دارد | بله (`ubuntu-ports` را بررسی می‌کند) | از طریق اسکریپت |
| Debian | APT | بله | بله (`mirava debian`) | ناقص: فقط `main`، بدون updates و security | بله، کامل | پشتیبانی می‌شود |
| Linux Mint | APT | بله | فقط پایه Ubuntu | خیر: نام رمز Mint را می‌نویسد و apt خطا می‌دهد | فقط محک‌زنی | فقط آزمودن |
| Pop!\_OS | APT | بله | فقط پایه Ubuntu | خیر: `system.sources` فعال می‌ماند | فقط محک‌زنی | فقط آزمودن |
| Kali Linux | APT | بله | خیر: status فقط مجموعه‌های Debian را بررسی می‌کند | خیر: منابع را خراب می‌کند | فقط محک‌زنی (Debian، نه Kali) | پشتیبانی نمی‌شود |
| Arch Linux (x86\_64) | Pacman | بله | بله (`mirava pacman`) | بله، کل mirrorlist را جایگزین می‌کند | بله، میرورهای پشتیبان را نگه می‌دارد | پشتیبانی می‌شود |
| Manjaro | Pacman | بله | خیر: ساختار Manjaro فرق دارد | خیر: ساختار Arch را می‌نویسد | بله (با توجه به شاخه) | از طریق اسکریپت |
| EndeavourOS | Pacman | بله | فقط مخازن Arch | فقط مخازن Arch | فقط محک‌زنی | ناقص |
| Fedora | DNF | بله | خیر (`yum`/`dnf` در هسته پیاده نشده) | خیر | بله | از طریق اسکریپت |
| RHEL | DNF | بله | خیر | خیر | خیر (مشتق شناخته می‌شود) | پشتیبانی نمی‌شود |
| Rocky Linux، AlmaLinux | DNF | بله | خیر | خیر | بله | از طریق اسکریپت |
| openSUSE Leap، Tumbleweed | Zypper | بله | خیر | خیر | بله | از طریق اسکریپت |
| Alpine Linux | APK | بله (باینری ایستا) | خیر | خیر | بله | از طریق اسکریپت |
| Gentoo | Portage | بله | خیر | خیر | خیر | پشتیبانی نمی‌شود |
| NixOS | Nix | بله | خیر | خیر | خیر | پشتیبانی نمی‌شود |
| ویندوز ۱۰، ۱۱، Server | Winget، Chocolatey | بله (x64، ARM64) | خیر | خیر | خیر (فقط لینوکس) | فقط ابزارهای زبان |
| macOS (Apple Silicon، Intel) | Homebrew | بله | خیر | خیر | خیر (فقط لینوکس) | فقط ابزارهای زبان |
| FreeBSD | pkg | فقط ساخت از کد منبع | خیر | خیر | خیر | فقط ابزارهای زبان، اجرا تأیید نشده |

ابزارهای زبان و کانتینر روی هر سیستمی که CLI اجرا شود یکسان‌اند: npm، pip، ماژول‌های Go، Cargo و Composer همه‌جا قابل آزمودن و تغییرند؛ Docker فقط روی لینوکس قابل تغییر است. صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)» را ببینید.

### تفاوت مدیرهای بسته اصلی

| مدیر بسته | در کدام سیستم‌ها | محل پیکربندی میرور | دستور به‌روزرسانی فهرست | شکل نشانی میرور |
| --- | --- | --- | --- | --- |
| APT | Ubuntu، Debian، Mint، Pop!\_OS، Kali | `/etc/apt/sources.list` (قالب قدیمی) یا `/etc/apt/sources.list.d/*.sources` (deb822، در Ubuntu 24.04 به بعد و Debian 13 به بعد) | `sudo apt update` | `<host>/ubuntu` یا `<host>/debian` که `dists/<codename>/` زیر آن است |
| Pacman | Arch، Manjaro، EndeavourOS | `/etc/pacman.d/mirrorlist` | `sudo pacman -Syu` (هرگز `-Sy` به‌تنهایی) | Arch: `<host>/archlinux/$repo/os/$arch`؛ Manjaro: `<host>/manjaro/<branch>/$repo/$arch` |
| DNF | Fedora، RHEL، Rocky، AlmaLinux | `/etc/yum.repos.d/*.repo` | `sudo dnf makecache --refresh` | Fedora: `<host>/fedora/linux/releases/<ver>/Everything/<arch>/os`؛ Rocky و Alma: `<host>/<distro>/<major>/BaseOS/<arch>/os` |
| Zypper | openSUSE | `/etc/zypp/repos.d/*.repo` | `sudo zypper refresh` | `<host>/opensuse/distribution/leap/<ver>/repo/oss` یا `<host>/opensuse/tumbleweed/repo/oss` |
| APK | Alpine | `/etc/apk/repositories` | `sudo apk update` | `<host>/alpine/<branch>/main` |
| Portage | Gentoo | `GENTOO_MIRRORS` در `/etc/portage/make.conf` | `emerge --sync` | `<host>/gentoo` |
| Nix | NixOS | `nix.settings.substituters` در `/etc/nixos/configuration.nix` | `nixos-rebuild switch` | نشانی یک binary cache |
| Homebrew | macOS | متغیرهای محیطی `HOMEBREW_*` | `brew update` | هیچ میرور Mirava ارائه نمی‌دهد |
| Winget، Chocolatey | ویندوز | منابع Winget و Chocolatey | `winget source update` | هیچ میرور Mirava ارائه نمی‌دهد |
| pkg | FreeBSD | `/usr/local/etc/pkg/repos/*.conf` | `pkg update -f` | شبیه `<host>/freebsd-pkg/${ABI}/latest`؛ میرور را بررسی کنید |

### دسترسی root، sudo و برنامه mirava

آزمودن به هیچ دسترسی ویژه‌ای نیاز ندارد. تغییر فایل‌های سیستم نیاز دارد:

- `mirava set` و `mirava reset` برای `ubuntu`، `debian`، `pacman` و `docker` در `/etc` می‌نویسند و اگر فرایند root نباشد اجرا نمی‌شوند (`writing ... requires root; re-run with sudo`).
- `mirava set` برای `npm`، `pypi`، `go`، `cargo` و `composer` در پیکربندی کاربر خودتان می‌نویسد. برای این‌ها از sudo استفاده نکنید، وگرنه تغییر در پیکربندی root اعمال می‌شود نه شما.
- `check_mirrors.sh` هر جا لازم باشد خودش `sudo` یا `doas` را صدا می‌زند، پس آن را با کاربر عادی اجرا کنید.
- در Fedora، RHEL، Rocky و AlmaLinux، تنظیم `secure_path` در sudo شامل `/usr/local/bin` نیست، پس `sudo mirava` خطای `command not found` می‌دهد. در این سیستم‌ها، و هر جا این خطا را دیدید، از `sudo "$(command -v mirava)" ...` استفاده کنید.

### سیستم‌های تغییرناپذیر (immutable) و مبتنی بر image

سیستم‌های تغییرناپذیر سیستم‌عامل را فقط‌خواندنی نگه می‌دارند و آن را با ابزارهای image تغییر می‌دهند، پس تغییر میرور در آن‌ها دقت بیشتری می‌خواهد:

- **Fedora Silverblue، Kinoite، CoreOS:** ابزار rpm-ostree پوشه `/etc/yum.repos.d/` را می‌خواند که قابل نوشتن می‌ماند. Mirava وجود rpm-ostree را تشخیص نمی‌دهد؛ مخزن را مطابق راهنمای Fedora دستی پیکربندی کنید.
- **openSUSE MicroOS، Aeon، Kalpa:** `check_mirrors.sh` آن‌ها را openSUSE می‌شناسد و `/etc/zypp/repos.d/mirava.repo` را می‌نویسد، که کار می‌کند چون `/etc` قابل نوشتن است. بعد از آن بسته‌ها را با `sudo transactional-update pkg install <name>` نصب کنید.
- **NixOS:** پیکربندی اعلانی است و Mirava از Nix پشتیبانی نمی‌کند. راهنمای NixOS را ببینید.
- **Ubuntu Core، SteamOS، Endless OS:** بسته‌ها از snap، Flatpak یا image می‌آیند و هیچ ابزار Mirava کاربرد ندارد.

### قاعده نشانی میرور برای CLI

CLI نشانی خود مخزن را می‌گیرد، نه صفحه اصلی میرور را، با یک استثنا:

- `mirava ubuntu status`، `package` و `speed` نشانی خود آرشیو Ubuntu را می‌گیرند، مثلاً `https://mirror.example.ir/ubuntu/`.
- `mirava set ubuntu` و `mirava set debian` **فقط host** را می‌گیرند (`https://mirror.example.ir`) و خودشان `/ubuntu` یا `/debian` را اضافه می‌کنند. بررسی داخلی آن‌ها host را بدون این پسوند می‌آزماید و برای همین روی تقریباً همه میرورها شکست می‌خورد. راهنماهای Ubuntu و Debian روش امن را نشان می‌دهند: نشانی کامل را با `status` تأیید کنید و سپس `set` را با `--force` اجرا کنید.
- نشانی بدون `http://` یا `https://` به‌صورت `https://` در نظر گرفته می‌شود.

## ابزارهای زبان و کانتینر

npm، pip، ماژول‌های Go، Cargo، Composer و Docker روی هر سیستمی که CLI اجرا شود یکسان کار می‌کنند، پس فقط یک بار، در صفحه «[ابزارهای زبان و کانتینر](/docs/language-tools/)»، توضیح داده شده‌اند: هر `set` چه چیزی را تغییر می‌دهد، چطور پشتیبان بگیرید، بررسی و بازگردانی کنید، هر ابزار تنظیمش را روی لینوکس، macOS و ویندوز کجا ذخیره می‌کند، و نکته‌های مخصوص سیستم‌های خاص. راهنماهای سیستم‌عامل به جای تکرار، به آن صفحه ارجاع می‌دهند.

## مدیرهای بسته و منابع پشتیبانی‌نشده

هیچ ابزار رسمی Mirava مدیرهای بسته زیر را پیکربندی نمی‌کند؛ راهنماهایی که به آن‌ها اشاره می‌کنند مراحل دستی می‌دهند و آن‌ها را «دستی» علامت می‌زنند تا بدانید Mirava این کار را انجام نمی‌دهد.

| مدیر بسته یا منبع | وضعیت در Mirava | شاهد |
| --- | --- | --- |
| DNF، YUM (آزمودن) | در CLI و هسته پیاده نشده؛ تغییر فقط با `check_mirrors.sh` | README هسته، `yum` و `dnf` را «هنوز پیاده نشده» می‌خواند |
| Zypper، APK (آزمودن) | در CLI نیست؛ تغییر فقط با `check_mirrors.sh` | دستور `zypper` یا `apk` در mirava-cli وجود ندارد |
| Portage (Gentoo) | هیچ‌کدام از دو ابزار پشتیبانی نمی‌کنند | هیچ ابزاری `emerge` را تشخیص نمی‌دهد |
| Nix (NixOS) | هیچ‌کدام از دو ابزار پشتیبانی نمی‌کنند؛ هیچ Nix cache در فهرست نیست | هیچ ابزاری `nix` را تشخیص نمی‌دهد |
| Homebrew | پشتیبانی نمی‌شود؛ هیچ میرور Homebrew در فهرست نیست | دستور `brew` نیست؛ هیچ موردی با برچسب Homebrew نیست |
| Winget، Chocolatey، Scoop | پشتیبانی نمی‌شوند | هیچ دستوری برای مدیرهای بسته ویندوز نیست |
| FreeBSD pkg | پشتیبانی نمی‌شود؛ چهار مورد فهرست فایل‌های FreeBSD دارند | دستور `pkg` و باینری FreeBSD وجود ندارد |
| NuGet | پشتیبانی نمی‌شود («هنوز پیاده نشده»)؛ میرورهایش در فهرست هست | README هسته |
| Maven، Gradle، Yarn، Terraform، CRAN | ابزارها پشتیبانی نمی‌کنند؛ میرورهایشان در فهرست هست | دستور متناظری در CLI نیست |
| میرورهای Cargo | CLI از Cargo پشتیبانی می‌کند، ولی فهرست هیچ میرور Cargo ندارد | هیچ موردی با برچسب Cargo نیست |
| Snap، Flatpak، ابزارهای AUR | پشتیبانی نمی‌شوند | در هیچ ابزار Mirava ذکر نشده‌اند |
| مخازن Arch Linux ARM، Manjaro و Kali در CLI | دستورهای `pacman` و `debian` در CLI پشتیبانی نمی‌کنند | status فقط مسیرهای `x86_64` آرچ و نام مجموعه‌های Debian را بررسی می‌کند |

برنامه تعاملی [mirava-tui](https://github.com/MiravaOrg/mirava-tui) (`pip install mirava-tui`) هم دسترس‌پذیری و وجود بسته‌ها را بررسی می‌کند، ولی دستوری با همان نام `mirava` نصب می‌کند. اگر هر دو نصب باشند، هر کدام زودتر در `PATH` بیاید اجرا می‌شود؛ با اجرای `mirava` بررسی کنید (CLI این را چاپ می‌کند: `mirava cli version 0.3.3 -- Core version v0.4.6`).

## منابع و روش تأیید

- [mirava-cli](https://github.com/miravaOrg/mirava-cli)، نسخه v0.3.3 (همان کد شاخه main در commit c8238e2، ۱۱ دسامبر ۲۰۲۶)
- [mirava-core](https://github.com/miravaOrg/mirava-core) نسخه v0.4.6، کتابخانه‌ای که CLI از آن استفاده می‌کند
- [Mirava](https://github.com/MiravaOrg/Mirava): check\_mirrors.sh نسخه 3.4.1 و mirrors\_list.yaml (۱۰۰ میرور)
- [miravaorg.ir](https://miravaorg.ir)، فهرست عمومی میرورها

همه ادعاهای پشتیبانی از خواندن همین کد منبع آمده است. خروجی‌های مورد انتظار از پیام‌هایی که کد چاپ می‌کند کپی شده‌اند. ابزارها برای این کتابچه روی تک‌تک سیستم‌عامل‌ها اجرا نشده‌اند: نسخه‌های FreeBSD، ARM سی‌ودوبیتی و RISC-V کامپایل شدند ولی اجرا نشدند. اگر چیزی متفاوت از راهنما دیدید، کد منبع ملاک است؛ لطفاً تفاوت را در [مخزن Mirava](https://github.com/MiravaOrg/Mirava/issues) گزارش کنید.
