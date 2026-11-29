import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "./motionPrefs";
import { List, X, GitBranch } from "@phosphor-icons/react";
import { GITHUB_URL, ageOn, profile, socials } from "./data/profile";
import useGithubProfile, { type GithubProfile } from "./hooks/useGithubProfile";
import { STRINGS, bio, type Lang, LANG_KEY } from "./i18n";
import { applyTheme, isThemeId, DEFAULT_THEME, THEME_KEY, THEMES, type ThemeId } from "./themes";
import Reveal from "./components/Reveal";
import MagneticButton from "./components/MagneticButton";
import LanguageCinema from "./components/LanguageCinema";
import NowPlaying from "./components/NowPlaying";
import ThemePicker from "./components/ThemePicker";
import ProjectsPage from "./components/ProjectsPage";
import SocialIcons from "./components/SocialIcons";
import SmartText, { prettyUrl } from "./components/SmartText";

const HeroScene = lazy(() => import("./components/HeroScene"));

const apiBase = import.meta.env.VITE_API_URL ?? "";

const SECTION_IDS = ["top", "sobre", "stack", "contato"] as const;

function Nav({ lang, setLang, theme, setTheme, identity }: {
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  identity: GithubProfile;
}) {
  const s = STRINGS[lang];
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#top");
  const reduce = useReducedMotion();
  const isProjects =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/projetos");

  const nav = [
    { href: "#sobre", label: s.navSobre },
    { href: "#stack", label: s.navStack },
    { href: "/projetos", label: s.navProjetos },
    { href: "#contato", label: s.navContato },
  ];

  const hrefFor = (href: string) =>
    href.startsWith("#") && isProjects ? `/${href}` : href;

  useEffect(() => {
    if (isProjects) {
      setActive("/projetos");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );

    for (const id of SECTION_IDS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, [isProjects]);

  const linkCls = (href: string) =>
    `nav-link relative block rounded-full px-4 py-1.5 transition-colors hover:text-ink${
      active === href ? " text-accent-ink" : ""
    }`;

  return (
    <header className="sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <a
          href={isProjects ? "/" : "#top"}
          className="nav-brand card inline-flex items-center gap-2.5 font-display text-[15px] font-medium"
        >
          <img
            src={identity.avatarUrl}
            alt={`Avatar GitHub de @${identity.login}`}
            className="h-9 w-9 rounded-full object-cover ring-1 ring-line"
          />
          <span>{identity.name}</span>
        </a>

        <ul className="hidden items-center gap-1 rounded-full border border-line bg-surface/60 p-1 text-sm text-muted backdrop-blur-xl md:flex">
          {nav.map(({ href, label }) => (
            <li key={href} className="relative">
              {active === href && (
                <motion.span
                  layoutId="nav-pill"
                  className="nav-pill absolute inset-0 rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <a
                className={linkCls(href)}
                href={hrefFor(href)}
                aria-current={active === href ? "page" : undefined}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <div
            className="nav-control hidden items-center gap-1 rounded-lg border border-line p-1 sm:flex"
            aria-label={s.lang}
          >
            {(["pt", "en"] as Lang[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  lang === l
                    ? "bg-accent text-accent-ink"
                    : "text-muted hover:text-ink"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          <ThemePicker
            value={theme}
            onChange={setTheme}
            label={s.theme}
            lang={lang}
          />

          <a
            href={GITHUB_URL}
            className="nav-control focus-ring hidden rounded-lg border border-line p-2 text-muted transition-colors hover:border-accent-strong hover:text-accent-strong md:inline-flex"
            aria-label="GitHub"
          >
            <GitBranch size={16} />
          </a>

          <button
            className="rounded-lg border border-line p-2 text-muted md:hidden"
            aria-label="menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <List size={18} weight="duotone" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="px-4 pb-4 md:hidden"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <div className="nav-sheet card rounded-2xl p-2">
              <ul className="flex flex-col gap-1 text-sm">
                {nav.map(({ href, label }) => (
                  <li key={href}>
                    <a
                      className={`block rounded-xl px-3 py-2.5 transition-colors ${active === href ? "bg-accent text-accent-ink" : "text-muted hover:bg-surface-2 hover:text-ink"}`}
                      href={hrefFor(href)}
                      onClick={() => setOpen(false)}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-line px-1 pt-3">
                <div className="nav-control flex items-center gap-1 rounded-lg border border-line p-1">
                  {(["pt", "en"] as Lang[]).map((l) => (
                    <button
                      key={l}
                      onClick={() => setLang(l)}
                      className={`rounded-md px-2.5 py-1 text-xs ${lang === l ? "bg-accent text-accent-ink" : "text-muted"}`}
                    >
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({ lang, apiBase, identity }: { lang: Lang; apiBase: string; identity: GithubProfile }) {
  const s = STRINGS[lang];
  const age = ageOn(profile.birthDate);
  return (
    <section id="top" className="relative isolate flex min-h-[88vh] items-center overflow-hidden px-5">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="hero-glow relative mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-[1.05fr_0.95fr]">
        <div className="hero-copy relative z-10 min-w-0">
          <Reveal><p className="eyebrow">{s.role}</p></Reveal>
          <Reveal delay={0.05}>
            <h1 className="mt-5 text-5xl font-bold leading-[1.02] sm:text-6xl md:text-7xl">
              {s.heroTitle1}<br /><span className="text-accent">{identity.name}{s.heroTitle2}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-5 max-w-xl text-lg text-muted">
              <SmartText text={s.heroSub(age)} lang={lang} />
            </p>
          </Reveal>
          <Reveal delay={0.16}><div className="hero-presence mt-5"><NowPlaying lang={lang} apiBase={apiBase} variant="hero" /></div></Reveal>
          <Reveal delay={0.2}>
            <div className="mt-8 flex flex-wrap gap-3">
              <MagneticButton href="/projetos">{s.ctaProjects}</MagneticButton>
              <MagneticButton href="#contato" variant="ghost">{s.ctaTalk}</MagneticButton>
            </div>
          </Reveal>
          <Reveal delay={0.28}>
            <div className="hero-meta mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              <span><SmartText text={lang === "en" ? "Since 2018" : "Desde 2018"} lang={lang} /></span>
              <span className="text-line">•</span>
              <span><SmartText text={lang === "en" ? "Pro dev since 2021" : "Dev profissional desde 2021"} lang={lang} /></span>
              <span className="text-line">•</span>
              <span>cybersecurity · Rust</span>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="hero-scene relative z-0 min-w-0">
          <div className="relative aspect-square w-full">
            <Suspense fallback={<div className="absolute inset-0 animate-pulse rounded-full bg-surface-2/50" />}>
              <HeroScene />
            </Suspense>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Sobre({ lang, identity }: { lang: Lang; identity: GithubProfile }) {
  const s = STRINGS[lang];
  const age = ageOn(profile.birthDate);
  return (
    <section id="sobre" className="section mx-auto max-w-6xl px-5">
      <Reveal><p className="eyebrow eyebrow--plain">{s.sobre}</p><h2 className="mt-4 text-3xl font-bold sm:text-4xl">{s.sobreTitle}</h2></Reveal>
      <div className="mt-8 grid gap-8 md:grid-cols-[1.3fr_1fr]">
        <Reveal delay={0.05}>
          <p className="max-w-prose whitespace-pre-line text-lg leading-relaxed text-muted">
            <SmartText text={bio(lang, age)} lang={lang} />
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="card identity-card flex h-full flex-col gap-4 p-6">
            <img src={identity.avatarUrl} alt={`Avatar GitHub de @${identity.login}`} className="h-20 w-20 rounded-2xl object-cover" />
            <div><p className="font-display text-xl font-medium">{identity.name}</p><p className="text-sm text-muted">{s.role}</p></div>
            <a href={identity.htmlUrl} className="inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-strong">
              <GitBranch size={15} /> {prettyUrl(identity.htmlUrl)}
            </a>
            <div className="identity-socials border-t border-line pt-4">
              <SocialIcons socials={socials} />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Stack({ lang }: { lang: Lang }) {
  const s = STRINGS[lang];
  return (
    <section id="stack" className="section">
      <div className="mx-auto max-w-2xl px-5 text-center">
        <Reveal>
          <p className="eyebrow eyebrow--plain justify-center">{s.stack}</p>
          <h2 className="section-title mt-4">{s.stackTitle}</h2>
        </Reveal>
      </div>
      <LanguageCinema />
    </section>
  );
}

function Contato({ lang }: { lang: Lang }) {
  const s = STRINGS[lang];
  return (
    <section id="contato" className="section">
      <div className="mx-auto max-w-2xl px-5 text-center">
        <Reveal>
          <p className="eyebrow eyebrow--plain justify-center">{s.contato}</p>
          <h2 className="section-title mt-4">{s.contatoTitle}</h2>
        </Reveal>
        <Reveal delay={0.05}>
          <div className="social-panel card mt-8"><SocialIcons socials={socials} /></div>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  try { localStorage.removeItem("brunno.lang"); localStorage.removeItem("brunno.theme"); } catch { }
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const v = localStorage.getItem(LANG_KEY);
      if (v === "pt" || v === "en") return v;
    } catch { }
    return typeof navigator !== "undefined" && navigator.language.toLowerCase().startsWith("pt") ? "pt" : "pt";
  });
  const [theme, setThemeState] = useState<ThemeId>(() => {
    try {
      const v = localStorage.getItem(THEME_KEY);
      if (isThemeId(v)) return v;
    } catch { }
    return DEFAULT_THEME;
  });

  function setLang(l: Lang) {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch { }
  }
  const identity = useGithubProfile(apiBase);

  function setTheme(t: ThemeId) {
    setThemeState(t);
    applyTheme(t);
  }

  useEffect(() => { applyTheme(theme); }, []);
  useEffect(() => { document.documentElement.lang = lang === "pt" ? "pt-BR" : "en"; }, [lang]);
  useEffect(() => {
    document.title = `${identity.name} — Desenvolvedor Full Stack`;
  }, [identity.name]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "g") {
        e.preventDefault();
        const index = THEMES.findIndex((t) => t.id === theme);
        setTheme(THEMES[(index + 1) % THEMES.length].id);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [theme]);

  const s = STRINGS[lang];
  const projectsRoute =
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/projetos");

  return (
    <>
      <a className="skip-link" href="#top">{lang === "en" ? "Skip to content" : "Pular para o conteúdo"}</a>
      <Nav lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} identity={identity} />
      {projectsRoute ? (
        <>
          <ProjectsPage apiBase={apiBase} />
          <footer className="border-t border-line py-8 text-center text-sm text-subtle">{s.footer(new Date().getFullYear())}</footer>
        </>
      ) : (
        <>
          <main>
            <Hero lang={lang} apiBase={apiBase} identity={identity} />
            <Sobre lang={lang} identity={identity} />
            <Stack lang={lang} />
            <Contato lang={lang} />
          </main>
          <footer className="border-t border-line py-8 text-center text-sm text-subtle">{s.footer(new Date().getFullYear())}</footer>
        </>
      )}
    </>
  );
}
