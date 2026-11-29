export interface ThemeTokens {
  bg: string;
  surface: string;
  surface2: string;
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
    tokens: { bg: "#fbf7f4", surface: "#ffffff", surface2: "#f4ede8", ink: "#4a4038", muted: "#8a7c72", subtle: "#a99a8f", line: "#eadfd6", accent: "#e8a598", accentStrong: "#d98c7c", accentInk: "#4a2b24", glow: "#f3cdbd", background: tint(72, 32, "48rem 32rem", "42rem 30rem") },
  },
  {
    id: "mint", name: "Mint",
    tokens: { bg: "#f2faf5", surface: "#ffffff", surface2: "#e8f5ec", ink: "#2e4236", muted: "#6f8879", subtle: "#8aa293", line: "#d6eadf", accent: "#8cc9a6", accentStrong: "#6bb38b", accentInk: "#163323", glow: "#c4ebd5", background: tint(76, 34, "44rem 30rem", "38rem 28rem") },
  },
  {
    id: "lavender", name: "Lavender",
    tokens: { bg: "#f7f4fc", surface: "#ffffff", surface2: "#efe9f7", ink: "#3d3548", muted: "#7a7090", subtle: "#978ca8", line: "#e3dcf0", accent: "#b39ddb", accentStrong: "#9a7fc4", accentInk: "#2a1f3a", glow: "#d9c9f3", background: tint(76, 34) },
  },
  {
    id: "sky", name: "Sky",
    tokens: { bg: "#f1f7fb", surface: "#ffffff", surface2: "#e6f0f7", ink: "#2f4252", muted: "#6b8294", subtle: "#869aa9", line: "#d7e6f1", accent: "#8bb7d9", accentStrong: "#6d9fc4", accentInk: "#16324a", glow: "#cfe5f5", background: "radial-gradient(46rem 32rem at 10% -4%, color-mix(in srgb, var(--color-glow) 70%, transparent), transparent 60%), radial-gradient(42rem 30rem at 100% 8%, color-mix(in srgb, var(--color-accent) 26%, transparent), transparent 56%)" },
  },
  {
    id: "lemon", name: "Lemon",
    tokens: { bg: "#fbf8ec", surface: "#ffffff", surface2: "#f4eed4", ink: "#4a4227", muted: "#8a7f5c", subtle: "#a39873", line: "#ebe2c2", accent: "#e5cf7a", accentStrong: "#d3bb5a", accentInk: "#3a3216", glow: "#f4e9b8", background: "radial-gradient(44rem 30rem at 12% -4%, color-mix(in srgb, var(--color-glow) 75%, transparent), transparent 60%), radial-gradient(40rem 28rem at 100% 8%, color-mix(in srgb, var(--color-accent) 28%, transparent), transparent 56%)" },
  },
  {
    id: "rose", name: "Rose",
    tokens: { bg: "#fbf3f6", surface: "#ffffff", surface2: "#f6e8ee", ink: "#4a3840", muted: "#8a6f7c", subtle: "#a48995", line: "#f0dce5", accent: "#e6a8c0", accentStrong: "#d488a8", accentInk: "#3a1f2c", glow: "#f3c9da", background: tint(76, 34, "44rem 30rem") },
  },
  {
    id: "slate", name: "Slate",
    tokens: { bg: "#f4f5f7", surface: "#ffffff", surface2: "#eceef1", ink: "#38414c", muted: "#6b7684", subtle: "#87919e", line: "#dde1e7", accent: "#b8c4d4", accentStrong: "#9aa9be", accentInk: "#24303d", glow: "#d8e4f0", background: tint(82, 32, "42rem 30rem", "38rem 28rem") },
  },
  {
    id: "cloud", name: "Cloud",
    tokens: { bg: "#fafafa", surface: "#ffffff", surface2: "#f2f2f2", ink: "#3a3a3a", muted: "#767676", subtle: "#8a8a8a", line: "#e5e5e5", accent: "#c9c9c9", accentStrong: "#b5b5b5", accentInk: "#2b2b2b", glow: "#e9e9e9", background: tint(88, 28, "42rem 30rem", "36rem 28rem") },
  },
  {
    id: "paper", name: "Paper",
    tokens: { bg: "#fafafa", surface: "#ffffff", surface2: "#f1f1f1", ink: "#18181a", muted: "#66666a", subtle: "#8a8a8e", line: "#e4e4e4", accent: "#8a8a90", accentStrong: "#111113", accentInk: "#ffffff", glow: "#efefef", background: tint(90, 20, "42rem 30rem", "36rem 28rem") },
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = ((import.meta.env.VITE_DEFAULT_THEME ?? import.meta.env.DEFAULT_THEME ?? "sky") as ThemeId);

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
  try { return localStorage.getItem(DARK_KEY) === "1"; } catch { return false; }
}

