import { motion } from "motion/react";
import { siGithub, siInstagram, siLastdotfm, type SimpleIcon } from "simple-icons";
import type { SocialLink } from "../data/profile";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

function iconFor(name: string): SimpleIcon {
  const n = name.toLowerCase();
  if (n.includes("github")) return siGithub;
  if (n.includes("instagram")) return siInstagram;
  return siLastdotfm;
}

export default function SocialIcons({ socials }: { socials: SocialLink[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-4">
      {socials.map((sc) => {
        const icon = iconFor(sc.name);
        return (
          <motion.li key={sc.name} whileHover={{ y: -4, scale: 1.08 }} whileTap={{ scale: 0.94 }}>
            <TooltipProvider delayDuration={120} skipDelayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <a href={sc.href} target="_blank" rel="noreferrer" aria-label={sc.name} className="hint-chip card grid h-14 w-14 place-items-center rounded-2xl text-ink hover:border-accent-strong">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
                      <path d={icon.path} />
                    </svg>
                  </a>
                </TooltipTrigger>
                <TooltipContent side="top">{sc.name}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </motion.li>
        );
      })}
    </ul>
  );
}
