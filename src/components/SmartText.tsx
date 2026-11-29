import type { ReactNode } from "react";
import type { Lang } from "../i18n";
import { ageOn, profile } from "../data/profile";
import { Hint } from "./ui/tooltip";

const TOKEN_RE = /https?:\/\/[^\s<>"')]+|\b14 de setembro\b|\bSeptember 14\b|\b4 anos\b|\b4 years\b|\b(?:19|20)\d{2}\b/gi;

export function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

function yearsAgo(year: number): number {
  return Math.max(0, new Date().getFullYear() - year);
}

function ageLabel(year: number, lang: Lang): string {
  const count = yearsAgo(year);
  if (lang === "en") return `${count} ${count === 1 ? "year" : "years"} ago`;
  return `há ${count} ${count === 1 ? "ano" : "anos"}`;
}

function birthdayLabel(lang: Lang): string {
  const now = new Date();
  const thisYear = new Date(now.getFullYear(), 8, 14);
  const next = thisYear.getTime() >= now.getTime() ? thisYear : new Date(now.getFullYear() + 1, 8, 14);
  const days = Math.max(0, Math.ceil((next.getTime() - now.getTime()) / 86_400_000));
  const age = ageOn(profile.birthDate);
  const nextAge = age + 1;
  if (lang === "en") {
    return days === 0 ? `turning ${nextAge} today` : `${nextAge} in ${days} days`;
  }
  return days === 0 ? `hoje faço ${nextAge} anos` : `faço ${nextAge} em ${days} dias`;
}

function codingLabel(lang: Lang): string {
  const since = new Date().getFullYear() - 4;
  return lang === "en" ? `since ${since}` : `desde ${since}`;
}

function hint(tip: string, key: string, children: ReactNode): ReactNode {
  return (
    <Hint key={key} tip={tip}>
      <span tabIndex={0} aria-label={tip} className="year-hint">{children}</span>
    </Hint>
  );
}

export default function SmartText({ text, lang }: { text: string; lang: Lang }) {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;

  TOKEN_RE.lastIndex = 0;
  while ((match = TOKEN_RE.exec(text)) !== null) {
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index));

    const raw = match[0];
    const key = `${match.index}-${raw}`;

    if (/^https?:\/\//i.test(raw)) {
      let url = raw;
      let tail = "";
      while (/[.,;:!?]$/.test(url)) {
        tail = url.slice(-1) + tail;
        url = url.slice(0, -1);
      }
      nodes.push(
        <a key={key} className="inline-url" href={url} target="_blank" rel="noreferrer">
          {prettyUrl(url)}
        </a>,
      );
      if (tail) nodes.push(tail);
    } else if (/14 de setembro|september 14/i.test(raw)) {
      nodes.push(hint(birthdayLabel(lang), key, raw));
    } else if (/4 anos|4 years/i.test(raw)) {
      nodes.push(hint(codingLabel(lang), key, raw));
    } else {
      const year = Number(raw);
      const label = ageLabel(year, lang);
      nodes.push(
        <Hint key={key} tip={`${year} · ${label}`}>
          <span tabIndex={0} aria-label={`${year} · ${label}`} className="year-hint">{year}</span>
        </Hint>,
      );
    }
    cursor = match.index + raw.length;
  }

  if (cursor < text.length) nodes.push(text.slice(cursor));
  return <>{nodes}</>;
}
