import http from "node:http";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, "dist");
const PORT = Number(process.env.PORT ?? 8787);
const LANYARD_BASE = process.env.LANYARD_BASE ?? "https://api.lanyard.rest";
const LANYARD_WS_URL = process.env.LANYARD_WS_URL ?? "wss://api.lanyard.rest/socket";
const GITHUB_USER = process.env.GITHUB_USER ?? "";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN ?? "";
const LASTFM_BASE = "https://ws.audioscrobbler.com/2.0/";
const MUSIXMATCH_BASE = process.env.MUSIXMATCH_BASE ?? "https://api.musixmatch.com";
const MUSIXMATCH_API_KEY = process.env.MUSIXMATCH_API_KEY ?? "";
const LASTFM_USER = process.env.LASTFM_USER ?? "cz0";
const NAME = process.env.nome ?? process.env.NAME ?? "ygor";
const LASTFM_API_KEY = process.env.LASTFM_API_KEY ?? "";
const DISCORD_USER_ID = process.env.DISCORD_USER_ID ?? "";
const DISCORD_LINK = DISCORD_USER_ID ? `https://discord.com/users/${DISCORD_USER_ID}` : "";
const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID ?? "";
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET ?? "";
const SPOTIFY_REFRESH_TOKEN = process.env.SPOTIFY_REFRESH_TOKEN ?? "";
const LASTFM_LINK = `https://www.last.fm/user/${LASTFM_USER}`;
const UA = "portfolio/1.0 (+https://localhost)";

const cache = new Map();
const CACHE_LIMIT = 500;

