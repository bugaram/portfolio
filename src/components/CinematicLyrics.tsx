import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../motionPrefs";

export interface LyricLine { time: number | null; text: string }

export default function CinematicLyrics({
  lines,
  current,
  synced,
  artUrl,
  syncedLabel,
  notSyncedLabel,
}: {
  lines: LyricLine[];
  current: number;
  synced: boolean;
  artUrl: string | null;
  syncedLabel: string;
  notSyncedLabel: string;
}) {
  const reduce = useReducedMotion();
  const active = current >= 0 ? current : 0;
  const visible = lines.map((l, i) => ({ ...l, i })).filter((l) => Math.abs(l.i - active) <= 2);

  return (
    <div className="cinema relative flex min-h-64 flex-col justify-center overflow-hidden rounded-2xl p-6">
      {artUrl && <div className="cinema-bg absolute inset-0 opacity-15" style={{ backgroundImage: `url("${artUrl.replace(/"/g, "%22")}")` }} />}
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 20%, var(--color-surface) 80%)" }} />
      <div className="relative z-10">
        <div className="mb-4 flex items-center justify-between text-xs text-muted">
          <span>{synced ? syncedLabel : notSyncedLabel}</span>
        </div>
        {lines.length ? (
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }} transition={{ duration: 0.22 }} className="space-y-3 text-center">
              {visible.map((l) => {
                const distance = Math.abs(l.i - active);
                const cls = l.i === active ? "font-semibold text-ink" : distance === 1 ? "text-muted" : "text-subtle";
                return <p key={l.i} className={`${cls} transition-all ${l.i === active ? "scale-100" : "scale-95"}`}>{l.text || "♪"}</p>;
              })}
            </motion.div>
          </AnimatePresence>
        ) : (
          <p className="text-center text-sm text-muted">—</p>
        )}
      </div>
    </div>
  );
}
