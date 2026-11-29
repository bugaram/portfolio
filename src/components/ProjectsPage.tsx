import { useEffect, useState, type MouseEvent } from "react";
import { motion } from "motion/react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import { Star, GitBranch, Download, ArrowRight, Package } from "@phosphor-icons/react";
import ProjectFiles from "./ProjectFiles";

export interface ProjectCard { name: string; description: string; url: string; stars: number; language: string | null; fullName?: string; owner?: string; updatedAt?: string | null }
interface Release { tag: string; name: string; url: string; publishedAt: string | null; prerelease: boolean }
interface TreeItem { path: string; type: string; size: number | null }
interface Detail {
  name: string; fullName: string; owner: string; description: string; url: string; homepage: string | null;
  stars: number; forks: number; language: string | null; languages: Record<string, number>; updatedAt: string | null;
  defaultBranch: string; license: string | null; releases: Release[]; readme: string; tree: TreeItem[]; demo: string | null;
}

function cardFromRepo(r: { name: string; description: string; url: string; stars: number; language: string | null; fullName?: string; owner?: string; updatedAt?: string | null }): ProjectCard {
  return { name: r.name, description: r.description ?? "", url: r.url, stars: r.stars ?? 0, language: r.language ?? null, fullName: r.fullName, owner: r.owner, updatedAt: r.updatedAt };
}

function projectFromPath(path: string): { owner: string; repo: string } | null {
  const match = path.match(/^\/projetos\/([^/]+)\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return { owner: decodeURIComponent(match[1]), repo: decodeURIComponent(match[2]) };
  } catch { return null; }
}

function followLink(e: MouseEvent<HTMLAnchorElement>, onNavigate: (to: string) => void) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  onNavigate(e.currentTarget.getAttribute("href") ?? "/");
}

export default function ProjectsPage({ apiBase, path, onNavigate }: { apiBase: string; path?: string; onNavigate?: (to: string) => void }) {
  const current = path ?? (typeof window !== "undefined" ? window.location.pathname : "/projetos");
  const project = projectFromPath(current);
  const navigate = onNavigate ?? ((to: string) => { window.history.pushState({}, "", to); window.dispatchEvent(new PopStateEvent("popstate")); });
  return project
    ? <Detail apiBase={apiBase} owner={project.owner} repo={project.repo} onNavigate={navigate} />
    : <List apiBase={apiBase} onNavigate={navigate} />;
}

export function List({ apiBase, compact = false, onNavigate }: { apiBase: string; compact?: boolean; onNavigate?: (to: string) => void }) {
  const [projects, setProjects] = useState<ProjectCard[]>([]);
  const [state, setState] = useState<"loading" | "error" | "none" | "ok">("loading");

  useEffect(() => {
    const c = new AbortController();
    fetch(`${apiBase}/api/github/repos`, { signal: c.signal })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((d: unknown) => {
        const list = Array.isArray(d) ? d.map(cardFromRepo) : [];
        setProjects(list);
        setState(list.length ? "ok" : "none");
      })
      .catch(() => setState("error"));
    return () => c.abort();
  }, [apiBase]);

  return (
    <main className={compact ? "min-w-0" : "mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12"}>
      {!compact ? <a href="/" onClick={(e) => followLink(e, onNavigate ?? (() => {}))} className="text-sm text-muted">← home</a> : null}
      {!compact ? <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Projetos</h1> : null}
      {!compact ? <p className="mt-3 text-sm text-muted">{state === "error" ? "sem acesso ao GitHub agora" : state === "ok" ? `${projects.length} repositório(s)` : ""}</p> : null}
      {state === "loading" ? <p className="mt-8 text-muted">carregando…</p> : null}
      {state === "error" ? <a className="mt-8 inline-block text-accent-strong" href="https://github.com/">fallback GitHub</a> : null}
      {state === "none" ? (
        <a href="https://github.com/" className="card mt-10 block p-8 text-center transition-colors hover:border-accent"><p className="font-display text-lg">Ver no GitHub</p></a>
      ) : null}
      {projects.length > 0 ? (
        <ul className={`${compact ? "mt-0" : "mt-8"} grid gap-4 md:grid-cols-2`}>
          {(compact ? projects.slice(0, 6) : projects).map((p, i) => {
            const full = p.fullName ?? p.url.replace(/^https?:\/\/github.com\//, "");
            return (
              <motion.li
                key={p.url}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.04 }}
              >
                <a href={`/projetos/${full}`} onClick={(e) => followLink(e, onNavigate ?? (() => {}))} className={`card group block h-full ${compact ? "p-4" : "p-6"} text-left transition-colors hover:border-accent focus-ring`}>
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-medium group-hover:text-accent">{p.name}</h2>
                    {p.stars > 0 && <span className="text-xs text-muted">★ {p.stars}</span>}
                  </div>
                  {p.description && <p className="mt-2 text-sm text-muted">{p.description}</p>}
                  <div className="mt-4 flex items-center gap-2 text-xs text-subtle">
                    {p.language && <span className="chip">{p.language}</span>}
                    <span className="ml-auto inline-flex items-center gap-1">abrir <ArrowRight size={12} /></span>
                  </div>
                </a>
              </motion.li>
            );
          })}
        </ul>
      ) : null}
    </main>
  );
}