function store(key, entry) {
  cache.set(key, entry);
  if (cache.size <= CACHE_LIMIT) return;
  const now = Date.now();
  for (const [k, v] of cache) {
    if (!v.promise && now - v.at >= v.ttl) cache.delete(k);
    if (cache.size <= CACHE_LIMIT / 2) break;
  }
  while (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

async function cached(key, ttl, fn) {
  const now = Date.now();
  const hit = cache.get(key);
  if (hit && !hit.promise && now - hit.at < hit.ttl) {
    if (hit.error) throw hit.error;
    return hit.value;
  }
  if (hit?.promise && now - hit.at < ttl) return hit.promise;

  const stale = hit && "value" in hit ? hit.value : undefined;
  const promise = Promise.resolve().then(fn).then(
    (value) => {
      store(key, { at: Date.now(), ttl, value });
      return value;
    },
    (err) => {
      // GitHub rate limit e upstream fora: serve o ultimo valor por mais um minuto
      if (stale !== undefined) {
        store(key, { at: Date.now(), ttl: Math.min(ttl, 60000), value: stale });
        return stale;
      }
      store(key, { at: Date.now(), ttl: Math.min(ttl, 10000), error: err });
      throw err;
    },
  );
  store(key, { at: now, ttl, promise, stale });
  return promise;
}

async function fetchJson(url, opts = {}, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal, headers: { "User-Agent": UA, ...(opts.headers ?? {}) } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally { clearTimeout(id); }
}

async function fetchText(url, opts = {}, timeoutMs = 10000) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal, headers: { "User-Agent": UA, ...(opts.headers ?? {}) } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally { clearTimeout(id); }
}

function bestImage(images) {
  if (!Array.isArray(images) || images.length === 0) return null;
  const PLACEHOLDER = "2a96cbd8b46e442fc41c2b86b821562f";
  const url = images[images.length - 1]?.["#text"] || images[0]?.["#text"] || "";
  if (!url || url.includes(PLACEHOLDER)) return null;
  return url.replace(/^http:\/\//, "https://");
}

async function lastfm(method, params = {}) {
  if (!LASTFM_API_KEY) return null;
  const sp = new URLSearchParams({ method, user: LASTFM_USER, api_key: LASTFM_API_KEY, format: "json" });
  for (const [k, v] of Object.entries(params)) sp.set(k, String(v));
  const json = await fetchJson(`${LASTFM_BASE}?${sp}`);
  if (json && typeof json === "object" && "error" in json) return null;
  return json;
}

async function getLastfmNowPlaying() {
  const json = await lastfm("user.getrecenttracks", { limit: 1, extended: 0 });
  const t = json?.recenttracks?.track?.[0];
  if (!t) return null;
  const nowPlaying = t["@attr"]?.nowplaying === "true";
  return {
    track: t.name ?? "",
    artist: t.artist?.["#text"] ?? "",
    album: t.album?.["#text"] ?? "",
    artUrl: bestImage(t.image),
    progressMs: 0,
    durationMs: 0,
    isPlaying: nowPlaying,
    source: "Last.fm",
    trackId: null,
    url: t.url ?? null,
  };
}

async function getLastfmProfile() {
  const json = await lastfm("user.getinfo", {});
  const u = json?.user;
  if (!u) return null;
  const image = bestImage(u.image) ?? null;
  const country = u.country && u.country !== "None" ? u.country : "";
  return {
    username: u.name ?? LASTFM_USER, name: NAME, realName: u.realname ?? "", displayName: NAME, imageUrl: image, profileUrl: u.url ?? LASTFM_LINK,
    country, totalScrobbles: Number(u.playcount) || 0, artistCount: Number(u.artist_count) || 0, trackCount: Number(u.track_count) || 0, albumCount: Number(u.album_count) || 0,
    registeredUnix: Number(u.registered?.unixtime) || null,
  };
}

async function getArtistImage(name) { try { const json = await fetchJson(`https://api.deezer.com/search/artist?q=${encodeURIComponent(name)}&limit=1`); const a = json?.data?.[0]; return a?.picture_medium ?? a?.picture_big ?? null; } catch { return null; } }
async function getTrackImage(artist, track) {
  if (!artist?.trim() || !track?.trim()) return null;
  const cover = (json) => {
    const hit = json?.data?.[0];
    return hit?.album?.cover_medium ?? hit?.album?.cover_big ?? hit?.album?.cover ?? null;
  };
  const quoted = `artist:"${artist}" track:"${track}"`;
  try {
    const strict = await fetchJson(`https://api.deezer.com/search?q=${encodeURIComponent(quoted)}&limit=1`).then(cover).catch(() => null);
    if (strict) return strict;
    const loose = await fetchJson(`https://api.deezer.com/search?q=${encodeURIComponent(`${artist} ${track}`)}&limit=5`).then((json) => {
      const hits = Array.isArray(json?.data) ? json.data : [];
      const match = hits.find((h) => String(h?.artist?.name ?? "").toLowerCase() === artist.toLowerCase())
        ?? hits.find((h) => String(h?.title ?? "").toLowerCase().includes(track.toLowerCase()))
        ?? hits[0];
      return match?.album?.cover_medium ?? match?.album?.cover_big ?? match?.album?.cover ?? null;
    }).catch(() => null);
    return loose;
  } catch { return null; }
}
async function getLastfmTop() {
  const [tracks, artists, albums] = await Promise.all([
    lastfm("user.gettoptracks", { period: "overall", limit: 8 }).catch(() => null),
    lastfm("user.gettopartists", { period: "overall", limit: 8 }).catch(() => null),
    lastfm("user.gettopalbums", { period: "overall", limit: 8 }).catch(() => null),
  ]);
  const map = (a, kind) => (Array.isArray(a) ? a : []).map((x, i) => ({
    name: x.name ?? "", artist: x.artist?.["#text"] ?? x.artist?.name ?? "", url: x.url ?? null, imageUrl: bestImage(x.image), playcount: Number(x.playcount) || 0, rank: Number(x["@attr"]?.rank) || i + 1, kind,
  }));
  const topTracks = map(tracks?.toptracks?.track, "track"); const topArtists = map(artists?.topartists?.artist, "artist"); const topAlbums = map(albums?.topalbums?.album, "album");
  const artistsWithImages = await Promise.all(topArtists.map(async (a) => ({ ...a, imageUrl: a.imageUrl ?? (await getArtistImage(a.name)), artist: a.artist || a.name })));
  // Last.fm nao devolve capa em user.gettoptracks; Deezer preenche a partir de artista+faixa.
  const tracksWithImages = await Promise.all(topTracks.map(async (t) => ({ ...t, imageUrl: t.imageUrl ?? (await getTrackImage(t.artist, t.name)) })));
  return { topTracks: tracksWithImages, topArtists: artistsWithImages, topAlbums };
}

let spotifyToken = null;
async function spotifyAccessToken() {
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) return null;
  if (spotifyToken && spotifyToken.expiresAt > Date.now() + 5000) return spotifyToken.token;
  const body = new URLSearchParams({ grant_type: "refresh_token", refresh_token: SPOTIFY_REFRESH_TOKEN });
  const basic = Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64");
  const json = await fetchJson("https://accounts.spotify.com/api/token", {
    method: "POST", headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" }, body,
  });
  if (!json?.access_token) return null;
  spotifyToken = { token: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000 };
  return spotifyToken.token;
}

async function getSpotifyNowPlaying() {
  const token = await spotifyAccessToken();
  if (!token) return null;
  const res = await fetch("https://api.spotify.com/v1/me/player/currently-playing", { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 204 || !res.ok) return null;
  const json = await res.json();
  if (!json?.item) return null;
  const it = json.item;
  return {
    track: it.name ?? "",
    artist: (it.artists ?? []).map((a) => a.name).join(", "),
    album: it.album?.name ?? "",
    artUrl: it.album?.images?.[0]?.url ?? null,
    progressMs: json.progress_ms ?? 0,
    durationMs: it.duration_ms ?? 0,
    isPlaying: Boolean(json.is_playing),
    source: "Spotify",
    trackId: it.id ?? null,
    url: it.external_urls?.spotify ?? null,
  };
}

function parseLrc(lrc) {
  const out = [];
  const re = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  for (const raw of String(lrc).split("\n")) {
    re.lastIndex = 0; const stamps = []; let m; let lastIndex = 0;
    while ((m = re.exec(raw)) !== null) {
      const frac = m[3] ? Number(`0.${m[3]}`) : 0;
      stamps.push(Number(m[1]) * 60 + Number(m[2]) + frac);
      lastIndex = re.lastIndex;
    }
    if (!stamps.length) continue;
    const text = raw.slice(lastIndex).trim();
    if (!text) continue;
    for (const t of stamps) out.push({ time: t * 1000, text });
  }
  return out.sort((a, b) => a.time - b.time);
}

async function getLyrics(artist, track, album, durationSec, trackId) {
  if (!artist?.trim() || !track?.trim()) return null;
  const key = `${artist}|${track}|${album ?? ""}|${trackId ?? ""}`.toLowerCase();
  return cached(`lyrics:${key}`, 86400000, () => fetchLyrics(artist, track, album, durationSec, trackId)).catch(() => null);
}

async function fetchLyrics(artist, track, album, durationSec, trackId) {
  let result = null;
  // Musixmatch quando houver key/track id; Lanyard WS nÃ£o provÃª letra; fallback LRCLib sem key
  if (MUSIXMATCH_API_KEY && trackId) {
    try {
      const sp = new URLSearchParams({ format: "json", apikey: MUSIXMATCH_API_KEY, track_spotify_id: trackId, subtitle_format: "lrc" });
      const json = await fetchJson(`${MUSIXMATCH_BASE}/ws/1.1/track.subtitle.get?${sp}`).catch(() => null);
      const subtitle = json?.message?.body?.subtitle;
      const body = subtitle?.subtitle_body ?? "";
      const lines = body ? parseLrc(body) : [];
      if (lines.length) result = { synced: true, provider: "Musixmatch", lines };
    } catch { /* fall through */ }
  }
  if (!result) {
    try {
      const sp = new URLSearchParams({ artist_name: artist, track_name: track });
      if (album) sp.set("album_name", album);
      if (durationSec) sp.set("duration", String(Math.round(durationSec)));
      let hit = await fetchJson(`https://lrclib.net/api/get?${sp}`).catch(() => null);
      let synced = hit?.syncedLyrics;
      let plain = hit?.plainLyrics;
      if (!synced) {
        const results = await fetchJson(`https://lrclib.net/api/search?${new URLSearchParams({ track_name: track, artist_name: artist })}`).catch(() => []);
        const best = (Array.isArray(results) ? results : []).find((r) => r.syncedLyrics) ?? (Array.isArray(results) ? results : []).find((r) => r.plainLyrics);
        synced = best?.syncedLyrics; plain = best?.plainLyrics;
      }
      const lines = synced ? parseLrc(synced) : (plain ? String(plain).split(/\r?\n/).filter((x) => x.trim()).map((text) => ({ time: null, text: text.trim() })) : []);
      result = { synced: Boolean(synced) && lines.some((l) => l.time !== null), provider: "LRCLib", lines };
    } catch { result = null; }
  }
  return result;
}

function normalizeStatus(v) {
  const s = typeof v === "string" ? v.toLowerCase() : "";
  return s === "online" || s === "idle" || s === "dnd" ? s : "offline";
}

function normalizeActivity(a) {
  if (!a || typeof a !== "object") return null;
  const type = Number(a.type ?? 0);
  const name = typeof a.name === "string" ? a.name : "";
  const details = typeof a.details === "string" ? a.details : null;
  const state = typeof a.state === "string" ? a.state : null;
  const app = typeof a.application_id === "string" || typeof a.applicationId === "string" ? (a.application_id ?? a.applicationId) : null;
  const large = a.assets?.large_image ?? a.assets?.largeImage ?? a.assets?.largeImageUrl ?? null;
  let imageUrl = null;
  if (typeof large === "string") {
    if (large.startsWith("http")) imageUrl = large;
    else if (large.startsWith("mp:")) imageUrl = `https://media.discordapp.net/${large.slice(3)}`;
    else if (app) imageUrl = `https://cdn.discordapp.com/app-assets/${app}/${large}.png`;
  }
  return { type, name, details, state, app, imageUrl, buttons: Array.isArray(a.buttons) ? a.buttons : [], buttonUrls: Array.isArray(a.button_urls) ? a.button_urls : [] };
}

function normalizeSpotify(sp) {
  if (!sp || typeof sp !== "object") return null;
  const trackId = sp.track_id ?? sp.trackId ?? sp.sync_id ?? null;
  return {
    trackId: trackId ? String(trackId) : null,
    song: sp.song ?? sp.track ?? sp.name ?? "",
    artist: Array.isArray(sp.artist) ? sp.artist.join(", ") : (sp.artist ?? ""),
    album: sp.album ?? "",
    artUrl: sp.album_art_url ?? sp.albumArtUrl ?? null,
    start: sp.timestamps?.start ?? null,
    end: sp.timestamps?.end ?? null,
  };
}

function normalizePresence(p) {
  const raw = Array.isArray(p?.activities) ? p.activities : [];
  const activities = raw.map(normalizeActivity).filter((a) => a && a.type !== 4 && a.name);
  const spotify = normalizeSpotify(p?.spotify);
  const listeningRaw = raw.find((x) => x?.type === 2 || x?.name === "Spotify");
  const listening = spotify?.song ?? (listeningRaw ? (listeningRaw.details ?? listeningRaw.name ?? null) : null);
  return { status: normalizeStatus(p?.discord_status ?? p?.status), activities, spotify, listening, listening_to_spotify: Boolean(p?.listening_to_spotify ?? p?.listeningToSpotify ?? spotify) };
}

function fetchDiscordPresence() {
  return new Promise((resolve) => {
    let done = false;
    let timer;
    let ws;
    const finish = (v) => { if (done) return; done = true; clearTimeout(timer); try { ws?.close(); } catch { /* noop */ } resolve(v); };
    if (!DISCORD_USER_ID) { finish(null); return; }
    try { ws = new WebSocket(LANYARD_WS_URL); } catch { finish(null); return; }
    timer = setTimeout(() => finish(null), 5000);
    const subscribe = () => { try { ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_USER_ID } })); } catch { finish(null); } };
    ws.addEventListener("open", subscribe);
    ws.addEventListener("message", (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.op === 1) { subscribe(); return; }
        if (data.op !== 0) return;
        if (data.t !== "INIT_STATE" && data.t !== "PRESENCE_UPDATE") return;
        finish(normalizePresence(data.d ?? {}));
      } catch { /* ignore frame */ }
    });
    ws.addEventListener("error", () => finish(null));
    ws.addEventListener("close", () => finish(null));
  });
}

