export type Lang = "pt" | "en";

export const LANG_KEY = "portfolio.lang";

export interface Strings {
  role: string;
  heroTitle1: string;
  heroTitle2: string;
  heroSub: (age: number) => string;
  ctaProjects: string;
  ctaTalk: string;
  navSobre: string;
  navStack: string;
  navProjetos: string;
  navContato: string;
  navMusica: string;
  sobre: string;
  sobreTitle: string;
  stack: string;
  stackTitle: string;
  contato: string;
  contatoTitle: string;
  nowPlaying: string;
  listeningSpotify: string;
  notPlaying: string;
  lyricsEmptyHint: string;
  lyricsUnavailable: string;
  synced: string;
  notSynced: string;
  listeningOn: string;
  lastfm: string;
  by: string;
  on: string;
  openLyrics: string;
  theme: string;
  themeTitle: string;
  themeHint: string;
  lang: string;
  footer: (year: number) => string;
}

export const STRINGS: Record<Lang, Strings> = {
  pt: {
    role: "Desenvolvedor Full Stack",
    heroTitle1: "Oi, eu sou",
    heroTitle2: ".",
    heroSub: (age) => `Desenvolvedor Full Stack de ${age} anos. Gosto de jogos, filmes e anime, e escuto bastante música enquanto codo. Rust, Go e Linux.`,
    ctaProjects: "Ver projetos",
    ctaTalk: "Conversar",
    navSobre: "Sobre",
    navStack: "Stack",
    navProjetos: "Projetos",
    navContato: "Contato",
    navMusica: "Música",
    sobre: "Sobre",
    sobreTitle: "Código aberto, projetos que rodam.",
    stack: "Stack",
    stackTitle: "Ferramentas no dia a dia.",
    contato: "Contato",
    contatoTitle: "Vamos construir algo.",
    nowPlaying: "Tocando agora",
    listeningSpotify: "Listening to Spotify",
    notPlaying: "Nada tocando no momento",
    lyricsEmptyHint: "Quando algo tocar, a letra aparece aqui.",
    lyricsUnavailable: "Letra não disponível para esta faixa.",
    synced: "letra sincronizada",
    notSynced: "sem sincronia",
    listeningOn: "ouvindo em",
    lastfm: "Last.fm",
    by: "por",
    on: "em",
    openLyrics: "Ver a letra",
    theme: "tema",
    themeTitle: "Escolha as cores do site.",
    themeHint: "Sua escolha fica salva neste navegador.",
    lang: "idioma",
    footer: (year) => `© ${year}. Código aberto, projetos que rodam.`,
  },
  en: {
    role: "Full Stack Developer",
    heroTitle1: "Hi, I'm",
    heroTitle2: ".",
    heroSub: (age) => `Full Stack Developer, ${age}. I love games, movies and anime, and I listen to a lot of music while coding. Rust, Go and Linux on the bench.`,
    ctaProjects: "See projects",
    ctaTalk: "Talk",
    navSobre: "About",
    navStack: "Stack",
    navProjetos: "Projects",
    navContato: "Contact",
    navMusica: "Music",
    sobre: "About",
    sobreTitle: "Open source, projects that run.",
    stack: "Stack",
    stackTitle: "Tools of the trade.",
    contato: "Contact",
    contatoTitle: "Let's build something on the bench.",
    nowPlaying: "Now playing",
    listeningSpotify: "Listening to Spotify",
    notPlaying: "Nothing playing right now",
    lyricsEmptyHint: "Lyrics will appear here when something plays.",
    lyricsUnavailable: "Lyrics are unavailable for this track.",
    synced: "synced lyrics",
    notSynced: "not synced",
    listeningOn: "listening on",
    lastfm: "Last.fm",
    by: "by",
    on: "on",
    openLyrics: "See lyrics",
    theme: "theme",
    themeTitle: "Choose the site colors.",
    themeHint: "Your choice is saved in this browser.",
    lang: "language",
    footer: (year) => `© ${year}. Open source, projects that run.`,
  },
};

export function bio(lang: Lang, age: number): string {
  if (lang === "en") {
    return `I build for mobile, web and native. Dart and C++ day to day, Go and Rust when the problem asks for it.\n\n${age} years old, fullstack, shipping open source. I've been coding for 4 years. My birthday is September 14.`;
  }
  return `I build for mobile, web and native. Dart and C++ day to day, Go and Rust when the problem asks for it.\n\n${age} years old, fullstack, shipping open source. Programo há 4 anos. Meu aniversário é 14 de setembro.`;
}
