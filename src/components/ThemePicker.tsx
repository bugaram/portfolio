import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../motionPrefs";
import { Check, Palette, X } from "@phosphor-icons/react";
import { THEMES, type Theme, type ThemeId } from "../themes";
import { STRINGS, type Lang } from "../i18n";

function Skeleton({ theme }: { theme: Theme }) {
  const c = theme.tokens;
  return (
    <div
      className="theme-skeleton"
      style={{ backgroundColor: c.bg, backgroundImage: c.background === "none" ? undefined : c.background }}
      aria-hidden="true"
    >
      <div className="theme-skeleton-bar" style={{ background: c.surface, borderColor: c.line }}>
        <span className="h-2 w-2 rounded-full" style={{ background: c.accent }} />
        <span className="h-1.5 w-10 rounded-full" style={{ background: c.muted }} />
        <span className="h-1.5 w-5 rounded-full" style={{ background: c.line }} />
      </div>
      <div className="theme-skeleton-hero">
        <span className="h-2 w-20 rounded-full" style={{ background: c.ink }} />
        <span className="h-2 w-14 rounded-full" style={{ background: c.accent }} />
        <span className="h-1.5 w-24 rounded-full" style={{ background: c.muted }} />
      </div>
      <div className="theme-skeleton-grid">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="theme-skeleton-tile"
            style={{ background: i === 1 ? c.surface2 : c.surface, borderColor: c.line }}
          >
            <span className="h-1 w-4 rounded-full" style={{ background: c.muted }} />
            <span className="h-1 w-6 rounded-full" style={{ background: c.line }} />
          </span>
        ))}
      </div>
      <span className="theme-skeleton-cta" style={{ background: c.accentStrong }} />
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
  onChange: (t: ThemeId) => void;
  label: string;
  lang: Lang;
}) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const s = STRINGS[lang];
  const closeRef = useRef<HTMLButtonElement>(null);
  const current = THEMES.find((t) => t.id === value) ?? THEMES[0];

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
            className="modal-backdrop fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center"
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
              className="card theme-modal w-full max-w-3xl overflow-hidden p-0"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: reduce ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-start justify-between gap-3 border-b border-line p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-line bg-surface-2 text-accent-strong">
                    <Palette size={18} weight="duotone" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-extrabold">{s.themeTitle}</h2>
                    <p className="text-xs text-muted">{s.themeHint}</p>
                  </div>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="fechar"
                  className="focus-ring rounded-full border border-line p-2 text-muted transition-colors hover:text-ink"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="max-h-[68vh] overflow-y-auto p-4 sm:p-5">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {THEMES.map((theme) => {
                    const active = theme.id === value;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => { onChange(theme.id); setOpen(false); }}
                        className={`theme-option focus-ring rounded-2xl border p-2 text-left transition-colors ${
                          active
                            ? "border-accent-strong bg-surface-2"
                            : "border-line bg-surface hover:border-accent-strong"
                        }`}
                      >
                        <div className="relative">
                          <Skeleton theme={theme} />
                          {active ? (
                            <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-accent-strong text-accent-ink shadow-sm">
                              <Check size={12} weight="bold" />
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-3 flex items-center gap-2 px-1 pb-1">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-line"
                            style={{ background: theme.tokens.accent }}
                          />
                          <span className="min-w-0 flex-1 truncate font-display text-sm font-bold">
                            {theme.name}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider text-subtle">
                            {active ? s.theme : theme.id}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-muted">
                <span>{current.name}</span>
                <span className="h-2.5 w-2.5 rounded-full border border-line" style={{ background: current.tokens.accent }} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