async function getDiscord() {
  const [profile, presence] = await Promise.all([
    cached("discord", 30000, () => DISCORD_USER_ID ? fetchJson(`${LANYARD_BASE}/v1/users/${DISCORD_USER_ID}`) : Promise.resolve(null)).catch(() => null),
    cached("discord-presence", 3000, fetchDiscordPresence).catch(() => null),
  ]);
  const d = profile?.data ?? {};
  const u = d.discord_user ?? d.user ?? {};
  const id = u.id ?? d.id ?? DISCORD_USER_ID;
  const avatarHash = u.avatar ?? d.avatar ?? null;
  const avatarUrl = d.avatar_url ?? u.avatar_url ?? (avatarHash ? `https://cdn.discordapp.com/avatars/${id}/${avatarHash}.png` : null);
  const rest = normalizePresence(d);
  const p = presence ?? rest;
  return {
    status: p.status ?? rest.status ?? "offline",
    listening: p.listening ?? rest.listening ?? null,
    link: DISCORD_LINK,
    username: u.username ?? d.username ?? null,
    displayName: u.global_name ?? u.display_name ?? u.username ?? d.global_name ?? d.username ?? null,
    avatarUrl,
    id,
    activities: p.activities ?? rest.activities ?? [],
    spotify: p.spotify ?? rest.spotify ?? null,
    listening_to_spotify: Boolean(p.listening_to_spotify ?? rest.listening_to_spotify),
  };
}

