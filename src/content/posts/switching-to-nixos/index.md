---
title: Switching to NixOS
published: 2026-12-11
description: One flake, 3 machines, one Mac using nix-darwin
tags: [Linux, NixOS, Dotfiles]
category: Experiments
image: home-ss.png
draft: false
---

I switched to NixOS about a month ago. It was a really fun and exciting journey.
It felt like I switched from Windows to Linux all over again!

---

# Observation

I have been lurking in online Linux spaces for a while, and once in a while I
would encounter someone using NixOS. Pretty much all of them acted like it is
the greatest thing in the world. They preached about declarative configs and
reproducible environments. Upon looking into it, I assumed it was Docker but
implemented at the OS level without the resource hogging. Out of curiosity, I
kept this in the back of my mind so I could later switch myself and play with
it.

Also, a friend on Discord kept reminding me about switching to NixOS for a
while.

| ![](irgendeinwer-nixos-1.png) | ![](irgendeinwer-nixos-2.png) |
|:-----------------------------:|:-----------------------------:|

---

# Switching

About a month ago, I finally got the time to spend one whole day migrating
operating systems. Installing was pretty easy by following
[**Vimjoyer's NixOS Guides**](https://youtube.com/playlist?list=PLko9chwSoP-3MLKgbuwh3n_x3HVzoZujp)

I had my Niri config tucked away safely in my dotfiles GitHub repo, so setting
it up was pretty easy too.

::github{repo="shub39/dotfiles"}

---

# Revelation

## How I understand NixOS

The concept of Nix is that you write down everything that you want in your OS in
a text file, from packages to disk partitions to system configuration. It's like
building an app, but the app is your OS. On a fresh Nix installation, there are
a couple of auto-generated files describing the OS based on your preferences in
the installation wizard.

This is fine as an **immutable distro**, i.e., a Linux environment where you
cannot directly mess with the base packages or files. But I want my customized
OS as it was before, so I added a **Nix flake** to my dotfiles repo. A Nix flake
is basically a way to manage a multi-file Nix configuration, like build scripts
in Android or a Makefile in C projects. It declares which machines are in the
config and any external dependencies.

## My configuration

I have four primary machines, and I like to name them based on the gods in the
hit game
[Fear & Hunger](https://store.steampowered.com/app/1002300/Fear_Hunger/), so I
named them appropriately.

```nix
# Rher is the god of truth, a fitting name for my main machine.
# This is my primary dev and gaming machine.
nixosConfigurations."rher" = nixpkgs.lib.nixosSystem {
  specialArgs = { inherit inputs; };
  system = "x86_64-linux";

  modules = [
    ./hosts/rher
    nix-flatpak.nixosModules.nix-flatpak
  ];
};

# Gro-Goroth is the god of terror and destruction. I use this machine
# for self-hosting Jellyfin, qBittorrent, and other homelab things.
nixosConfigurations."gro-goroth" = nixpkgs.lib.nixosSystem {
  specialArgs = { inherit inputs; };
  system = "x86_64-linux";

  modules = [
    ./hosts/gro-goroth
    nix-flatpak.nixosModules.nix-flatpak
  ];
};

# Sylvian is the god (or goddess?) of love and fertility. This machine is
# used to self-host Immich, basically a common home PC everyone in my
# family uses to store stuff and for printing.
nixosConfigurations."sylvian" = nixpkgs.lib.nixosSystem {
  specialArgs = { inherit inputs; };
  system = "x86_64-linux";

  modules = [
    ./hosts/sylvian
    nix-flatpak.nixosModules.nix-flatpak
  ];
};

# Alll-mer is the counterpart of Jesus Christ in the Fear and Hunger
# universe. This is an office work MacBook. It is not running NixOS, but I
# have configured the packages I need through nix-darwin.
darwinConfigurations."alll-mer" = nix-darwin.lib.darwinSystem {
  specialArgs = { inherit inputs; };

  modules = [
    ./hosts/alll-mer
    nix-homebrew.darwinModules.nix-homebrew
  ];
};
```

:::note
NixOS is just an OS that is configured using Nix. Nix is a functional
programming language that is also a package manager. You can use Nix on any
distro you want and basically use it like NixOS, including on MacBooks.
:::

My dotfiles file structure looks like this:

```shell
├── alacritty
├── defi
├── fastfetch
├── hosts
│   ├── alll-mer
│   ├── gro-goroth
│   ├── rher
│   └── sylvian
├── modules
│   ├── common
│   ├── darwin
│   ├── features
│   └── nixos
├── niri
├── quickshell
└── scripts
```

Starting with configs for some of the software I use:
- [Alacritty](https://alacritty.org/) is my preferred terminal emulator.
- [Defi](https://github.com/qeude/Defi) is a Niri-like window manager for macOS.
  It's rough around the edges, but it's close enough to Niri to make macOS
  tolerable.
- [fastfetch](https://github.com/fastfetch-cli/fastfetch) is an alternative to
  Neofetch. I have a minimal fastfetch config that I use on all of my machines.

The Nix configs start here:
- `/hosts` contains all the machine-specific entrypoints for the configs; think
  of it like build modules in KMP, a separate build module for every platform.
- `/modules` contains the meat of my configuration, all distributed into
  pluggable modules. For example, I need my shell and Git configuration across
  all machines, but my package configuration is only used on Linux machines. So
  I import only the modules I want into its specific hosts file, like importing
  modules in an Android app. All modules are divided into folders with very
  self-explanatory names.

The rest of the folders contain the [Niri](https://github.com/niri-wm/niri) and
[Quickshell](https://quickshell.org/) configs.

Configuring Nix is so easy — just take a look at a configuration for Git:

```nix
programs.git = {
  enable = true;
  config = {
    user = {
      name = "Shubham Gorai";
      email = "cptnshubham39@gmail.com";
      signingkey = "~/.ssh/id_ed25519.pub";
    };
    commit.gpgsign = true;
    gpg.format = "ssh";
  };
};
```

And that's it! I will not have to configure Git myself on any of my machines
ever again. Similarly, I can configure a ton of hard-to-configure programs like
Jellyfin, Immich, Hermes, qBittorrent, slskd, Tailscale, etc. I can even
preinstall web extensions in Chrome!

The system options can also be configured similarly; just look at this:

```nix
services.pulseaudio.enable = false;
security.rtkit.enable = true;

services.pipewire = {
  enable = true;
  alsa.enable = true;
  alsa.support32Bit = true;
  pulse.enable = true;
};
```

And that is all the audio setup I will ever need on any Linux machine. All the
memes about audio on Linux always being broken end here. This is all the
pipewire configuration you will ever need and you will never miss someting on a
new machine

## Benefits of using Nix

If I change something on one machine, it will be reflected on all machines in
the config! after they pull it and rebuild ofc. Git is tightly coupled with
flakes; every change is tracked, so you can always roll back to a previous
config if something breaks.

Every time you change something in the config, you need to rebuild NixOS for
those changes to take effect. Think of it like an immutable distro where the
only thing mutable is a text file that mutates the OS. Each rebuild is stored as
a boot option; if you rebuild and something breaks, you can roll back to the
previous rebuild from the boot menu. You can configure how many previous
rebuilds to store in the system, and Nix can automatically delete older rebuilds
for you.

I like to test new software and bleeding-edge stuff. Previously, I used to
install something, test it, and forget to delete it. That is not the case on
NixOS. If you want to use something temporarily, you can install it just for the
current shell using the `nix shell` command.

You can also configure your software project folders to have only certain
packages. For example, this Astro site needs npm to build and test. Instead of
installing npm system-wide, I can add a flake to the project root and load it
automatically using direnv. This approach is so clean and nice. I think
computers should have been like this from the start.

Printer drivers have never been simpler in Nix. I have a Canon G-series printer
that has no compatible Linux drivers, only third-party drivers in Gutenprint. On
other distros, I needed to install and configure CUPS, solve bugs and detection
issues, etc. It was an ordeal of hours. In Nix, I can just add the drivers that
I need and enable the printer service. Just like that, the printer works
effortlessly. This is even simpler than managing printers in Windows!

## Disadvantages

The only con of using Nix is probably the disk space you need to allocate to
Nix, because it stores all the previous rebuilds, so it can get quite bloated.
I'm using the Hermes agent on Gro-Goroth, and because Hermes binaries are so
large, the `/nix` directory is nearing 60 GB!

Also, Nix is a bad language; coming from Kotlin, it can sometimes feel very
unintuitive and ugly. Thankfully, agents understand Nix well, and I can evaluate
configs without actually rebuilding.

---

# Conclusion

Using NixOS makes me feel in control. It makes me feel powerful again, lol. With
just a config, I can transform any machine into one of my machines. I can
configure the system exactly as required. Sylvian was an old SFF PC lying around
in the house that was slowed down to oblivion because of microslop. I made it
usable again by backing up all the documents in a separate partition and
installing NixOS on it. Now it's a headless server running Immich, so everyone
in my family can get rid of Google Photos while accessing our old media as well.
They really appreciated it, and it feels so good.
