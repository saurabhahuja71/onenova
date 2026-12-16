---
title: "Install MATE Desktop on Oracle Linux 10"
description: "A short, tested walkthrough for installing the MATE desktop environment on Oracle Linux 10 with the skip77 COPR repository and DNF package group metadata."
pubDate: 2026-12-16
author: "Saurabh Ahuja"
tags:
  - oracle-linux
  - oracle-linux-10
  - mate
  - dnf
  - linux
featured: false
draft: false
---

Oracle Linux 10 installs GNOME by default when you choose a graphical environment, but some users prefer MATE's traditional panel-and-menu desktop. At the time of writing, the shortest working route I tested on Oracle Linux 10 is to enable Oracle's **CodeReady Builder** repository, enable the **skip77/MateDesktop-EL10** COPR repository, and install its `MATE-Desktop` package group.

This is a package-based installation, not a custom Oracle Linux installer image. It is also worth being clear about the source: COPR is a community build service, and this repository is not an Oracle-supported software channel. Review the repository and package contents for your environment before using it on a production system.

## Prerequisites

Start with an updated Oracle Linux 10 system and a user with `sudo` access. A graphical base installation such as **Server with GUI** is a convenient starting point, but the commands below are the important part of the procedure.

Check that the system is Oracle Linux 10:

```bash
cat /etc/oracle-release
```

If the output is not Oracle Linux 10, stop and use instructions for the release you actually installed. Repository builds are release-specific.

## Enable CodeReady Builder

Some dependencies needed by the EL10 MATE packages are supplied through Oracle Linux's CodeReady Builder repository. It is disabled by default, so enable it before enabling COPR:

```bash
sudo dnf config-manager --enable ol10_codeready_builder
```

Oracle describes CodeReady Builder as a developer repository, with limited support for package-installation help. It is not the same thing as the third-party MATE COPR repository, and enabling one does not enable the other.

Confirm that it is enabled:

```bash
sudo dnf repolist | grep -i codeready
```

## Enable the MATE repository

Enable the EL10 x86_64 build from COPR:

```bash
sudo dnf copr enable skip77/MateDesktop-EL10 rhel+epel-10-x86_64
```

DNF may ask you to confirm the repository configuration. Read the prompt and accept only if you understand that this adds a third-party repository to the machine.

If `dnf copr` is not available, install the DNF plugin package first and retry:

```bash
sudo dnf install -y dnf-plugins-core
```

## Find and install the MATE desktop group

List the available groups and filter for MATE:

```bash
sudo dnf group list --available | grep -i mate
```

On the system I tested, the group appeared as `MATE-Desktop`. Install it with:

```bash
sudo dnf group install -y MATE-Desktop
```

DNF resolves the MATE desktop components and their dependencies. The exact package count and transaction details can change as the repository is rebuilt, so review the transaction summary before allowing it on a machine where package changes need approval.

## Reboot and select MATE

After the transaction completes, reboot:

```bash
sudo reboot
```

At the login screen, select your user first, but do not enter the password yet. Open the **session selector**—normally a gear icon near the sign-in button or in the lower-right corner—and choose **MATE** or **MATE Session**. Then enter the password and sign in. GDM normally remembers the last session selected for that user, so after choosing MATE once, later logins should return to MATE.

This distinction is important:

- **Display manager:** GDM (or LightDM) displays the graphical login screen.
- **Desktop session:** MATE or GNOME is the session selected from that login screen.
- **System boot target:** `graphical.target` only means “start a graphical login”; it does not choose GNOME or MATE.

Therefore, do not replace GDM just because the machine initially logs into GNOME. First log out, select **MATE** from the gear menu, and sign in again. If MATE is not listed, check that its session file and manager are installed:

```bash
rpm -q mate-session-manager mate-panel
ls /usr/share/xsessions/ | grep -i mate
```

If the session file exists but the selector is still missing, restart the display manager or reboot:

```bash
sudo systemctl restart display-manager
```

This ends the current graphical login, so save work first. A reboot is the safer option on a remote or production system.

## Verify the session

Once logged in, open a terminal and check the desktop session:

```bash
echo "$XDG_CURRENT_DESKTOP"
echo "$XDG_SESSION_DESKTOP"
rpm -q mate-desktop mate-panel caja mate-terminal
```

The first two commands should identify the MATE session, and the RPM query should print installed package versions rather than `package ... is not installed`. You can also confirm the running display manager and graphical boot target with:

```bash
systemctl get-default
systemctl status display-manager --no-pager
```

The normal graphical target is `graphical.target`. The display-manager service may remain GDM or may be a different manager depending on the base installation; MATE does not require replacing GDM just to start a session.

## Troubleshooting

### The COPR command is unknown

Install the DNF plugins and retry:

```bash
sudo dnf install -y dnf-plugins-core
sudo dnf copr enable skip77/MateDesktop-EL10 rhel+epel-10-x86_64
```

### The MATE group does not appear

Refresh repository metadata and list groups again:

```bash
sudo dnf clean metadata
sudo dnf makecache
sudo dnf group list --available | grep -i mate
```

If it still does not appear, check that the COPR repository was enabled for the correct EL10 x86_64 target:

```bash
sudo dnf repolist | grep -i mate
```

Do not substitute an EL9 or Fedora build on Oracle Linux 10 just because it has a similar name.

### MATE is installed but is not offered at login

Confirm that the packages and X11 session file are installed, log out, and inspect the gear/session selector after selecting your user. A reboot also helps ensure that the session files and desktop services are picked up:

```bash
rpm -q mate-session-manager mate-panel
ls /usr/share/xsessions/ | grep -i mate
sudo reboot
```

If you deliberately want to replace GDM with LightDM, treat that as a separate configuration decision. The display manager is not required to be changed in order to run MATE:

```bash
sudo dnf install -y lightdm lightdm-gtk
sudo systemctl disable gdm
sudo systemctl enable lightdm
sudo reboot
```

After reboot, choose **MATE** in the LightDM session menu. Do not run both display managers as competing enabled services; keep exactly one enabled login manager.

### Should I remove GNOME?

No. Installing MATE alongside GNOME is generally the safer first step. Keep the existing desktop until you have logged into MATE and confirmed that display, networking, audio, suspend, and any remote-access tools work as expected.

## Summary

The tested OL10 path is:

```bash
sudo dnf config-manager --enable ol10_codeready_builder
sudo dnf copr enable skip77/MateDesktop-EL10 rhel+epel-10-x86_64
sudo dnf group list --available | grep -i mate
sudo dnf group install -y MATE-Desktop
```

The approach is similar in spirit to the earlier [MATE on Oracle Linux 9 walkthrough](https://slappingiron.com/2025/02/27/installing-mate-on-ol9/), but the repository and package availability are different for OL10. Always verify the release, repository target, installed packages, and actual login session on the machine you changed.

## Links

- [skip77/MateDesktop-EL10 COPR build results](https://download.copr.fedorainfracloud.org/results/skip77/MateDesktop-EL10/rhel%2Bepel-10-x86_64/)
- [Oracle Linux DNF guide: enable `ol10_codeready_builder`](https://docs.oracle.com/en/learn/ol-dnf/)
- [Oracle Linux 10 documentation](https://docs.oracle.com/en/operating-systems/oracle-linux/10/)
- [Installing MATE on OL9](https://slappingiron.com/2025/02/27/installing-mate-on-ol9/)