async function githubJson(pathname) {
  const headers = { Accept: "application/vnd.github+json", ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}) };
  return fetchJson(`https://api.github.com${pathname}`, { headers });
}

async function getGithubProfile() {
  if (!GITHUB_USER) return { login: "", name: "", avatarUrl: "", htmlUrl: "" };
  const user = await githubJson(`/users/${encodeURIComponent(GITHUB_USER)}`);
  return {
    login: user.login ?? GITHUB_USER,
    name: user.name || user.login || GITHUB_USER,
    avatarUrl: user.avatar_url ?? `https://github.com/${GITHUB_USER}.png?size=240`,
    htmlUrl: user.html_url ?? `https://github.com/${GITHUB_USER}`,
  };
}

async function getGithubPinned() {
  if (!GITHUB_USER || !GITHUB_TOKEN) return [];
  const query = `query($login:String!){user(login:$login){pinnedItems(first:6,types:REPOSITORY){nodes{...on Repository{name nameWithOwner description url stargazerCount pushedAt isPrivate primaryLanguage{name} owner{login}}}}}}`;
  const json = await fetchJson("https://api.github.com/graphql", { method: "POST", headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ query, variables: { login: GITHUB_USER } }) }).catch(() => null);
  const nodes = json?.data?.user?.pinnedItems?.nodes ?? [];
  return nodes.filter((r) => r && !r.isPrivate).map((r) => ({ name: r.name, fullName: r.nameWithOwner, owner: r.owner?.login ?? GITHUB_USER, description: r.description ?? "", url: r.url, stars: r.stargazerCount ?? 0, language: r.primaryLanguage?.name ?? null, updatedAt: r.pushedAt ?? null }));
}

