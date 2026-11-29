const githubUser = import.meta.env.GITHUB_USER ?? "";
const lastfmUser = import.meta.env.LASTFM_USER ?? "";
const instagramUser = import.meta.env.INSTAGRAM_USER ?? "";

export const profile = {
  name: import.meta.env.GITHUB_NAME || githubUser || "Ygor",
  github: githubUser,
  discordId: import.meta.env.DISCORD_USER_ID ?? "",
  birthDate: "2009-09-14",
  avatar: githubUser ? `https://github.com/${githubUser}.png?size=240` : "/avatar.webp",
} as const;

export const GITHUB_URL = `https://github.com/${profile.github}`;
export const LASTFM_URL = lastfmUser ? `https://www.last.fm/user/${lastfmUser}` : "";
export const INSTAGRAM_URL = instagramUser ? `https://www.instagram.com/${instagramUser}/` : "";

export function ageOn(iso: string, now = new Date()): number {
  const [y, m, d] = iso.split("-").map(Number);
  let age = now.getFullYear() - y;
  const beforeBirthday =
    now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d);
  if (beforeBirthday) age -= 1;
  return age;
}

export interface SocialLink {
  name: string;
  href: string;
  handle: string;
}

export const socials: SocialLink[] = [
  { name: "GitHub", href: GITHUB_URL, handle: `@${profile.github}` },
  ...(instagramUser ? [{ name: "Instagram", href: INSTAGRAM_URL, handle: `@${instagramUser}` }] : []),
  ...(lastfmUser ? [{ name: "Last.fm", href: LASTFM_URL, handle: `@${lastfmUser}` }] : []),
];
