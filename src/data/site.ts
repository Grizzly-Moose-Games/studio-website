import type { ImageMetadata } from "astro";
import keyart from "../assets/biorogue-keyart.jpg";
import jellinook from "../assets/game-jellinook.jpg";
import everforest from "../assets/game-everforest.jpg";
import arya from "../assets/team-arya.jpg";
import xander from "../assets/team-xander.png";
import tj from "../assets/team-tj.jpg";
import cole from "../assets/team-cole.png";
import sarin from "../assets/team-sarin.jpg";

const root = import.meta.env.BASE_URL.replace(/\/$/, "");
export const url = (path = "") => `${root}/${path}`;

export const EMAIL = "studio@grizzlymoosegames.com";
export const STEAM_BIOROGUE = "https://store.steampowered.com/app/3719650/BioRogue/";
export const PLAYTEST = "https://biorogue.firstlook.gg/signup/playtester";

export type IconName = "x" | "linkedin" | "tiktok" | "youtube" | "instagram" | "website";
export interface Social {
  icon: IconName;
  label: string;
  href: string;
}

export const socials: Social[] = [
  { icon: "x", label: "X / Twitter", href: "https://twitter.com/TheGrizzlyMoose" },
  { icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/grizzly-moose-games/" },
  { icon: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@grizzlymoosegames" },
  { icon: "youtube", label: "YouTube", href: "https://www.youtube.com/@GrizzlyMooseGames" },
];

export const legal = [
  { label: "Privacy Policy", href: "https://drive.google.com/file/d/1nduabUN6V4QkfS0KIW_CZJ2iCi3Cf-N0/view?usp=sharing" },
  { label: "Terms and Conditions", href: "https://drive.google.com/file/d/1UUNl7Hhsi6tNqllL0GQW7Ek-KekqwpAL/view?usp=sharing" },
];

export type World = "biorogue" | "jellinook" | "everforest";
export interface Game {
  world: World;
  title: string;
  status: string;
  art: ImageMetadata;
  alt: string;
  /** Point of the art to keep in view when it is cropped, as object-position percentages. */
  focus: [number, number];
  short: string;
  long: string;
  links: { label: string; href: string }[];
}

export const games: Game[] = [
  {
    world: "biorogue",
    title: "BioRogue",
    status: "In development",
    art: keyart,
    alt: "BioRogue key art: a tentacled rogue in a red cloak overlooks a ruined, flooded city",
    focus: [26, 45],
    short: "A fast-paced action rogue-like. Blast through mutated creatures, experiment with powerful weapon mods, and save your kingdom from science gone too far.",
    long: "In this fast-paced action rogue-like, you’ll blast through waves of mutated creatures, experiment with powerful weapon mods, and fight to save your kingdom in a world where science has gone too far. Every run uncovers new layers of a mysterious narrative woven seamlessly into the gameplay, pushing you to dig deeper with each attempt.",
    links: [
      { label: "Wishlist on Steam", href: STEAM_BIOROGUE },
      { label: "Sign up to playtest", href: PLAYTEST },
    ],
  },
  {
    world: "jellinook",
    title: "Jelli Nook",
    status: "On Steam, with a free demo",
    art: jellinook,
    alt: "Jelli Nook header art: three smiling jellies in a cosy kitchen, surrounded by fruit",
    focus: [50, 50],
    short: "A relaxing crafting game. Combine up to four ingredients at a time and discover more than 40 jolly little jellies.",
    long: "In this relaxing crafting game, you’ll mix and match ingredients to discover all kinds of jolly little jellies. Combine up to four ingredients at a time and start cooking. Some recipes are simple. Others are more challenging. Every jelly you uncover brings you one step closer to a fully stocked shop menu, with more than 40 adorable jellies to find.",
    links: [{ label: "Play the free demo on Steam", href: "https://store.steampowered.com/app/3667420/Jelli_Nook/" }],
  },
  {
    world: "everforest",
    title: "EverForest",
    status: "Made with Carbon Counts, now offline",
    art: everforest,
    alt: "EverForest capsule art: a mole, a bee and a frog shelter under a leaf beside a glowing tree",
    focus: [62, 50],
    short: "A Play-to-Plant™ merge adventure from our friends at Carbon Counts. We provided some extra engineering muscle. The game is no longer available.",
    long: "We provided some extra engineering muscle to our friends at Carbon Counts on EverForest, their Play-to-Plant™ merge adventure. Players restored and grew a forest, merged delightful items, befriended adorable creatures and completed quests along the way. The game has since been taken offline, but we’re proud to have been part of making something so purpose-first.",
    links: [],
  },
];

export type ToyName = "runner" | "strings" | "maze" | "bugs";
export const services: {
  toy: ToyName;
  title: string;
  text: string;
  hint: string;
  label: string;
  link?: { label: string; href: string };
}[] = [
  {
    toy: "runner",
    title: "Game development",
    text: "Work-for-hire engineering, audio and game design, shaped around your vision.",
    hint: "Press to jump",
    label: "Mini game: a moose runs through the woods. Press to jump over the logs.",
    link: { label: "Let’s make something together", href: "#contact" },
  },
  {
    toy: "strings",
    title: "Music and sound design",
    text: "Original music and soundscapes that bring your game’s world to life.",
    hint: "Press, then sweep",
    label: "Playable strings. Press to strum a chord with sound.",
    link: { label: "Visit our audio portfolio", href: "https://www.xanderdebeer.com/" },
  },
  {
    toy: "maze",
    title: "Consulting",
    text: "Guidance on software architecture, game design, audio, publishing and more, at any stage of development.",
    hint: "Pick a spot in the maze",
    label: "Mini game: a moose finds its way through a hedge maze. Press to send it somewhere new.",
  },
  {
    toy: "bugs",
    title: "Testing and QA",
    text: "Thorough testing that catches bugs and glitches early, so your game launches polished.",
    hint: "Squash the bugs",
    label: "Mini game: bugs crawl across the screen. Press to fix one.",
  },
];

export const values = [
  { title: "Games that do good", text: "We believe games can make a real, positive difference in people’s lives, and we make ours with that in mind." },
  { title: "Kind and inclusive", text: "Inclusivity, diversity, kindness and positivity shape both the games we make and the way we run our studio." },
  { title: "Built on trust", text: "We hold ourselves to high ethical standards and stay open with players, teammates, partners and investors, because that’s how relationships last." },
];

/** Shown in this order, three to a row on desktop. New entries slot into the next free space. */
export const team: {
  name: string;
  role: string;
  photo: ImageMetadata;
  /** Where the face is, as an object-position, so tight crops keep it in view. */
  focus: string;
  bio: string;
  links: Social[];
}[] = [
  {
    name: "Arya Vatan-Abadi",
    role: "CEO and Engineering Team Lead",
    photo: arya,
    focus: "82% 30%",
    bio: "Hi, I’m Arya! I’ve loved games for as long as I can remember, and now I get to make them for a living. I spent two years at Pragma, helping AA and AAA studios with the backends behind their large-scale multiplayer games. I’ve also worked professionally as a Unity developer, and I’m currently working on an Unreal MMO. Away from my desk, I love hiking, kayaking, fishing (the fish are pretty safe) and spending time with my family and friends.",
    links: [{ icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/aryavatanabadi/" }],
  },
  {
    name: "Xander de Beer",
    role: "Creative Director, Audio Lead",
    photo: xander,
    focus: "66% 50%",
    bio: "At the age of two, Xander found himself captivated by a busking jazz group. Today, he continues to channel his profound passion for music in his first foray into the world of video game composing. Drawing inspiration from various genres, he strives to evoke deep, human emotions through his music and create immersive soundscapes that allow the player to get lost in the world of the game.",
    links: [
      { icon: "youtube", label: "YouTube", href: "https://www.youtube.com/channel/UC2Bk8kvkCJCMJzEt7IFEXAg" },
      { icon: "instagram", label: "Instagram", href: "https://www.instagram.com/xanderdebeer/" },
    ],
  },
  {
    name: "Taejoon (TJ) Park",
    role: "Art Director",
    photo: tj,
    focus: "50% 40%",
    bio: "TJ Park has over 18 years of experience in the video game and entertainment industry as an artist. He has a deep understanding of the art production pipeline and extensive expertise in managing art teams. With hands-on skills in various art styles, he has contributed to successful projects like AdVenture Communist, AdAges, Brave Frontier, Puzzle Troopers, and more.",
    links: [{ icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/taejoon-park-90884813/" }],
  },
  {
    name: "Cole Sweet",
    role: "Technical Artist",
    photo: cole,
    focus: "62% 60%",
    bio: "Cole has always loved games—and now he helps make them shine. A technical artist specializing in shaders and VFX, he’s worked at Big Blue Bubble, Digital Extremes, and Carbon Counts. Passionate about the intersection of art and technology, Cole believes that fun is the heart of every great game. Also, he really loves food.",
    links: [
      { icon: "website", label: "Website", href: "https://www.colesweet.ca/" },
      { icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/cole-sweet/" },
    ],
  },
  {
    name: "Sarin Shrestha",
    role: "Software Engineer",
    photo: sarin,
    focus: "28% 40%",
    bio: "Say hello to Sarin, a software developer in love with solving problems and using open-source technology to do it. With a knack for innovation, Sarin thrives on diving into challenges that push his problem-solving skills to new heights. His passion extends to game development, where he uses his skillset to create unique and captivating gaming experiences, making it more accessible and enjoyable for players everywhere.",
    links: [{ icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/sarinshrestha/" }],
  },
];