async function githubRepo(owner, repo) {
  const headers = { ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}) };
  const base = `https://api.github.com/repos/${owner}/${repo}`;
  const [meta, languages, releases, readme, tree] = await Promise.all([
    githubJson(`/repos/${owner}/${repo}`),
    githubJson(`/repos/${owner}/${repo}/languages`).catch(() => ({})),
    githubJson(`/repos/${owner}/${repo}/releases?per_page=5`).catch(() => []),
    fetchText(`${base}/readme`, { headers: { ...headers, Accept: "application/vnd.github.raw" } }).catch(() => ""),
    githubJson(`/repos/${owner}/${repo}/git/trees/${encodeURIComponent("HEAD")}?recursive=1`).catch(() => ({ tree: [] })),
  ]);
  const branch = meta.default_branch ?? "main";
  const treeList = Array.isArray(tree.tree) ? tree.tree.filter((t) => t && (t.type === "tree" || t.type === "blob")).slice(0, 400).map((t) => ({ path: t.path, type: t.type, size: t.size ?? null })) : [];
  return {
    name: meta.name, fullName: meta.full_name, owner: meta.owner?.login ?? owner, description: meta.description ?? "", url: meta.html_url, homepage: meta.homepage || null,
    stars: meta.stargazers_count ?? 0, forks: meta.forks_count ?? 0, watchers: meta.watchers_count ?? 0, language: meta.language ?? null, languages: languages ?? {},
    updatedAt: meta.pushed_at ?? meta.updated_at ?? null, defaultBranch: branch, license: meta.license?.spdx_id ?? null,
    releases: (Array.isArray(releases) ? releases : []).map((r) => ({ tag: r.tag_name, name: r.name ?? r.tag_name, url: r.html_url, publishedAt: r.published_at ?? null, prerelease: Boolean(r.prerelease) })),
    readme: String(readme ?? "").slice(0, 120000), tree: treeList, demo: meta.homepage || null,
  };
}

