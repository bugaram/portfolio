import http from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
 cached,
 getDiscord,
 getGithubPinned,
 getGithubProfile,
 getGithubRepo,
 getGithubRepos,
 getLastfmData,
 getLyricsData,
 getState,
 GITHUB_USER,
 handle,
 sendJson,
} from "./lib/api-core.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, "dist");
const PORT = Number(process.env.PORT ?? 8787);
const MIME = {
 ".html": "text/html; charset=utf-8",
 ".js": "text/javascript",
 ".css": "text/css",
 ".svg": "image/svg+xml",
 ".webp": "image/webp",
 ".png": "image/png",
 ".json": "application/json",
 ".ico": "image/x-icon",
};

async function route(pathname, query) {
 if (pathname === "/api/health") return { code: 200, body: { ok: true, service: "portfolio-lite-api" } };
 if (pathname === "/api/state") return { code: 200, body: await cached("state", 3000, getState) };
 if (pathname === "/api/now-playing") {
 const s = await getState();
 return { code: 200, body: { nowPlaying: s.nowPlaying, lyrics: s.lyrics } };
 }
 if (pathname === "/api/discord") return { code: 200, body: await getDiscord() };
 if (pathname === "/api/lastfm") return { code: 200, body: await getLastfmData() };
 if (pathname === "/api/lyrics") {
 const body = await getLyricsData(query);
 return { code: 200, body: body ?? { synced: false, provider: null, lines: [] } };
 }

 if (pathname === "/api/github/profile") {
 const fallback = {
 login: GITHUB_USER,
 name: GITHUB_USER,
 avatarUrl: `https://github.com/${GITHUB_USER}.png?size=240`,
 htmlUrl: `https://github.com/${GITHUB_USER}`,
 };
 const body = await cached(`gh-profile:${GITHUB_USER}`, 300000, getGithubProfile).catch(() => fallback);
 return { code: 200, body };
 }
 if (pathname === "/api/github/pinned") {
 const body = await cached(`gh-pinned:${GITHUB_USER}`, 300000, getGithubPinned).catch(() => []);
 return { code: 200, body };
 }
 if (pathname === "/api/github/repos") {
 const body = await cached(`gh-repos:${GITHUB_USER}`, 300000, getGithubRepos).catch(() => []);
 return { code: 200, body };
 }
 const repo = pathname.match(/^\/api\/github\/repo\/([^/]+)\/([^/]+)$/);
 if (repo) {
 const owner = decodeURIComponent(repo[1]);
 const name = decodeURIComponent(repo[2]);
 if (!owner || !name) return { code: 400, body: { error: "owner/repo required" } };
 const body = await cached(`gh-repo:${owner}/${name}`, 300000, () => getGithubRepo(owner, name));
 return { code: 200, body };
 }
 return { code: 404, body: { error: "not found" } };
}

async function serveStatic(pathname, res) {
 if (!existsSync(DIST)) return sendJson(res, 404, { error: "not found" });
 let file = path.resolve(DIST, `.${pathname === "/" ? "/index.html" : pathname}`);
 if (!file.startsWith(DIST + path.sep) || !existsSync(file) || !statSync(file).isFile()) {
 file = path.join(DIST, "index.html");
 }
 const data = await readFile(file);
 res.writeHead(200, { "Content-Type": MIME[path.extname(file)] ?? "application/octet-stream" });
 res.end(data);
}

const server = http.createServer((req, res) => {
 const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
 const pathname = url.pathname.replace(/\/+$/, "") || "/";
 if (pathname.startsWith("/api/")) {
 const query = Object.fromEntries(url.searchParams);
 return handle(req, res, async () => {
 const { code, body } = await route(pathname, query);
 sendJson(res, code, body);
 });
 }
 serveStatic(pathname, res).catch((err) => sendJson(res, 500, { error: String(err?.message ?? err) }));
});

server.listen(PORT, () => console.log(`portfolio api on http://localhost:${PORT}`));
