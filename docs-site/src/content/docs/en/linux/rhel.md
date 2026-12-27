---
title: "Red Hat Enterprise Linux (RHEL)"
description: "RHEL is not supported by Mirava’s repository tools: RHEL’s own packages come from Red Hat’s subscription CDN, and the script treats RHEL as an unsupported…"
---

RHEL is not supported by Mirava’s repository tools: RHEL’s own packages come from Red Hat’s subscription CDN, and the script treats RHEL as an unsupported derivative. Mirava still helps on RHEL with EPEL mirrors (configured by hand) and with language tools.

## 1. Introduction

RHEL installs software with DNF from repositories that `subscription-manager` writes to `/etc/yum.repos.d/redhat.repo`. Access to `cdn.redhat.com` needs entitlement certificates, so a public mirror cannot stand in for BaseOS and AppStream. Organizations that need offline RHEL content use Red Hat Satellite or a local repository synced from the CDN.

What Mirava does on RHEL, from source:

- **`check_mirrors.sh`** reads `ID=rhel`, which is not one of its supported IDs. It falls back to `ID_LIKE="fedora"`, benchmarks *Fedora* mirrors (not useful for RHEL), and refuses to apply: `Detected 'rhel' is a derivative/unsupported auto-apply target`.
- **The mirava CLI** has no DNF support.
- **The mirror list** has one entry tagged `RHEL` (`http://mirror.aminidc.com`) and six tagged `EPEL`. Check with the mirror operator what the RHEL entry contains before relying on it.

## 2. Supported versions and architectures

| Item | RHEL 8, 9, 10 on x86\_64 | ARM64 (aarch64) |
| --- | --- | --- |
| mirava CLI binary (language tools) | Yes | Yes |
| BaseOS and AppStream through Mirava | No | No |
| EPEL through a Mirava mirror (manual) | Yes | Yes, if the mirror carries `aarch64` |
| `check_mirrors.sh` apply | No | No |

## 3. Install Mirava CLI

```bash
cd /tmp
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/mirava-linux-amd64.tar.gz
curl -LO https://github.com/MiravaOrg/mirava-cli/releases/latest/download/checksums.txt
sha256sum -c checksums.txt --ignore-missing
tar -xzf mirava-linux-amd64.tar.gz
sudo install -m 0755 mirava /usr/local/bin/mirava
```

On ARM64 use `mirava-linux-arm64.tar.gz`. RHEL’s sudo `secure_path` omits `/usr/local/bin`, so use `sudo "$(command -v mirava)"` for any command that needs root.

The script is optional on RHEL (benchmarking EPEL only):

```bash
sudo dnf install -y git curl python3
git clone https://github.com/MiravaOrg/Mirava.git ~/Mirava
chmod +x ~/Mirava/check_mirrors.sh
```

## 4. Verify the installation

```bash
mirava
~/Mirava/check_mirrors.sh --backend-info
```

Expected output on RHEL 9:

```
mirava cli version 0.3.3 -- Core version v0.4.6
OS ID:              rhel
Version:            9.6
Codename:           unknown
Package manager:    dnf
Repository family:  Fedora
Auto-apply backend: no
```

`Repository family: Fedora` is the script’s fallback guess and should be ignored on RHEL.

## 5. Find available mirrors

```bash
awk '/^- name:/{n=substr($0,9)} /^  url:/{u=$2} /^  - (EPEL|Fedora EPEL)$/{print n" -> "u}' ~/Mirava/mirrors_list.yaml
```

The EPEL entries include `MobinHost Full -> https://mirror.mobinhost.com` and `https://ir.epel.sindad.cloud`. EPEL usually lives at `<host>/epel/`.

```bash
MIRROR=https://mirror.mobinhost.com/epel
MAJOR=$(rpm -E %rhel)
ARCH=$(uname -m)
```

## 6. Test mirror availability

Check the EPEL metadata (manual curl):

```bash
curl -fsSI "$MIRROR/$MAJOR/Everything/$ARCH/repodata/repomd.xml" | head -1
```

`HTTP/1.1 200 OK` or `HTTP/2 200` means EPEL for your release is there. On RHEL 10 EPEL uses minor-version folders such as `10.1`; if the command returns 404, list the mirror’s `epel/` folder in a browser and use the folder that matches `rpm -E %rhel`.

## 7. Test download speed

```bash
~/Mirava/check_mirrors.sh --fastest EPEL
```

This ranks the EPEL entries by reachability and speed (Mbps). Because EPEL is not your detected system family, it offers nothing to apply. A manual single-mirror check: `curl -o /dev/null -w '%{speed_download}\n' "$MIRROR/$MAJOR/Everything/$ARCH/repodata/repomd.xml"`.

## 8. Check package availability

```bash
dnf --repofrompath=epel-test,"$MIRROR/$MAJOR/Everything/$ARCH" --repo=epel-test repoquery htop
```

A line such as `htop-0:3.3.0-5.el9.x86_64` means EPEL on that mirror has the package.

## 9. Configure DNF to use the mirror (manual, EPEL only)

Back up, then add an EPEL repo that points at the mirror:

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

If `dl.fedoraproject.org` is unreachable, download the key file from the mirror (`$MIRROR/RPM-GPG-KEY-EPEL-$MAJOR`) to `/etc/pki/rpm-gpg/` and change `gpgkey=` to `file:///etc/pki/rpm-gpg/RPM-GPG-KEY-EPEL-$MAJOR`. EPEL packages often need the CodeReady Builder repo: `sudo subscription-manager repos --enable codeready-builder-for-rhel-$MAJOR-$ARCH-rpms`.

## 10. Verify the new configuration

```bash
sudo dnf makecache --refresh
dnf repolist
dnf info htop
```

`mirava-epel` should appear in `dnf repolist`, and `dnf info htop` should show `Repository : mirava-epel`.

## 11. Restore the original configuration

```bash
sudo rm -f /etc/yum.repos.d/mirava-epel.repo
sudo dnf makecache --refresh
```

Or return the whole folder: `sudo rm -rf /etc/yum.repos.d && sudo cp -a /root/yum.repos.d.bak /etc/yum.repos.d`.

## 12. Troubleshooting and common errors

| Message | Cause | Fix |
| --- | --- | --- |
| `Detected 'rhel' is a derivative/unsupported auto-apply target` | Expected on RHEL | Use the manual EPEL steps |
| `This system is not registered with an entitlement server` | No subscription, so no BaseOS/AppStream | Register, or use Rocky Linux or AlmaLinux, which Mirava supports |
| `Curl error (6): Couldn't resolve host name ... cdn.redhat.com` | International access down | Not solvable with public mirrors; use Satellite or a local sync |
| `GPG check FAILED` on EPEL packages | Key not imported | Import the EPEL key as in step 9 |
| `nothing provides ...` for an EPEL package | CodeReady Builder not enabled | Enable it as in step 9 |

## Language and container tools

npm, pip, Go, Cargo, Composer and Docker are switched the same way on every Linux system: follow the [Language and container tools](/docs/en/language-tools/) page. RHEL ships Podman, not Docker; `set docker` applies only if you installed Docker Engine, and needs `sudo "$(command -v mirava)"`.