async function getState() {
  const [spotify, lastfm, discord, lastfmProfile, lastfmTop] = await Promise.all([getSpotifyNowPlaying().catch(() => null), getLastfmNowPlaying().catch(() => null), getDiscord(), cached("lastfm-profile", 30000, getLastfmProfile).catch(() => null), cached("lastfm-top", 300000, getLastfmTop).catch(() => ({ topTracks: [], topArtists: [], topAlbums: [] }))]);
  const ds = discord?.spotify;
  const discordSpotify = ds && discord?.listening_to_spotify ? {
    track: ds.song ?? "", artist: ds.artist ?? "", album: ds.album ?? "", artUrl: ds.artUrl ?? null,
    progressMs: ds.start ? Math.max(0, Date.now() - ds.start) : 0,
    durationMs: ds.start && ds.end ? Math.max(0, ds.end - ds.start) : 0,
    isPlaying: true, source: "Discord Spotify", trackId: ds.trackId ?? null,
    url: ds.trackId ? `https://open.spotify.com/track/${ds.trackId}` : null,
  } : null;
  const spotifyPlaying = spotify?.isPlaying ? spotify : null; const lastfmPlaying = lastfm?.isPlaying ? lastfm : null; const nowPlaying = spotifyPlaying ?? discordSpotify ?? lastfmPlaying ?? null;
  const lyrics = nowPlaying ? await getLyrics(nowPlaying.artist, nowPlaying.track, nowPlaying.album, nowPlaying.durationMs ? nowPlaying.durationMs / 1000 : undefined, nowPlaying.trackId) : null;
  return { generatedAt: new Date().toISOString(), nowPlaying, lyrics, discord, lastfmLink: lastfmProfile?.profileUrl ?? LASTFM_LINK, spotifyLink: nowPlaying?.source === "Spotify" || nowPlaying?.source === "Discord Spotify" ? nowPlaying.url : null, name: NAME, lastfm: { profile: lastfmProfile, ...lastfmTop } };
}

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".json": "application/json", ".ico": "image/x-icon" };

function cacheHeader(maxAge, swr) {
  if (!maxAge) return "no-store";
  return `public, max-age=${maxAge}${swr ? `, stale-while-revalidate=${swr}` : ""}`;
}