const DARK_THEMES: Record<ThemeId, Theme["tokens"]> = {
  petal: { bg: "#241a17", surface: "#30231f", surface2: "#3b2b26", ink: "#f8ebe4", muted: "#d9b9aa", subtle: "#b69a8c", line: "#503a33", accent: "#f0a998", accentStrong: "#ffbca9", accentInk: "#2b1510", glow: "#6d3d31", background: tint(58, 24) },
  mint: { bg: "#12231b", surface: "#1b3026", surface2: "#244132", ink: "#e8f6ed", muted: "#a9c9b6", subtle: "#87a894", line: "#315443", accent: "#8fd3aa", accentStrong: "#a6e8c2", accentInk: "#10281b", glow: "#2c6849", background: tint(62, 26) },
  lavender: { bg: "#1e1a29", surface: "#292238", surface2: "#352b48", ink: "#f1ebfa", muted: "#c2b5dc", subtle: "#9c8cbb", line: "#453a5e", accent: "#bda5e8", accentStrong: "#d1bbf5", accentInk: "#1c1430", glow: "#4d3978", background: tint(60, 24) },
  sky: { bg: "#13202a", surface: "#1b2c3a", surface2: "#24394b", ink: "#e9f3fa", muted: "#a9c3d7", subtle: "#83a1b9", line: "#2e4a60", accent: "#8cc8ef", accentStrong: "#a9d9fa", accentInk: "#0c2233", glow: "#2f5d80", background: tint(64, 22) },
  lemon: { bg: "#252212", surface: "#322e1b", surface2: "#413c24", ink: "#faf5d9", muted: "#d6ca9c", subtle: "#aea27a", line: "#554c2d", accent: "#e9d481", accentStrong: "#f6e49c", accentInk: "#292207", glow: "#6d5b22", background: tint(62, 24) },
  rose: { bg: "#281a20", surface: "#35242e", surface2: "#452b39", ink: "#fae9f0", muted: "#d9b3c3", subtle: "#b18d9d", line: "#5b3f4c", accent: "#efa9c6", accentStrong: "#ffc2da", accentInk: "#2d1320", glow: "#74405a", background: tint(62, 24) },
  slate: { bg: "#191f26", surface: "#232b35", surface2: "#2e3945", ink: "#e9eef5", muted: "#aeb9c7", subtle: "#8895a5", line: "#3a4655", accent: "#a9bfd8", accentStrong: "#c2d4e9", accentInk: "#162230", glow: "#3d536d", background: tint(66, 20) },
  cloud: { bg: "#1e1f22", surface: "#28292d", surface2: "#33353a", ink: "#f2f2f3", muted: "#b8b9bd", subtle: "#94959a", line: "#3e4045", accent: "#cfd0d4", accentStrong: "#e4e5e8", accentInk: "#1a1b1e", glow: "#4a4c52", background: tint(70, 18) },
  paper: { bg: "#1b1b1d", surface: "#242427", surface2: "#2f2f33", ink: "#f4f4f5", muted: "#b4b4b7", subtle: "#909094", line: "#3a3a3e", accent: "#b9b9c0", accentStrong: "#e3e3e6", accentInk: "#151516", glow: "#414147", background: tint(72, 16) },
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
      "--color-bg": c.bg, "--color-surface": c.surface, "--color-surface-2": c.surface2,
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
