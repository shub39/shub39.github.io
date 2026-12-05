import type {
  ExperienceConfig,
  ExpressiveCodeConfig,
  LicenseConfig,
  NavBarConfig,
  ProfileConfig,
  ProjectsConfig,
  SiteConfig,
} from "./types/config";
import { LinkPreset } from "./types/config";

export const siteConfig: SiteConfig = {
  title: "shub39",
  subtitle: "Mobile Dev and Linux Nerd",
  lang: "en",
  themeColor: {
    hue: 39,
    fixed: false,
  },
  banner: {
    enable: false,
    src: "",
    credit: {
      enable: false, // Display the credit text of the banner image
      text: "", // Credit text to be displayed
      url: "", // (Optional) URL link to the original artwork or artist's page
    },
  },
  toc: {
    enable: true,
    depth: 2, // Maximum heading depth to show in the table, from 1 to 3
  },
  favicon: [
    // Leave this array empty to use the default favicon
    {
      src: "/favicon/favicon-32x32.png", // Path of the favicon, relative to the /public directory
      theme: "light", // (Optional) Either 'light' or 'dark', set only if you have different favicons for light and dark mode
      // sizes: '32x32',              // (Optional) Size of the favicon, set only if you have favicons of different sizes
    },
  ],
};

export const navBarConfig: NavBarConfig = {
  links: [
    LinkPreset.Home,
    {
      name: "Blog",
      url: "/blog/", // Internal links should not include the base path, as it is automatically added
    },
  ],
};

export const profileConfig: ProfileConfig = {
  avatar: "assets/images/Rushed.jpg", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
  name: "shub39",
  bio: "Mobile Dev and Linux Nerd",
  links: [
    {
      name: "GitHub",
      icon: "fa6-brands:github",
      url: "https://github.com/shub39",
    },
    {
      name: "Email",
      icon: "fa6-solid:envelope",
      url: "mailto:cptnshubham39@gmail.com",
    },
    {
      name: "Playstore",
      icon: "fa6-brands:google-play",
      url: "https://play.google.com/store/apps/dev?id=7686696368453505767",
    },
    {
      name: "YouTube",
      icon: "fa6-brands:youtube",
      url: "https://youtube.com/@shub39",
    },
    {
      name: "Bluesky",
      icon: "fa6-brands:bluesky",
      url: "https://bsky.app/profile/shub39.bsky.social",
    },
    {
      name: "Twitter",
      icon: "fa6-brands:twitter",
      url: "https://x.com/_shub39",
    },
    {
      name: "LinkedIn",
      icon: "fa6-brands:linkedin",
      url: "https://www.linkedin.com/in/shub39/",
    },
    {
      name: "LastFM",
      icon: "fa6-brands:lastfm",
      url: "https://www.last.fm/user/shub39",
    },
    {
      name: "Steam",
      icon: "fa6-brands:steam",
      url: "https://steamcommunity.com/id/shub39/",
    },
  ],
};

export const projectsConfig: ProjectsConfig = {
  enable: true,
  title: "Projects",
  projects: [
    {
      name: "Rush",
      description:
        "A lyrics app to search, save and share lyrics like Spotify. Built with Jetpack Compose.",
      image:
        "https://raw.githubusercontent.com/shub39/Rush/refs/heads/master/fastlane/metadata/android/en-US/images/featureGraphic.png", // Relative to the /src directory. Relative to the /public directory if it starts with '/'
      icon: "fa6-brands:android",
      tags: ["Android", "Kotlin Multiplatform", "Compose"],
      links: [
        {
          name: "Play Store",
          url: "https://play.google.com/store/apps/details?id=com.shub39.rush.play",
          icon: "fa6-brands:google-play",
        },
        {
          name: "GitHub",
          url: "https://github.com/shub39/Rush",
          icon: "fa6-brands:github",
        },
      ],
    },
    {
      name: "Grit",
      description:
        "A simple, offline-first habit tracker for Android. 1k+ stars on GitHub.",
      image:
        "https://raw.githubusercontent.com/shub39/Grit/refs/heads/master/fastlane/metadata/android/en-US/images/featureGraphic.png",
      icon: "fa6-brands:android",
      tags: ["Android", "Kotlin Multiplatform", "Compose"],
      links: [
        {
          name: "Play Store",
          url: "https://play.google.com/store/apps/details?id=com.shub39.grit",
          icon: "fa6-brands:google-play",
        },
        {
          name: "GitHub",
          url: "https://github.com/shub39/grit",
          icon: "fa6-brands:github",
        },
      ],
    },
    {
      name: "Momentum",
      description:
        "A montage maker that edits for you, powered by Mediapipe and low level Android APIs.",
      image:
        "https://raw.githubusercontent.com/shub39/Momentum/refs/heads/master/fastlane/metadata/android/en-US/images/featureGraphic.png",
      icon: "fa6-brands:android",
      tags: ["Android", "Mediapipe", "Compose"],
      links: [
        {
          name: "Play Store",
          url: "https://play.google.com/store/apps/details?id=shub39.momentum.play",
          icon: "fa6-brands:google-play",
        },
        {
          name: "GitHub",
          url: "https://github.com/shub39/Momentum",
          icon: "fa6-brands:github",
        },
      ],
    },
    {
      name: "Dharmik",
      description:
        "Read the Bhagavad Gita offline with audio, translations & commentaries.",
      image:
        "https://raw.githubusercontent.com/shub39/Dharmik/refs/heads/master/fastlane/metadata/android/en-US/images/featureGraphic.png",
      icon: "fa6-brands:android",
      tags: ["Android", "Kotlin Multiplatform", "Compose"],
      links: [
        {
          name: "Play Store",
          url: "https://play.google.com/store/apps/details?id=com.shub39.dharmik.online",
          icon: "fa6-brands:google-play",
        },
        {
          name: "GitHub",
          url: "https://github.com/shub39/Dharmik",
          icon: "fa6-brands:github",
        },
      ],
    },
  ],
};

export const experienceConfig: ExperienceConfig = {
  enable: true,
  title: "Experience",
  experiences: [
    {
      timeRange: "Aug 2026 — Present",
      jobType: "Software Engineer Intern",
      title: "Regain App",
      location: "On-site (Bangalore) and Remote",
      url: "https://regainapp.ai/",
      description: `
      Implemented the Regain iOS Study Planner feature. Added Siri Integration in Regain iOS. Built and shipped the Childlock
      Android and iOS Apps to the Playstore and the Appstore
      `,
      tags: ["iOS Development", "Android Development", "Agentic Development"],
    },
    {
      timeRange: "Oct 2025 - Oct 2026",
      jobType: "Android Lead",
      title: "GDG Bcrec",
      url: "https://www.linkedin.com/company/gdsc-bcrec/home/",
      description: `
      Served as a core member of my college's GDG Chapter. Organized and managed events and Hosted a session on building UIs with
      Jetpack Compose for freshers
      `,
      tags: ["Event Organizing", "Public Presentation"],
    },
    {
      timeRange: "Aug 2025 - Nov 2025",
      jobType: "Android Dev Intern",
      title: "QM Solutions",
      tags: ["Android Development", "Kotlin", "Kotlin Multiplatform"],
    },
  ],
};

export const licenseConfig: LicenseConfig = {
  enable: true,
  name: "CC BY-NC-SA 4.0",
  url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

export const expressiveCodeConfig: ExpressiveCodeConfig = {
  theme: "github-dark",
};
