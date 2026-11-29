import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "../motionPrefs";
import { MusicNotes, Radio } from "@phosphor-icons/react";
import { siDiscord, siSpotify } from "simple-icons";
import type { Lang } from "../i18n";
import { STRINGS } from "../i18n";
import { profile } from "../data/profile";
import { type LyricLine } from "./CinematicLyrics";
import LastFmModal, { type LastFm } from "./LastFmModal";
import { Hint } from "./ui/tooltip";

interface Lyrics { synced: boolean; provider: string | null; lines: LyricLine[] }
interface Track { track: string; artist: string; album: string; artUrl: string | null; progressMs: number; durationMs: number; isPlaying: boolean; source: string; trackId: string | null; url: string | null }
interface Discord { status: string; listening: string | null; link: string; id?: string | null; username?: string | null; displayName?: string | null; avatarUrl?: string | null }
interface State { nowPlaying: Track | null; lyrics: Lyrics | null; discord: Discord; lastfmLink: string; spotifyLink?: string | null; name?: string; lastfm?: LastFm }

const EMPTY: State = {
  nowPlaying: null,
  lyrics: null,
  discord: { status: "offline", listening: null, link: "", id: profile.discordId },
  lastfmLink: "https://www.last.fm",
  spotifyLink: null,
  name: "ygor",
  lastfm: { profile: null, topTracks: [], topArtists: [], topAlbums: [] },
};

function currentLineIndex(lines: LyricLine[], positionMs: number, leadMs = 250): number {
  let index = -1;
  for (let i = 0; i < lines.length; i++) {
    if ((lines[i].time ?? Infinity) <= positionMs + leadMs) index = i;
    else break;
  }
  return index;
}

