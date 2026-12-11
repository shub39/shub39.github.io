---
title: Switching to NixOS
published: 2026-12-11
description: Migrated every machine I own to a shared declarative config
tags: [Linux, NixOS, Dotfiles]
category: Experiments
image: home-ss.png
draft: false
---

I switched to NixOS about a month ago, It was a really fun and exciting journey.
It felt like I switched from Windows to Linux all over again!

---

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

Configuring Nix is so easy, just take a look at a configuration for git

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
And that's it! I will not have to configure git myself on any of my machines
ever again. Similarly I can configure a ton of hard to configure programs like
jellyfin, immich, hermes, qbittorrent, slskd, tailscale, etc. I can even
preinstall web extensions in chrome!!

The system options can also be configured similarly, just look at this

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

And that is all the audio setup I will ever need on any linux machine, All the
memes about audio on linux being always broken end here

## Benefits of using Nix

If I change something in one machine, it will be reflected on all machines in
the config! Git is tightly coupled with flakes, every change is tracked so you
can always roll back to a previous config if something breaks.

Everytime you change something in the config, you need to rebuild nixos for
those changes to take effect. Think of it like an immutable distro where the
only thing mutable is a text file which mutates the OS. Each rebuild is stored
as a boot option, if you rebuild and something broke, you can rollback to the
previous rebuild from the boot menu. You can configure how many previous
rebuilds to store in the system and Nix can auto delete older rebuilds for you.

I like to test new software and bleeding edge stuff, Previously I used to
install something, test it and forget to delete it. That is not the case on
NixOS, If you wanna use something temporarily, you can install it only for the
current shell using the `nix shell` command.

You can also configure your software project folders to have certain packages
only. e.g. This astro site needs npm to build and test, instead of installing
npm system wide, I can add a flake to project root and load it automatically
using direnv, this approach is so clean and nice. I think computers should have
been like this from the start.

Printer drivers have never been simpler in Nix. I have a canon G series printer
that has no compatible linux drivers. Only 3rd party drivers in gutenprint. On
other distros I needed to install and configure cups, solve bugs and detection
issues, etc. It was an ordeal of hours. In Nix, I can just add the drivers that
I need and enable printer service. Just like that the printer works
effortlessly. This is even simpler than managing printers in Windows!

## Disadvantages

The only con of using nix is probably the disk space you need to allocate to
nix, because it stores all the previous rebuilds it can get quite bloated. Im
using hermes agent on gro-goroth and becuase hermes binaries are so large, the
home directory is nearing 60gbs!!

Also, Nix is a bad language, coming from Kotlin, Nix can sometimes feel very
unintuitive and ugly, thankfully Agents understand Nix well and I can evaluate
configs without actually rebuilding

---

# Conclusion

Using NixOS makes me feel in control, It makes me feel powerful again lol. With
just a config I can transform any machine to one of my own machines. I can
configure system exactly as required. Sylvian was an old sff PC lying around in
the house which was slowed down to oblivion because of microslop. I made it
usable again by backing up all documents in a separate partition and installing
NixOS on it. Now it's a headless server running immich so everyone in my family
can get rid of google photos while accessing our old media as well. They really
appreciated it and it feels so good.
