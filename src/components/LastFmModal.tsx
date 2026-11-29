import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "../motionPrefs";
import { X, MusicNotes, Radio, ArrowSquareOut, Star, Package, GitBranch, Download, Clock, User, ListBullets } from "@phosphor-icons/react";
import CinematicLyrics, { type LyricLine } from "./CinematicLyrics";

export interface LastFmProfile { username: string; name: string; displayName: string; realName: string; imageUrl: string | null; profileUrl: string; country: string; totalScrobbles: number; artistCount: number; trackCount: number; albumCount: number; registeredUnix: number | null }
export interface TopItem { name: string; artist: string; url: string | null; imageUrl: string | null; playcount: number; rank: number; kind: string }
export interface LastFm { profile: LastFmProfile | null; topTracks: TopItem[]; topArtists: TopItem[]; topAlbums: TopItem[] }
interface Lyrics { synced: boolean; provider: string | null; lines: LyricLine[] }
interface Track { track: string; artist: string; album: string; artUrl: string | null; progressMs: number; durationMs: number; isPlaying: boolean; source: string; trackId: string | null; url: string | null }

const EMPTY_TOP = { topTracks: [], topArtists: [], topAlbums: [] };

function fmt(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function LastFmModal({
  name,
  lastfm,
  np,
  lyrics,
  posMs,
  duration,
  progress,
  current,
  syncedLabel,
  notSyncedLabel,
  notPlayingLabel,
  lyricsEmptyHint,
  lyricsUnavailable,
  profileUrl,
  initialTab = "profile",
  onClose,
}: {
  name: string;
  lastfm: LastFm;
  np: Track | null;
  lyrics: Lyrics | null;
  posMs: number;
  duration: number;
  progress: number;
  current: number;
  syncedLabel: string;
  notSyncedLabel: string;
  notPlayingLabel: string;
  lyricsEmptyHint: string;
  lyricsUnavailable: string;
  profileUrl: string;
  initialTab?: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const reduce = useReducedMotion();
  const p = lastfm?.profile ?? null;
  const top = lastfm ?? EMPTY_TOP;
  const tabs: Array<[string, string, typeof User]> = [
    ["profile", "Perfil", User],
    ["lyrics", "Letra", MusicNotes],
    ["tracks", "Top tracks", ListBullets],
    ["artists", "Top artistas", Radio],
    ["albums", "Top albums", Package],
  ];
  const list = tab === "tracks" ? top.topTracks : tab === "artists" ? top.topArtists : tab === "albums" ? top.topAlbums : [];
  const avatar = p?.imageUrl ?? np?.artUrl ?? null;
  const trackArt = np?.artUrl ?? null;
  const stats: Array<[string, number, typeof Star]> = [
    ["scrobbles", p?.totalScrobbles ?? 0, Star],
    ["artists", p?.artistCount ?? 0, Radio],
    ["tracks", p?.trackCount ?? 0, MusicNotes],
    ["albums", p?.albumCount ?? 0, Package],
  ];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <AnimatePresence>
      <motion.div className="modal-backdrop fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div role="dialog" aria-modal="true" className="card max-h-[90vh] w-full max-w-3xl overflow-hidden p-0" onClick={(e) => e.stopPropagation()} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }} transition={{ duration: 0.22 }}>
          <div className="flex items-center justify-between gap-3 border-b border-line p-4">
            <div className="flex min-w-0 items-center gap-3">
              {avatar ? <img src={avatar} alt="" className="h-14 w-14 rounded-2xl object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-2xl bg-surface-2"><User size={22} weight="duotone" /></span>}
              <div className="min-w-0">
                <h3 className="truncate font-display text-lg font-medium">{name}</h3>
                <p className="truncate text-xs text-muted">@{p?.username ?? name} · Last.fm</p>
                <a className="text-xs text-accent-strong" href={p?.profileUrl ?? profileUrl} target="_blank" rel="noreferrer">perfil <ArrowSquareOut size={11} className="inline" /></a>
              </div>
            </div>
            <button className="rounded-full border border-line p-2 text-muted hover:text-ink" aria-label="close" onClick={onClose}><X size={16} /></button>
          </div>

          <div className="flex gap-1 overflow-x-auto border-b border-line p-2">
            {tabs.map(([id, label, Icon]) => (
              <motion.button key={id} whileTap={{ scale: 0.96 }} onClick={() => setTab(id)} className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${tab === id ? "bg-accent text-accent-ink" : "text-muted hover:bg-surface-2"}`}>
                <Icon size={14} weight={tab === id ? "fill" : "duotone"} />{label}
              </motion.button>
            ))}
          </div>

          <div className="max-h-[70vh] overflow-y-auto p-4">
            {tab === "profile" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {stats.map(([label, value, Icon]) => (
                    <div key={label} className="card p-3">
                      <Icon size={16} weight="duotone" className="text-muted" />
                      <div className="mt-1 text-xl font-semibold">{value}</div>
                      <div className="text-xs text-muted">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 text-sm text-muted">
                  <span><User size={14} className="mr-1 inline" />{p?.realName || name}</span>
                  {p?.country && <span>{p.country}</span>}
                  {p?.registeredUnix && <span><Clock size={14} className="mr-1 inline" />{new Date(p.registeredUnix * 1000).toLocaleDateString()}</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <a className="chip" href={p?.profileUrl ?? profileUrl} target="_blank" rel="noreferrer"><GitBranch size={13} /> Last.fm</a>
                  {np?.url && <a className="chip" href={np.url} target="_blank" rel="noreferrer"><ArrowSquareOut size={13} /> faixa</a>}
                  <span className="chip"><Download size={13} />{np?.source ?? "—"}</span>
                </div>
              </div>
            )}

            {list.length ? (
              <ul className="space-y-2">
                {list.map((x) => (
                  <motion.li key={x.name + x.rank} whileHover={{ x: 2 }} className="card flex items-center gap-3 p-2">
                    {x.imageUrl ? <img src={x.imageUrl} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="h-11 w-11 rounded-xl bg-surface-2" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">{x.name}</span>
                      <span className="block truncate text-xs text-muted">{x.artist}</span>
                    </span>
                    <span className="text-xs text-muted">{x.playcount}</span>
                  </motion.li>
                ))}
              </ul>
            ) : null}

            {tab === "lyrics" && (
              !np ? (
                <div className="grid place-items-center gap-3 rounded-2xl border border-line bg-surface-2/60 p-8 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-surface text-accent-strong"><MusicNotes size={26} weight="duotone" /></span>
                  <h4 className="font-display text-lg font-bold">{notPlayingLabel}</h4>
                  <p className="text-sm text-muted">{lyricsEmptyHint}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                    <div className="aspect-square overflow-hidden rounded-2xl border border-line bg-surface-2">
                      {trackArt ? <img src={trackArt} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center"><MusicNotes size={32} weight="duotone" className="text-muted" /></div>}
                    </div>
                    <div>
                      <h4 className="font-display text-xl font-medium">{np.track}</h4>
                      <p className="text-sm text-muted">{np.artist}{np.album ? ` · ${np.album}` : ""}</p>
                      <p className="mt-1 text-xs text-subtle">{np.source}</p>
                    </div>
                  </div>
                  {lyrics?.lines?.length ? (
                    <CinematicLyrics lines={lyrics.lines} current={current} synced={Boolean(lyrics.synced)} artUrl={trackArt} syncedLabel={syncedLabel} notSyncedLabel={notSyncedLabel} />
                  ) : (
                    <div className="grid place-items-center gap-2 rounded-2xl border border-line bg-surface-2/60 p-6 text-center">
                      <MusicNotes size={24} weight="duotone" className="text-accent-strong" />
                      <p className="text-sm text-muted">{lyricsUnavailable}</p>
                    </div>
                  )}
                  <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={duration || 1} aria-valuenow={Math.round(posMs)}><span style={{ width: `${progress * 100}%` }} /></div>
                  <div className="flex justify-between text-xs text-muted"><span>{fmt(posMs)}</span><span>{duration ? fmt(duration) : "--:--"}</span></div>
                </div>
              )
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
