import { useEffect, useState } from "react";
import { GITHUB_URL, profile } from "../data/profile";

export interface GithubProfile {
  login: string;
  name: string;
  avatarUrl: string;
  htmlUrl: string;
}

const FALLBACK: GithubProfile = {
  login: profile.github,
  name: profile.name,
  avatarUrl: profile.avatar,
  htmlUrl: GITHUB_URL,
};

export default function useGithubProfile(apiBase: string): GithubProfile {
  const [data, setData] = useState<GithubProfile>(FALLBACK);

  useEffect(() => {
    let stop = false;
    const ctrl = new AbortController();
    fetch(`${apiBase}/api/github/profile`, { signal: ctrl.signal })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((raw: unknown) => {
        if (stop || !raw || typeof raw !== "object") return;
        const p = raw as Partial<GithubProfile>;
        setData({
          login: p.login || FALLBACK.login,
          name: p.name || FALLBACK.name,
          avatarUrl: p.avatarUrl || FALLBACK.avatarUrl,
          htmlUrl: p.htmlUrl || FALLBACK.htmlUrl,
        });
      })
      .catch(() => { });
    return () => { stop = true; ctrl.abort(); };
  }, [apiBase]);

  return data;
}
