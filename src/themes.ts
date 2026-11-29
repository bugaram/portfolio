export interface ThemeTokens {
  bg: string;
  surface: string;
  surface2: string;
  card: string;
  ink: string;
  muted: string;
  subtle: string;
  line: string;
  accent: string;
  accentStrong: string;
  accentInk: string;
  glow: string;
  background: string;
}

export interface Theme { id: string; name: string; tokens: ThemeTokens }

function tint(glow: number, accent: number, glowSize = "46rem 32rem", accentSize = "40rem 30rem"): string {
  return `radial-gradient(${glowSize} at 8% -4%, color-mix(in srgb, var(--color-glow) ${glow}%, transparent), transparent 60%), radial-gradient(${accentSize} at 100% 6%, color-mix(in srgb, var(--color-accent) ${accent}%, transparent), transparent 56%)`;
}

export const THEMES: readonly Theme[] = [
  {
    id: "petal", name: "Petal",
    tokens: { bg: "#fbf7f4", surface: "#ffffff", surface2: "#f4ede8", card: "#f7eee9", ink: "#4a4038", muted: "#8a7c72", subtle: "#a99a8f", line: "#eadfd6", accent: "#e8a598", accentStrong: "#d98c7c", accentInk: "#4a2b24", glow: "#f3cdbd", background: tint(72, 32, "48rem 32rem", "42rem 30rem") },
  },
  {
    id: "mint", name: "Mint",
    tokens: { bg: "#f2faf5", surface: "#ffffff", surface2: "#e8f5ec", card: "#e9f4ed", ink: "#2e4236", muted: "#6f8879", subtle: "#8aa293", line: "#d6eadf", accent: "#8cc9a6", accentStrong: "#6bb38b", accentInk: "#163323", glow: "#c4ebd5", background: tint(76, 34, "44rem 30rem", "38rem 28rem") },
  },
  {
    id: "lavender", name: "Lavender",
    tokens: { bg: "#f7f4fc", surface: "#ffffff", surface2: "#efe9f7", card: "#f0eaf8", ink: "#3d3548", muted: "#7a7090", subtle: "#978ca8", line: "#e3dcf0", accent: "#b39ddb", accentStrong: "#9a7fc4", accentInk: "#2a1f3a", glow: "#d9c9f3", background: tint(76, 34) },
  },
  {
    id: "sky", name: "Sky",
    tokens: { bg: "#f1f7fb", surface: "#ffffff", surface2: "#e6f0f7", card: "#e8f2f9", ink: "#2f4252", muted: "#6b8294", subtle: "#869aa9", line: "#d7e6f1", accent: "#8bb7d9", accentStrong: "#6d9fc4", accentInk: "#16324a", glow: "#cfe5f5", background: "radial-gradient(46rem 32rem at 10% -4%, color-mix(in srgb, var(--color-glow) 70%, transparent), transparent 60%), radial-gradient(42rem 30rem at 100% 8%, color-mix(in srgb, var(--color-accent) 26%, transparent), transparent 56%)" },
  },
  {
    id: "lemon", name: "Lemon",
    tokens: { bg: "#fbf8ec", surface: "#ffffff", surface2: "#f4eed4", card: "#f7f1dc", ink: "#4a4227", muted: "#8a7f5c", subtle: "#a39873", line: "#ebe2c2", accent: "#e5cf7a", accentStrong: "#d3bb5a", accentInk: "#3a3216", glow: "#f4e9b8", background: "radial-gradient(44rem 30rem at 12% -4%, color-mix(in srgb, var(--color-glow) 75%, transparent), transparent 60%), radial-gradient(40rem 28rem at 100% 8%, color-mix(in srgb, var(--color-accent) 28%, transparent), transparent 56%)" },
  },
  {
    id: "rose", name: "Rose",
    tokens: { bg: "#fbf3f6", surface: "#ffffff", surface2: "#f6e8ee", card: "#f8ebf1", ink: "#4a3840", muted: "#8a6f7c", subtle: "#a48995", line: "#f0dce5", accent: "#e6a8c0", accentStrong: "#d488a8", accentInk: "#3a1f2c", glow: "#f3c9da", background: tint(76, 34, "44rem 30rem") },
  },
  {
    id: "slate", name: "Slate",
    tokens: { bg: "#f4f5f7", surface: "#ffffff", surface2: "#eceef1", card: "#ebf0f6", ink: "#38414c", muted: "#6b7684", subtle: "#87919e", line: "#dde1e7", accent: "#b8c4d4", accentStrong: "#9aa9be", accentInk: "#24303d", glow: "#d8e4f0", background: tint(82, 32, "42rem 30rem", "38rem 28rem") },
  },
  {
    id: "cloud", name: "Cloud",
    tokens: { bg: "#fafafa", surface: "#ffffff", surface2: "#f2f2f2", card: "#f4f4f4", ink: "#3a3a3a", muted: "#767676", subtle: "#8a8a8a", line: "#e5e5e5", accent: "#c9c9c9", accentStrong: "#b5b5b5", accentInk: "#2b2b2b", glow: "#e9e9e9", background: tint(88, 28, "42rem 30rem", "36rem 28rem") },
  },
  {
    id: "paper", name: "Paper",
    tokens: { bg: "#fafafa", surface: "#ffffff", surface2: "#f1f1f1", card: "#f2f2f2", ink: "#18181a", muted: "#66666a", subtle: "#8a8a8e", line: "#e4e4e4", accent: "#8a8a90", accentStrong: "#111113", accentInk: "#ffffff", glow: "#efefef", background: tint(90, 20, "42rem 30rem", "36rem 28rem") },
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "paper";

export const THEME_KEY = "portfolio.theme";

export const THEME_EVENT = "portfolio-theme";

export function isThemeId(v: unknown): v is ThemeId {
  return typeof v === "string" && THEMES.some((t) => t.id === v);
}

export function themeWipe(x: number, y: number, color: string) {
  const el = document.createElement("div");
  el.className = "theme-wipe";
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.background = color;
  document.body.appendChild(el);
  const radius = Math.hypot(window.innerWidth, window.innerHeight);
  const animation = el.animate(
    [
      { clipPath: "circle(0px at 0px 0px)", opacity: 0.85 },
      { clipPath: `circle(${radius}px at 0px 0px)`, opacity: 0.85 },
      { clipPath: `circle(${radius}px at 0px 0px)`, opacity: 0 },
    ],
    { duration: 620, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
  );
  animation.onfinish = () => el.remove();
}

export const DARK_KEY = "portfolio.dark";

export function isDark() {
  try {
    const v = localStorage.getItem(DARK_KEY);
    // Sem preferência salva, abre no escuro (paper escuro como padrão).
    return v === null ? true : v === "1";
  } catch { return true; }
}

function darkTheme(accent: string, accentStrong: string, glow: string): Theme["tokens"] {
  return {
    bg: "#131316",
    surface: "#1c1c20",
    surface2: "#25252b",
    card: `color-mix(in srgb, ${glow} 12%, #1c1c20)`,
    ink: "#f3f1ef",
    muted: "#a5a2a0",
    subtle: "#7d7a78",
    line: "#313135",
    accent,
    accentStrong,
    accentInk: "#0d0d10",
    glow,
    background:
      "radial-gradient(60rem 40rem at 8% -6%, color-mix(in srgb, var(--color-glow) 48%, transparent), transparent 62%), radial-gradient(48rem 34rem at 100% 8%, color-mix(in srgb, var(--color-accent) 12%, transparent), transparent 58%)",
  };
}

const DARK_THEMES: Record<ThemeId, Theme["tokens"]> = {
  petal: darkTheme("#dd9c8e", "#f4b6a8", "#3f2a27"),
  mint: darkTheme("#83bd9d", "#a3d9bb", "#22372c"),
  lavender: darkTheme("#ab93d2", "#c7b2e8", "#2f2540"),
  sky: darkTheme("#7fb2d8", "#a3cdeb", "#223545"),
  lemon: darkTheme("#d0bb6a", "#e9d68d", "#37311e"),
  rose: darkTheme("#d99bb5", "#f2b7cf", "#3b2630"),
  slate: darkTheme("#9fb0c4", "#bdcddd", "#2a313a"),
  // Cloud escuro segue a paleta mono do readkit (canvas/surface/text/muted/accent).
  cloud: {
    bg: "#0A0A0A",
    surface: "#141414",
    surface2: "#1F1F1F",
    card: "color-mix(in srgb, #F5F5F5 6%, #141414)",
    ink: "#F5F5F5",
    muted: "#8A8A8A",
    subtle: "#737373",
    line: "#2A2A2A",
    accent: "#EDEDED",
    accentStrong: "#FFFFFF",
    accentInk: "#0A0A0A",
    glow: "#1F1F1F",
    background:
      "radial-gradient(60rem 40rem at 8% -6%, color-mix(in srgb, var(--color-glow) 48%, transparent), transparent 62%), radial-gradient(48rem 34rem at 100% 8%, color-mix(in srgb, var(--color-accent) 6%, transparent), transparent 58%)",
  },
  paper: darkTheme("#adadb4", "#d4d4da", "#2c2c31"),
};

export function darkTokensFor(id: ThemeId): Theme["tokens"] {
  return DARK_THEMES[id] ?? DARK_THEMES.sky;
}

export function applyTheme(id: ThemeId, dark = isDark()) {
  const run = () => {
    const theme = THEMES.find((t) => t.id === id) ?? THEMES[0];
    const c = dark ? darkTokensFor(id) : theme.tokens;
    const root = document.documentElement;
    const map: Record<string, string> = {
      "--color-bg": c.bg, "--color-surface": c.surface, "--color-surface-2": c.surface2, "--color-card": c.card,
      "--color-ink": c.ink, "--color-muted": c.muted, "--color-subtle": c.subtle,
      "--color-line": c.line, "--color-accent": c.accent, "--color-accent-strong": c.accentStrong,
      "--color-accent-ink": c.accentInk, "--color-glow": c.glow,
    };
    for (const [k, v] of Object.entries(map)) root.style.setProperty(k, v);
    root.style.setProperty("--app-background", c.background);
    root.dataset.theme = id;
    root.dataset.dark = dark ? "1" : "0";
    root.style.colorScheme = dark ? "dark" : "light";
    document.body.style.colorScheme = dark ? "dark" : "light";
    try {
      localStorage.setItem(THEME_KEY, id);
      localStorage.setItem(DARK_KEY, dark ? "1" : "0");
    } catch { }
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { id, dark, accent: c.accent, accentStrong: c.accentStrong } }));
    const flash = document.createElement("div");
    flash.className = "theme-flash";
    flash.style.setProperty("--flash", c.accentStrong);
    document.body.appendChild(flash);
    flash.addEventListener("animationend", () => flash.remove(), { once: true });
  };

  if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.startViewTransition(run);
  } else {
    run();
  }
}
