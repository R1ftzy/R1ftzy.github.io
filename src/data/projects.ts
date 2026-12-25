import type { IconType } from "react-icons";
import {
  SiC,
  SiCplusplus,
  SiJavascript,
  SiOpengl,
  SiReact,
  SiGo,
  SiRust,
  SiPython,
} from "react-icons/si";
import { FaWindows } from "react-icons/fa";

export type Brand = {
  icon: IconType;
  color: string;
};

export const BRANDS = {
  C: { icon: SiC, color: "#659be7" },
  "C++": { icon: SiCplusplus, color: "#687ec9" },
  Rust: { icon: SiRust, color: "#CE422B" },
  JS: { icon: SiJavascript, color: "#F0DB4F" },
  OpenGL: { icon: SiOpengl, color: "#41c13d" },
  React: { icon: SiReact, color: "#61DAFB" },
  Go: { icon: SiGo, color: "#00ADD8" },
  Python: { icon: SiPython, color: "#ffd23f" },
  Win32: { icon: FaWindows, color: "#6ec439" },
} as const;

export type BrandName = keyof typeof BRANDS;

export type Project = {
  id: number;
  /** URL name, and the folder name in src/data/projects/ */
  slug: string;
  title: string;
  description: string;
  brand: BrandName;
  tech: string[];
  github: string;
  demo?: string;
  featured: boolean;
  video?: string;
  image?: string;
  /** Top banner on the project page (image or .mp4/.webm). Falls back to video, then image. */
  banner?: string;
  /** More art for the full view, after the banner (images or .mp4/.webm). */
  art?: string[];
  /** A demo that runs in the full view (opened by pushing the cartridge). */
  play?: Play;
};

export type Play = {
  /** The web build to run. None yet: the full view shows a placeholder. */
  src?: string;
  /** Show a TRY NOW button that pushes the cartridge in and goes straight
   *  to the demo (no title screen). */
  tryNow?: boolean;
  /** Control hints shown under the demo, e.g. "WASD move · Mouse look". */
  controls?: string;
};

/** The project page's banner: banner, else the card's video, else its image. */
export const bannerOf = (p: Project) => p.banner ?? p.video ?? p.image;

/** Everything the full view can show: the banner first, then the extra art,
 *  then the card's own media (video, image), without repeats. */
export const artOf = (p: Project) =>
  [...new Set([bannerOf(p), ...(p.art ?? []), p.video, p.image])].filter(
    (src): src is string => !!src,
  );

