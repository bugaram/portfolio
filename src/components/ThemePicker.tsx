import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../motionPrefs";
import { Check, Moon, Palette, Sun, X } from "@phosphor-icons/react";
import { THEMES, isDark, type Theme, type ThemeId } from "../themes";
import { STRINGS, type Lang } from "../i18n";

function Skeleton({ theme, dark = false }: { theme: Theme; dark?: boolean }) {
  const raw = theme.tokens;
  const c = dark ? {
    ...raw,
    bg: `color-mix(in srgb, ${raw.bg} 6%, #050506)`,
    surface: `color-mix(in srgb, ${raw.surface} 10%, #0a0a0d)`,
    surface2: `color-mix(in srgb, ${raw.surface2} 14%, #101014)`,
    ink: `color-mix(in srgb, ${raw.ink} 88%, #ffffff)`,
    line: `color-mix(in srgb, ${raw.line} 22%, #000000)`,
    accent: `color-mix(in srgb, ${raw.accent} 42%, color-mix(in srgb, ${raw.ink} 88%, #ffffff))`,
    accentStrong: raw.accentStrong,
    glow: `color-mix(in srgb, ${raw.glow} 12%, #000000)`,
  } : raw;
  // O background do tema usa var(--color-*); dentro do modal essas vars são do tema ativo.
  // Substituir pelos valores do próprio tema mantém cada preview com a sua cor.
  const background = c.background
    .replaceAll("var(--color-glow)", c.glow)
    .replaceAll("var(--color-accent)", c.accent);
  return (
    <div
      className="theme-skeleton"
      style={{ backgroundColor: dark ? c.bg : `color-mix(in srgb, ${c.accent} 26%, color-mix(in srgb, ${c.glow} 34%, ${c.bg}))`, backgroundImage: background === "none" ? undefined : background }}
      aria-hidden="true"
    >
      <span className="theme-skeleton-band" style={{ background: c.surface, borderColor: c.line }} />
      <span className="theme-skeleton-band" style={{ background: c.surface2, borderColor: c.line }} />
      <span className="theme-skeleton-band theme-skeleton-band-accent" style={{ background: c.accent }} />
    </div>
  );
}

export default function ThemePicker({
  value,
  onChange,
  label,
  lang,
}: {
  value: ThemeId;
  onChange: (t: ThemeId, origin?: { x: number; y: number }, dark?: boolean) => void;
  label: string;
  lang: Lang;
}) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const s = STRINGS[lang];
  const closeRef = useRef<HTMLButtonElement>(null);
  const [dark, setDark] = useState(isDark);
  const current = THEMES.find((t) => t.id === value) ?? THEMES[0];

  function originOf(e: { currentTarget: Element }): { x: number; y: number } {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }

  function choose(t: ThemeId, e: { currentTarget: Element }, close = true) {
    onChange(t, originOf(e));
    if (close) setOpen(false);
  }

  function toggleDark(e: { currentTarget: Element }) {
    const next = !dark;
    setDark(next);
    onChange(value, originOf(e), next);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="focus-ring theme-trigger inline-grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent-strong hover:text-accent-strong"
        title={label}
      >
        <Palette size={16} weight="duotone" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="modal-backdrop fixed inset-0 z-[60] flex items-center justify-center p-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={s.themeTitle}
              onClick={(e) => e.stopPropagation()}
              className="card theme-modal w-full max-w-md overflow-hidden p-0"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-accent-strong">
                    <Palette size={15} weight="duotone" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-extrabold leading-tight">{s.themeTitle}</h2>
                    <p className="truncate text-[11px] text-muted">{s.themeHint}</p>
                  </div>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="fechar"
                  className="focus-ring rounded-full border border-line p-1.5 text-muted transition-colors hover:text-ink"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="max-h-[72vh] overflow-y-auto p-2.5">
                <div className="grid grid-cols-3 gap-2">
                  {THEMES.map((theme) => {
                    const active = theme.id === value;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        aria-pressed={active}
                        onClick={(e) => choose(theme.id, e)}
                        className={`theme-option focus-ring rounded-xl border p-1.5 text-left transition-colors ${
                          active
                            ? "border-accent-strong bg-surface-2"
                            : "border-line bg-surface hover:border-accent-strong"
                        }`}
                      >
                        <div className="relative">
                          <Skeleton theme={theme} dark={dark} />
                          {active ? (
                            <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-accent-strong text-accent-ink shadow-sm">
                              <Check size={10} weight="bold" />
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5 px-0.5 pb-0.5">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-line"
                            style={{ background: theme.tokens.accent }}
                          />
                          <span className="min-w-0 flex-1 truncate font-display text-xs font-bold">
                            {theme.name}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2 text-[11px] text-muted">
                <span>{current.name}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleDark}
                    aria-pressed={dark}
                    aria-label={lang === "pt" ? "Alternar tema escuro" : "Toggle dark theme"}
                    className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-medium transition-colors hover:border-accent-strong hover:text-accent-strong"
                  >
                    <span className="grid h-4 w-4 place-items-center">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={dark ? "moon" : "sun"}
                          initial={reduce ? false : { opacity: 0, rotate: -90, scale: 0.5 }}
                          animate={{ opacity: 1, rotate: 0, scale: 1 }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.5 }}
                          transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                        >
                          {dark ? <Moon size={13} weight="fill" /> : <Sun size={13} weight="fill" />}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    {lang === "pt" ? (dark ? "claro" : "escuro") : (dark ? "light" : "dark")}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