function fmt(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function discordAvatar(discord: Discord): string {
  if (discord.avatarUrl) return discord.avatarUrl;
  const id = discord.id ?? profile.discordId;
  if (!/^\d+$/.test(id)) return "";
  const index = Number((BigInt(id) >> 22n) % 6n);
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

function SpotifyMark({ size = 14, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" className={className}>
      <path d={siSpotify.path} />
    </svg>
  );
}

function DiscordMark({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" className={className}>
      <path d={siDiscord.path} />
    </svg>
  );
}

function Info({ tip, children, className = "" }: { tip: string; children: ReactNode; className?: string }) {
  return (
    <Hint tip={tip} className={className} contentClassName="max-w-[240px] whitespace-normal">
      <span tabIndex={0} aria-label={tip} className="min-w-0">{children}</span>
    </Hint>
  );
}

export default function NowPlaying({ lang, apiBase, variant = "section" }: { lang: Lang; apiBase: string; variant?: "section" | "hero" }) {
  const s = STRINGS[lang];
  const [state, setState] = useState<State>(EMPTY);
  const [posMs, setPosMs] = useState(0);
  const [open, setOpen] = useState(false);
  const [detailTab, setDetailTab] = useState("profile");
  const reduce = useReducedMotion();
  const anchor = useRef({ at: 0, base: 0, playing: false });

  useEffect(() => {
    let stop = false;
    const ctrl = new AbortController();
    async function load() {
      try {
        const res = await fetch(`${apiBase}/api/state`, { signal: ctrl.signal });
        if (!res.ok) return;
        const data = (await res.json()) as State;
        if (stop) return;
        setState(data);
        const p = data.nowPlaying?.isPlaying ? data.nowPlaying : null;
        anchor.current = { at: performance.now(), base: p?.progressMs ?? 0, playing: Boolean(p?.isPlaying) };
        setPosMs(p?.progressMs ?? 0);
      } catch { return; }
    }
    load();
    const id = window.setInterval(load, 5000);
    return () => { stop = true; ctrl.abort(); window.clearInterval(id); };
  }, [apiBase]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!anchor.current.playing) return;
      setPosMs(anchor.current.base + performance.now() - anchor.current.at);
    }, 120);
    return () => window.clearInterval(id);
  }, []);

  const np = state.nowPlaying?.isPlaying ? state.nowPlaying : null;
  const lines = state.lyrics?.synced ? (state.lyrics.lines ?? []) : [];
  const idx = lines.length ? currentLineIndex(lines, posMs) : -1;
  const duration = np?.durationMs ?? 0;
  const progress = duration > 0 ? Math.max(0, Math.min(1, posMs / duration)) : 0;
  const name = state.name ?? "ygor";
  const lastfm = state.lastfm ?? EMPTY.lastfm!;
  const lastfmProfile = lastfm.profile ?? null;
  const profileUrl = lastfmProfile?.profileUrl ?? state.lastfmLink;
  const trackArt = np?.artUrl ?? null;
  const source = np?.source ?? "";
  const isSpotify = /spotify/i.test(source);
  const sourceLabel = isSpotify ? s.listeningSpotify : np ? `${s.nowPlaying} · ${source || s.lastfm}` : s.notPlaying;
  const discord = state.discord ?? EMPTY.discord;
  const discordName = discord.displayName ?? discord.username ?? "Discord";
  const discordHandle = discord.username ? `@${discord.username}` : `id ${discord.id ?? profile.discordId}`;
  const discordArt = discordAvatar(discord);

  function openDetails(tab: string) {
    setDetailTab(tab);
    setOpen(true);
  }

  const cardTransition = { duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] as const };

  const content = (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {np ? (
          <motion.article
            key="playing"
            className="presence-card block w-full min-w-0 max-w-[440px] overflow-hidden p-4 sm:p-5"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={cardTransition}
            aria-label={`${s.listeningSpotify} · ${np.track}`}
          >
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => openDetails("lyrics")}
                  aria-label={`${s.openLyrics} ${np.track}`}
                  className="presence-art focus-ring relative block h-[112px] w-[112px] overflow-hidden rounded-[28px] border border-line bg-surface-2 sm:h-[150px] sm:w-[150px] sm:rounded-[31px]"
                >
                  <AnimatePresence mode="wait">
                    {trackArt ? (
                      <motion.img
                        key={trackArt}
                        src={trackArt}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      />
                    ) : (
                      <motion.span
                        key="fallback"
                        className="presence-art-fallback absolute inset-0 grid place-items-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <MusicNotes size={34} weight="duotone" className="text-accent-strong" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <span className="presence-badge absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-accent-strong text-accent-ink shadow-lg">
                    {isSpotify ? <SpotifyMark size={15} /> : <Radio size={15} weight="duotone" />}
                  </span>
                </button>
              </div>

              <div className="relative min-w-0 flex-1 pt-1 text-left">
                <div className="flex items-center gap-[7px] text-[11px] font-extrabold uppercase leading-[14px] tracking-[0.08em] text-muted">
                  {isSpotify ? <SpotifyMark size={14} className="shrink-0" /> : <Radio size={14} weight="duotone" className="shrink-0" />}
                  <Info tip={`${s.listeningOn} ${source || s.lastfm}`}>
                    <span className="block truncate">{sourceLabel}</span>
                  </Info>
                </div>

                <Hint tip={`${np.track} · ${np.artist}`} className="mt-2 block w-full">
                  <button
                    type="button"
                    onClick={() => openDetails("profile")}
                    className="presence-title block max-w-full truncate text-left font-display text-[20px] font-extrabold leading-[26px] text-ink sm:text-[22px] sm:leading-[28px]"
                  >
                    {np.track}
                  </button>
                </Hint>

                <p className="presence-meta mt-1 text-[14px] font-bold leading-[18px] text-muted">
                  <Info tip={`${s.by} ${np.artist}`}>
                    <span className="block truncate">{s.by} {np.artist}</span>
                  </Info>
                </p>
                <p className="presence-meta mt-0.5 text-[14px] font-bold leading-[18px] text-muted">
                  <Info tip={`${s.on} ${np.album || "—"}`}>
                    <span className="block truncate">{np.album ? `${s.on} ${np.album}` : s.listeningOn}</span>
                  </Info>
                </p>

                <div className="mt-4">
                  <Hint tip={`${Math.round(progress * 100)}% · ${fmt(posMs)} / ${duration ? fmt(duration) : "--:--"}`} className="w-full">
                    <div
                      className="presence-progress w-full"
                      role="progressbar"
                      aria-label={s.nowPlaying}
                      aria-valuemin={0}
                      aria-valuemax={duration || 1}
                      aria-valuenow={Math.round(posMs)}
                    >
                      <span style={{ width: `${progress * 100}%` }} />
                    </div>
                  </Hint>
                  <span className="mt-0.5 flex justify-between text-[11px] font-bold leading-[14px] text-muted tabular-nums">
                    <span>{fmt(posMs)}</span>
                    <span>{duration ? fmt(duration) : "--:--"}</span>
                  </span>
                </div>
              </div>
            </div>
          </motion.article>
        ) : (
          <motion.article
            key="discord"
            className="presence-card block w-full max-w-[440px] p-4 sm:p-5"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={cardTransition}
            aria-label={`Discord · ${discordName}`}
          >
            <div className="flex items-start gap-4 sm:gap-5">
              <span className="presence-art relative block h-[112px] w-[112px] shrink-0 overflow-hidden rounded-[28px] border border-line bg-surface-2 sm:h-[150px] sm:w-[150px] sm:rounded-[31px]">
                {discordArt ? (
                  <img src={discordArt} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <span className="presence-art-fallback absolute inset-0 grid place-items-center">
                    <DiscordMark size={34} />
                  </span>
                )}
                <span className="presence-badge absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-[#5865F2] text-white shadow-lg">
                  <DiscordMark size={15} />
                </span>
              </span>

              <div className="relative min-w-0 flex-1 pt-1 text-left">
                <div className="flex items-center gap-[7px] text-[11px] font-extrabold uppercase leading-[14px] tracking-[0.08em] text-muted">
                  <DiscordMark size={14} className="shrink-0" />
                  <span>Discord</span>
                </div>
                <Hint tip={discordHandle} className="mt-2 block w-full">
                  <span
                    tabIndex={0}
                    className="presence-title block max-w-full truncate font-display text-[20px] font-extrabold leading-[26px] text-ink sm:text-[22px] sm:leading-[28px]"
                  >
                    {discordName}
                  </span>
                </Hint>
                <p className="presence-meta mt-1 text-[14px] font-bold leading-[18px] text-muted">{discord.status}</p>
              </div>
            </div>
          </motion.article>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <LastFmModal
            name={name}
            lastfm={lastfm}
            np={np}
            lyrics={state.lyrics}
            posMs={posMs}
            duration={duration}
            progress={progress}
            current={idx}
            syncedLabel={s.synced}
            notSyncedLabel={s.notSynced}
            notPlayingLabel={s.notPlaying}
            lyricsEmptyHint={s.lyricsEmptyHint}
            lyricsUnavailable={s.lyricsUnavailable}
            profileUrl={profileUrl}
            initialTab={detailTab}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );

  if (variant === "hero") return <div className="mt-5 max-w-[440px]">{content}</div>;
  return (
    <section id="musica" className="section mx-auto max-w-xl px-5">
      <p className="eyebrow mb-4">{s.navMusica}</p>
      {content}
    </section>
  );
}