export const projects: Project[] = [
  {
    id: 1,
    slug: "pkmng5pc",
    title: "pkmng5pc",
    description: "Native PC recomp of Pokémon Gen 5 games.",
    brand: "C++",
    tech: ["Static Recompilation", "C/C++"],
    github: "https://github.com/R1ftzy/pkmng5pc",
    featured: true,
    image: "/images/pkmng5pc.webp",
    banner: "/images/banners/pkmng5pc-cafe.webp",
    art: [
      "/images/art/pkmng5pc-city.webp",
      "/images/art/pkmng5pc-forest.webp",
      "/images/art/pkmng5pc-walkway.webp",
      "/images/art/pkmng5pc-bridge.webp",
    ],
  },
  {
    id: 2,
    slug: "rasterbator",
    title: "Rasterbator",
    // demo off until there is a web build; to test the demo screen again:
    // play: { controls: "WASD move · Mouse look" },
    description: "A Software rasterizer.",
    brand: "C",
    tech: ["Win32", "Software Rendering"],
    github: "https://github.com/R1ftzy/rasterbator",
    featured: true,
    video: "/videos/raster.mp4",
    banner: "/images/banners/rasterbator.webp",
  },
  {
    id: 3,
    slug: "r1ytm",
    title: "r1ytm",
    description: "A modern skin for YouTube Music.",
    brand: "JS",
    tech: ["Web", "Chrome", "Firefox"],
    github: "https://github.com/R1ftzy/r1ytm-player",
    demo: "https://addons.mozilla.org/en-US/firefox/addon/r1ytm/",
    featured: true,
    image: "/images/r1ytm.png",
    banner: "/images/banners/r1ytm.webp",
    art: ["/images/art/r1ytm-lyrics.webp", "/images/art/r1ytm-queue.webp"],
  },
  {
    id: 13,
    slug: "r1e9",
    title: "r1e9",
    description: "r1ytm but for Codeforces UWA :3",
    brand: "JS",
    tech: ["Web", "Chrome", "Firefox"],
    github: "https://github.com/R1ftzy/r1e9",
    featured: true,
    image: "/images/r1e9.webp",
    banner: "/images/banners/r1e9.webp",
    art: ["/images/art/r1e9-light.webp", "/images/art/r1e9-menu.webp"],
  },
  {
    id: 12,
    slug: "b1te",
    title: "b1te",
    description: "A book to docs builder.",
    brand: "Python",
    tech: ["PyMuPDF", "PDF", "EPUB"],
    github: "https://github.com/R1ftzy/b1te",
    demo: "/projects/b1te?try", // ?try: the page presses TRY NOW itself
    featured: true,
    image: "/images/b1te.webp",
    banner: "/images/banners/b1te.webp",
    art: ["/images/art/b1te-light.webp", "/images/art/b1te-settings.webp"],
    play: { src: "/demos/b1te/index.html", tryNow: true },
  },
  {
    id: 4,
    slug: "missingno",
    title: "MissingNo",
    description: "A Game Boy emulator (WIP).",
    brand: "C",
    tech: ["C99", "No libc", "ESP32"],
    github: "https://github.com/MissingNoEmu/MissingNo-core",
    featured: true,
    image: "/images/WIP.png",
  },
  {
    id: 5,
    slug: "r1p-8",
    title: "R1P-8",
    description: "A Chip-8 interpreter.",
    brand: "C",
    tech: ["CHIP-8", "SDL"],
    github: "https://github.com/R1ftzy/R1P-8",
    featured: true,
    image: "/images/c8.png",
  },
  {
    id: 6,
    slug: "r1sh",
    title: "R1sh_",
    description: "A POSIX shell.",
    brand: "C",
    tech: ["POSIX", "Win32"],
    github: "https://github.com/R1ftzy/R1sh_",
    featured: true,
    image: "/images/shell.png",
  },
  {
    id: 7,
    slug: "r1fc",
    title: "R1FC",
    description: "image/video converter.",
    brand: "Rust",
    tech: ["Win11", "FFmpeg", "C++", "MSIX"],
    github: "https://github.com/R1ftzy/R1FC",
    featured: false,
    video: "/videos/sonion.mp4",
  },
  {
    id: 8,
    slug: "winfetch",
    title: "WinFetch",
    description: "A Win32 sysinfo tool.",
    brand: "C",
    tech: ["Win32"],
    github: "https://github.com/R1ftzy/WinFetchPlus",
    featured: false,
    image: "/images/winfetch.png",
  },
  {
    id: 9,
    slug: "simple-edit",
    title: "Simple Edit",
    description: "TUI text editor.",
    brand: "C",
    tech: ["Win32"],
    github: "https://github.com/R1ftzy/simple-edit",
    featured: false,
    image: "/images/simple-edit.png",
  },
  {
    id: 10,
    slug: "minesweeper",
    title: "Minesweeper",
    description: "TUI Minesweeper.",
    brand: "Go",
    tech: ["Bubble Tea"],
    github: "https://github.com/R1ftzy/Minesweeper",
    featured: false,
    image: "/images/minesweeper.png",
  },
  {
    id: 11,
    slug: "lastfm-card",
    title: "Last.fm-card",
    description: "Now playing song card.",
    brand: "JS",
    tech: ["Web"],
    github: "https://github.com/R1ftzy/Last.fm-card",
    demo: "https://last-fm-card.vercel.app",
    featured: false,
    image: "/images/playing.png",
  },
];
