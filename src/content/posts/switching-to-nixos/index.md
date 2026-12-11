---
title: Switching to NixOS
published: 2026-12-08 #update
description: Migrated every machine I own to a shared declarative config
tags: [Linux, NixOS, Dotfiles]
category: Experiments
# image: cover.png # add later
draft: true
---

I switched to NixOS about a month ago, It was a really fun and exciting journey.
It felt like I switched from Windows to Linux all over again!

# Observation

I have been lurking in online linux spaces for a while and once in a while I
would encounter someone using NixOS. Pretty much all of them acted like it is
the greatest thing in the world. They preached about declarative configs
reproducible environments. Upon looking into it, I assumed it was docker but
implemented in an OS level without the resource hogging. Curious I kept this in
the back of my mind to later switch myself and play with it.

Also A friend on Discord kept reminding me about switching to NixOS for a while

| ![](irgendeinwer-nixos-1.png) | ![](irgendeinwer-nixos-2.png) |
|:-----------------------------:|:-----------------------------:|

---

# Switching

About a month ago I finally got the time to spend one whole day migrating OSes.
Installing was pretty easy following
[**Vimjoyer's NixOS Guides**](https://youtube.com/playlist?list=PLko9chwSoP-3MLKgbuwh3n_x3HVzoZujp)

I had my Niri config tucked away safe at a Dotfiles GitHub Repo, so setting it
up was pretty easy too.

::github{repo="shub39/dotfiles"}

---

# Revelation

## How I understand NixOS

The concept of Nix is that you write down eveyting that you want in your os in a
text file. From packages to disk partitions to system configuration. It's like
building an App but the App is your OS. On a fresh Nix Installation, there are a
couple of auto-generated files describing the OS based upon your preferences in
the Installation Wizard.

This is fine as an **Immutable Distro** i.e a Linux Environment where you can
not directly mess with the base packages or files. But I want my customized OS
as It was before, so I added a **Nix Flake** to my Dotfiles repo. A Nix Flake is
basically a way to manage a multi-file Nix Configuration. Like buildscripts in
Android or Makefile in C projects. It declares which machines are in the Config
and any external dependencies.

## My configuration

I have 4 primary machines, And I like to name them based on the Gods in the hit
Game [Fear and Hunger](https://store.steampowered.com/app/1002300/Fear_Hunger/)
so I named them appropriately.

```nix
# Rher is the god of Truth, fitting name for my main machine
# This is my primary dev and Gaming machine
nixosConfigurations."rher" = nixpkgs.lib.nixosSystem {
  specialArgs = { inherit inputs; };
  system = "x86_64-linux";

  modules = [
    ./hosts/rher
    nix-flatpak.nixosModules.nix-flatpak
  ];
};

# Gro-Goroth is the god of terror and destruction, I use this machine
# for selfhosting Jellyfin, qBittorrent and other Homelab things
nixosConfigurations."gro-goroth" = nixpkgs.lib.nixosSystem {
  specialArgs = { inherit inputs; };
  system = "x86_64-linux";

  modules = [
    ./hosts/gro-goroth
    nix-flatpak.nixosModules.nix-flatpak
  ];
};

# Sylvian is the God (or Godess?) of love and fertility, This machine is
# used to selfhost immich. Basically a common home pc everyone in my 
# family uses to store stuff and printing
nixosConfigurations."sylvian" = nixpkgs.lib.nixosSystem {
  specialArgs = { inherit inputs; };
  system = "x86_64-linux";

  modules = [
    ./hosts/sylvian
    nix-flatpak.nixosModules.nix-flatpak
  ];
};

# Alll-mer is the parallel of Jesus Christ in the funger universe. This is
# a office work Macbook. It is not running NixOS but I have configured 
# the packages I need through nix-darwin
darwinConfigurations."alll-mer" = nix-darwin.lib.darwinSystem {
  specialArgs = { inherit inputs; };

  modules = [
    ./hosts/alll-mer
    nix-homebrew.darwinModules.nix-homebrew
  ];
};
```

:::note
NixOS is just a OS that is configured using Nix, Nix is a functional programming
language that is also a package manager, you can use Nix in any distro you want
and basically use it like NixOS. Including Macbooks.
:::

My Dotfiles File structure looks like this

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

Starting with configs for some of the software I use,
- [Alacritty](https://alacritty.org/) is my preffered Terminal Emulator.
- [Defi](https://github.com/qeude/Defi) is a Niri-like Window Manager for MacOS,
  It's rough on the edges but it's close enough to Niri to make MacOS tolerable
- [fastfetch](https://github.com/fastfetch-cli/fastfetch) is an alternative to
  Neofetch, I have a minimal fastfetch config that I use on all of my machines

The Nix Configs start here
- `/hosts` contains all the machine specific entrypoints for the configs, think
  of it like build modules in KMP, A separate build module for every platform
- `/modules` contains the meat of the my configuration, all distributed into
  pluggable modules. e.g. I need my shell and git configuration across all
  machines, but my packages configuration is only used in linux machines. So I
  import only the modules I want into it's specific hosts file. Like importing
  modules in an Android App. All modules are divided into folders with very self
  explanatory names

The rest of the folders contain [Niri](https://github.com/niri-wm/niri) and
[Quickshell](https://quickshell.org/) configs.