import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { DotsThree, FolderSimple, GitBranch, House } from "@phosphor-icons/react";
import { ageOn, profile, socials } from "./data/profile";
import useGithubProfile, { type GithubProfile } from "./hooks/useGithubProfile";
import { STRINGS, bio, type Lang, LANG_KEY } from "./i18n";
import { applyTheme, darkTokensFor, isDark, isThemeId, themeWipe, DEFAULT_THEME, THEMES, THEME_KEY, type ThemeId } from "./themes";
import Reveal from "./components/Reveal";
import LanguageCinema from "./components/LanguageCinema";
import NowPlaying from "./components/NowPlaying";
import ThemePicker from "./components/ThemePicker";
import ProjectsPage from "./components/ProjectsPage";
import SocialIcons from "./components/SocialIcons";
import SmartText from "./components/SmartText";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./components/ui/tooltip";

// Em produção a API vive no mesmo processo e domínio do site.
// Ignora VITE_API_URL configurado no Railway para não misturar HTTP/HTTPS.
const apiBase = import.meta.env.PROD ? "" : (import.meta.env.VITE_API_URL ?? "");

function viewFromPath(path: string): "home" | "projects" {
  return path.startsWith("/projetos") ? "projects" : "home";
}

function Identity({ identity }: { identity: GithubProfile }) {
  return (
    <div className="identity flex flex-col items-center gap-2 text-center">
      <img
        src={identity.avatarUrl}
        alt={`Avatar GitHub de @${identity.login}`}
        className="identity-avatar h-38 w-38 shrink-0 rounded-[28px] object-cover ring-1 ring-line"
      />
      <div className="min-w-0">
        <p className="truncate font-display text-3xl font-medium">{identity.name}</p>
        <a href={identity.htmlUrl} className="inline-flex items-center gap-1 text-sm text-muted hover:text-accent-strong">
          <GitBranch size={13} /> {identity.htmlUrl.replace(/^https?:\/\//, "")}
        </a>
      </div>
    </div>
  );
}

function Home({ lang, identity }: { lang: Lang; identity: GithubProfile }) {
  const s = STRINGS[lang];
  const age = ageOn(profile.birthDate);
  return (
    <div className="home-compact relative isolate min-w-0 px-5 py-6">
      <div className="hero-glow relative mx-auto grid w-full max-w-6xl items-center justify-items-center gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="flex min-w-0 flex-col items-center space-y-4 text-center">
          <Reveal><Identity identity={identity} /></Reveal>
          <Reveal delay={0.05} className="w-full max-w-md">
            <NowPlaying lang={lang} apiBase={apiBase} variant="hero" />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span><SmartText text={lang === "en" ? "Coding for 4 years" : "Codo há 4 anos"} lang={lang} /></span>
              <span className="text-line">•</span>
              <span><SmartText text={lang === "en" ? "Open source" : "Open source"} lang={lang} /></span>
              <span className="text-line">•</span>
              <span>fullstack</span>
            </div>
          </Reveal>
        </div>

        <div className="flex min-w-0 flex-col items-center space-y-4 text-center">
          <Reveal>
            <h1 className="text-4xl font-bold leading-[1.02] sm:text-5xl lg:text-6xl">
              {s.heroTitle1}<br /><span className="text-accent">{identity.name}{s.heroTitle2}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="text-base text-muted"><SmartText text={s.heroSub(age)} lang={lang} /></p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted"><SmartText text={bio(lang, age)} lang={lang} /></p>
          </Reveal>
          <Reveal delay={0.15} className="w-full"><LanguageCinema /></Reveal>
          <p className="sr-only" id="contato" />
        </div>
      </div>
    </div>
  );
}

function BottomBar({ view, setView, lang, setLang, theme, setTheme }: {
  view: "home" | "projects";
  setView: (v: "home" | "projects") => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: ThemeId;
  setTheme: (t: ThemeId, origin?: { x: number; y: number }, dark?: boolean) => void;
}) {
  const s = STRINGS[lang];
  const languages = [["pt", "Português"], ["en", "English"]] as const;
  return (
    <nav aria-label={lang === "pt" ? "Navegação principal" : "Main navigation"} className="bottom-nav fixed inset-x-0 bottom-0 z-40">
      <div className="bottom-nav-inner mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3 sm:px-5 sm:py-3">
        <div className="bottom-nav-pages order-1 flex items-center gap-1 rounded-full border border-line bg-card p-1">
          <button
            onClick={() => setView("home")}
            aria-current={view === "home" ? "page" : undefined}
            data-active={view === "home"}
            className="nav-seg bottom-nav-page rounded-full px-4 py-1.5 text-xs font-medium transition-colors"
          >
            <House size={16} className="sm:hidden" aria-hidden="true" />
            <span className="sm:hidden">{lang === "pt" ? "Início" : "Home"}</span>
            <span className="hidden sm:inline">home</span>
          </button>
          <button
            onClick={() => setView("projects")}
            aria-current={view === "projects" ? "page" : undefined}
            data-active={view === "projects"}
            className="nav-seg bottom-nav-page rounded-full px-4 py-1.5 text-xs font-medium transition-colors"
          >
            <FolderSimple size={16} className="sm:hidden" aria-hidden="true" />
            {s.navProjetos}
          </button>
        </div>
        <div className="social-u order-2 hidden justify-center sm:flex">
          <SocialIcons socials={socials} />
        </div>
        <TooltipProvider delayDuration={120} skipDelayDuration={200}>
          <div className="order-2 flex items-center gap-2 sm:order-3">
            <div className="hidden items-center gap-1 rounded-lg border border-line bg-card p-1 sm:flex">
              {languages.map(([l, name]) => (
                <Tooltip key={l}>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setLang(l)}
                      data-active={lang === l}
                      className="nav-seg hint-chip rounded-md px-2 py-1 text-xs"
                    >
                      {l.toUpperCase()}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top">{name}</TooltipContent>
                </Tooltip>
              ))}
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex">
                  <ThemePicker value={theme} onChange={setTheme} label={s.theme} lang={lang} />
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">{s.theme}</TooltipContent>
            </Tooltip>
            <button
              type="button"
              popoverTarget="mobile-nav-more"
              aria-label={lang === "pt" ? "Mais opções" : "More options"}
              className="bottom-nav-more focus-ring grid place-items-center rounded-full border border-line text-ink sm:hidden"
            >
              <DotsThree size={22} weight="bold" aria-hidden="true" />
            </button>
            <div id="mobile-nav-more" popover="auto" className="bottom-nav-popover card p-4 sm:hidden">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-ink">{lang === "pt" ? "Idioma" : "Language"}</p>
                <div className="grid grid-cols-2 gap-2">
                  {languages.map(([l, name]) => (
                    <button
                      key={l}
                      type="button"
                      lang={l}
                      onClick={() => setLang(l)}
                      aria-pressed={lang === l}
                      data-active={lang === l}
                      className="nav-seg min-h-11 rounded-xl px-2 text-sm font-medium"
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 space-y-2 border-t border-line pt-3">
                <p className="text-sm font-semibold text-ink">{lang === "pt" ? "Links sociais" : "Social links"}</p>
                <SocialIcons socials={socials} />
              </div>
            </div>
          </div>
        </TooltipProvider>
      </div>
    </nav>
  );
}

export default function App() {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const v = localStorage.getItem(LANG_KEY);
      if (v === "pt" || v === "en") return v;
    } catch { }
    return "pt";
  });
  const [theme, setThemeState] = useState<ThemeId>(() => {
    try {
      const v = localStorage.getItem(THEME_KEY);
      if (isThemeId(v)) return v;
    } catch { }
    return DEFAULT_THEME;
  });
  const [path, setPath] = useState(() => (typeof window === "undefined" ? "/" : window.location.pathname));
  const view = viewFromPath(path);

  const identity = useGithubProfile(apiBase);

  function setLang(l: Lang) {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch { }
  }

  function setTheme(t: ThemeId, origin?: { x: number; y: number }, dark?: boolean) {
    const tokens = (THEMES.find((item) => item.id === t) ?? THEMES[0]).tokens;
    const point = origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = dark ?? isDark() ? darkTokensFor(t) : tokens;
    themeWipe(point.x, point.y, target.accentStrong);
    setThemeState(t);
    applyTheme(t, dark ?? isDark());
  }

  useEffect(() => { applyTheme(theme); }, []);
  useEffect(() => { document.documentElement.lang = lang === "pt" ? "pt-BR" : "en"; }, [lang]);
  useEffect(() => { document.title = `${identity.name} — Desenvolvedor Full Stack`; }, [identity.name]);

  const navigate = useCallback((to: string) => {
    if (typeof window === "undefined" || to === window.location.pathname) return;
    window.history.pushState({}, "", to);
    setPath(to);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const go = useCallback((next: "home" | "projects") => {
    navigate(next === "home" ? "/" : "/projetos");
  }, [navigate]);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (document.querySelector("#mobile-nav-more:popover-open")) return;
      if (e.key === "ArrowRight") go("projects");
      else if (e.key === "ArrowLeft") go("home");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  function onPanEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -60) go("projects");
    else if (info.offset.x > 60) go("home");
  }

  return (
    <>
      <a className="skip-link" href="#top">{lang === "en" ? "Skip to content" : "Pular para o conteúdo"}</a>
      <motion.main
        id="top"
        onPanEnd={onPanEnd}
        className="relative min-h-[calc(100vh-4.5rem)] overflow-hidden pb-20 mobile-dock-content"
      >
        <AnimatePresence mode="wait" initial={false}>
          {view === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <Home lang={lang} identity={identity} />
            </motion.div>
          ) : (
            <motion.div
              key="projects"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProjectsPage apiBase={apiBase} path={path} onNavigate={navigate} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>
      <BottomBar view={view} setView={go} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />
    </>
  );
}