function Detail({ apiBase, owner, repo, onNavigate }: { apiBase: string; owner: string; repo: string; onNavigate?: (to: string) => void }) {
  const [d, setD] = useState<Detail | null>(null);
  const [state, setState] = useState("loading");
  useEffect(() => {
    const c = new AbortController();
    fetch(`${apiBase}/api/github/repo/${owner}/${repo}`, { signal: c.signal })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(setD)
      .then(() => setState("ok"))
      .catch(() => setState("error"));
    return () => c.abort();
  }, [apiBase, owner, repo]);
  const sourceZip = d ? `https://github.com/${d.fullName}/archive/refs/heads/${d.defaultBranch}.zip` : `https://github.com/${owner}/${repo}`;
  const transform = (url: string, key: string) => {
    const clean = defaultUrlTransform(url);
    if (!d || clean.startsWith("http") || clean.startsWith("data:")) return clean;
    if (key === "src" || key === "href") {
      const base = `https://raw.githubusercontent.com/${d.fullName}/${d.defaultBranch}/`;
      if (key === "href") return `https://github.com/${d.fullName}/blob/${d.defaultBranch}/${clean.replace(/^\.?\//, "")}`;
      return base + clean.replace(/^\.?\//, "");
    }
    return clean;
  };
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-12">
      <a href="/projetos" onClick={(e) => followLink(e, onNavigate ?? (() => {}))} className="text-sm text-muted">← projetos</a>
      {state === "loading" ? <p className="mt-8 text-muted">carregando…</p> : null}
      {state === "error" ? <a className="mt-8 inline-block text-accent-strong" href={`https://github.com/${owner}/${repo}`}>fallback GitHub</a> : null}
      {d ? (
        <>
          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{d.fullName}</h1>
          <p className="mt-3 max-w-2xl text-muted">{d.description}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            <span className="chip"><Star size={12} /> {d.stars}</span>
            {d.language && <span className="chip">{d.language}</span>}
            {Object.keys(d.languages).slice(0, 4).map((l) => <span key={l} className="chip">{l}</span>)}
            <span className="chip"><GitBranch size={12} /> {d.defaultBranch}</span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <a className="chip" href={d.url} target="_blank" rel="noreferrer"><GitBranch size={13} /> Abrir projeto</a>
            <a className="chip" href={sourceZip}><Download size={13} /> Baixar source</a>
            {(d.demo ?? d.homepage) && <a className="chip" href={d.demo ?? d.homepage ?? ""} target="_blank" rel="noreferrer"><ArrowRight size={13} /> Demo</a>}
            {d.releases[0] && <a className="chip" href={d.releases[0].url} target="_blank" rel="noreferrer"><Package size={13} /> Release {d.releases[0].tag}</a>}
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_300px]">
            <article className="card md project-readme min-w-0 overflow-hidden p-4 sm:p-6"><ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, rehypeSanitize]} urlTransform={transform}>{d.readme.slice(0, 20000) || d.description}</ReactMarkdown></article>
            <aside className="project-aside min-w-0 space-y-4 overflow-hidden">
              <div>
                <h2 className="mb-2 text-sm font-medium">Releases</h2>
                <ul className="space-y-1 text-sm text-muted">{d.releases.map((r) => <li key={r.tag}><a href={r.url} target="_blank" rel="noreferrer"><Package size={12} className="mr-1 inline" />{r.tag}</a></li>)}</ul>
              </div>
              <div>
                <h2 className="mb-2 text-sm font-medium">Files</h2>
                <ProjectFiles tree={d.tree} />
              </div>
            </aside>
          </div>
        </>
      ) : null}
    </main>
  );
}