function json(req, res, code, body, maxAge = 0, swr = 0) {
  const payload = JSON.stringify(body);
  const tag = `"${createHash("sha256").update(payload).digest("base64url").slice(0, 24)}"`;
  const control = cacheHeader(maxAge, swr);
  if (req?.headers?.["if-none-match"] === tag) {
    res.writeHead(304, { ETag: tag, "Cache-Control": control });
    return res.end();
  }
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,OPTIONS",
    "Access-Control-Allow-Headers": "*",
    "Cache-Control": control,
    ETag: tag,
  });
  res.end(payload);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
    if (req.method === "OPTIONS") { res.writeHead(204, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,OPTIONS", "Access-Control-Allow-Headers": "*" }); res.end(); return; }
    if (url.pathname === "/api/health") return json(req, res, 200, { ok: true, service: "portfolio-lite-api" });
    if (url.pathname === "/api/state") return json(req, res, 200, await cached("state", 3000, getState));
    if (url.pathname === "/api/now-playing") { const s = await getState(); return json(req, res, 200, { nowPlaying: s.nowPlaying, lyrics: s.lyrics }); }
    if (url.pathname === "/api/discord") return json(req, res, 200, await getDiscord(), 5, 15);
    if (url.pathname === "/api/lastfm") { const [profile, top] = await Promise.all([cached("lastfm-profile", 30000, getLastfmProfile).catch(() => null), cached("lastfm-top", 300000, getLastfmTop).catch(() => ({ topTracks: [], topArtists: [], topAlbums: [] }))]); return json(req, res, 200, { profile, ...top }, 300, 900); }
    if (url.pathname === "/api/lyrics") {
      const lyr = await getLyrics(url.searchParams.get("artist") ?? "", url.searchParams.get("track") ?? "", url.searchParams.get("album") ?? undefined, Number(url.searchParams.get("duration") ?? 0) || undefined, url.searchParams.get("trackId") ?? undefined);
      return json(req, res, 200, lyr ?? { synced: false, provider: null, lines: [] }, 86400, 604800);
    }

    // GitHub via backend: cache + token server-side, sem rate limit no browser
    if (url.pathname === "/api/github/profile") {
      const data = await cached(`gh-profile:${GITHUB_USER}`, 300000, getGithubProfile).catch(() => ({ login: GITHUB_USER, name: GITHUB_USER, avatarUrl: `https://github.com/${GITHUB_USER}.png?size=240`, htmlUrl: `https://github.com/${GITHUB_USER}` }));
      return json(req, res, 200, data, 300, 900);
    }
    if (url.pathname === "/api/github/pinned") { return json(req, res, 200, await cached(`gh-pinned:${GITHUB_USER}`, 300000, getGithubPinned).catch(() => []), 300, 900); }
    if (url.pathname === "/api/github/repos") {
      const repos = await cached(`gh-repos:${GITHUB_USER}`, 300000, async () => {
        if (!GITHUB_USER) return [];
        const list = await githubJson(`/users/${GITHUB_USER}/repos?per_page=100&sort=pushed&type=owner`);
        return (Array.isArray(list) ? list : []).filter((r) => !r.fork && !r.archived && !r.private).slice(0, 24).map((r) => ({ name: r.name, fullName: r.full_name, owner: r.owner?.login ?? GITHUB_USER, description: r.description ?? "", url: r.html_url, stars: r.stargazers_count ?? 0, language: r.language ?? null, updatedAt: r.pushed_at ?? r.updated_at ?? null, fork: r.fork }));
      });
      return json(req, res, 200, repos, 300, 900);
    }
    if (url.pathname.startsWith("/api/github/repo/")) {
      const rest = decodeURIComponent(url.pathname.slice("/api/github/repo/".length));
      const [owner, repo] = rest.split("/");
      if (!owner || !repo) return json(req, res, 400, { error: "owner/repo required" });
      const data = await cached(`gh-repo:${owner}/${repo}`, 300000, () => githubRepo(owner, repo));
      return json(req, res, 200, data, 300, 900);
    }

    // estÃ¡tico
    if (existsSync(DIST)) {
      const requested = path.resolve(DIST, `.${url.pathname === "/" ? "/index.html" : url.pathname}`);
      let file = requested.startsWith(DIST + path.sep) && existsSync(requested) ? requested : path.join(DIST, "index.html");
      if (!existsSync(file)) file = path.join(DIST, "index.html");
      const data = await readFile(file);
      const hashed = /\.[A-Za-z0-9_-]{8,}\.(js|css|webp|png|svg|woff2?)$/.test(file);
      res.writeHead(200, {
        "Content-Type": MIME[path.extname(file)] ?? "application/octet-stream",
        "Cache-Control": hashed ? "public, max-age=31536000, immutable" : "no-cache",
      });
      res.end(data); return;
    }
    json(req, res, 404, { error: "not found" });
  } catch (err) { json(req, res, 500, { error: String(err?.message ?? err) }); }
});

server.listen(PORT, () => console.log(`api on http://localhost:${PORT}`));



