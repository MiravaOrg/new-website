---
title: "راهنماهای لینوکس"
description: "توزیع خود را از فهرست منو انتخاب کنید. هر راهنما به‌تنهایی کامل است و فقط دستورهای همان توزیع را دارد. Rocky Linux و AlmaLinux یک راهنمای مشترک دارند."
---

توزیع خود را از فهرست منو انتخاب کنید. هر راهنما به‌تنهایی کامل است و فقط دستورهای همان توزیع را دارد. Rocky Linux و AlmaLinux یک راهنمای مشترک دارند.

نمی‌دانید چه توزیعی دارید؟ یک ترمینال باز کنید و اجرا کنید:

```bash
cat /etc/os-release
uname -m
```

خط `ID=` نام توزیع شما را نشان می‌دهد (`ubuntu`، `debian`، `linuxmint`، `pop`، `kali`، `arch`، `manjaro`، `endeavouros`، `fedora`، `rhel`، `rocky`، `almalinux`، `opensuse-leap`، `opensuse-tumbleweed`، `alpine`، `gentoo`، `nixos`). دستور `uname -m` برای سیستم‌های Intel و AMD مقدار `x86_64` و برای ARM شصت‌وچهاربیتی مقدار `aarch64` را چاپ می‌کند. اگر روی Raspberry Pi یا برد ARM دیگری هستید، ابتدا راهنمای «لینوکس روی ARM» را بخوانید.

## راهنماها

- [Ubuntu](/docs/linux/ubuntu/)
- [Debian](/docs/linux/debian/)
- [Linux Mint](/docs/linux/linux-mint/)
- [Pop!\_OS](/docs/linux/pop-os/)
- [Kali Linux](/docs/linux/kali/)
- [Arch Linux](/docs/linux/arch/)
- [Manjaro](/docs/linux/manjaro/)
- [EndeavourOS](/docs/linux/endeavouros/)
- [Fedora](/docs/linux/fedora/)
- [Red Hat Enterprise Linux (RHEL)](/docs/linux/rhel/)
- [Rocky Linux و AlmaLinux](/docs/linux/rocky-almalinux/)
- [openSUSE (Leap، Tumbleweed، MicroOS)](/docs/linux/opensuse/)
- [Alpine Linux](/docs/linux/alpine/)
- [Gentoo](/docs/linux/gentoo/)
- [NixOS](/docs/linux/nixos/)
- [لینوکس روی دستگاه‌های ARM](/docs/linux/arm/)
