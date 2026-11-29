import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  siDart, siTypescript, siJavascript, siCplusplus, siKotlin, siGo, siLua,
  siPython, siRust, siFlutter, siNextdotjs, siReact, siSvelte, siAngular,
  siNodedotjs, siMongodb, siPostgresql, siDocker, siLinux, siGit, siGithubactions,
  type SimpleIcon,
} from "simple-icons";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

interface StackItem {
  name: string;
  detail: string;
  color: string;
  icon: SimpleIcon;
}

const STACKS: StackItem[] = [
  { name: "Dart", detail: "resong e loopgamer: motor local, sessão de emulação e UI no mesmo código.", color: "#0175c2", icon: siDart },
  { name: "TypeScript", detail: "pix-qr-kit: BR Code, CRC-16, validação de chave e conciliação.", color: "#3178c6", icon: siTypescript },
  { name: "JavaScript", detail: "Runtime web e ferramentas de build; sai do TypeScript para o navegador.", color: "#f7df1e", icon: siJavascript },
  { name: "C++", detail: "loopgamer: JNI e núcleos libretro no Android.", color: "#00599c", icon: siCplusplus },
  { name: "Kotlin", detail: "loopgamer: MethodChannel, save states e integração nativa do Android.", color: "#7f52ff", icon: siKotlin },
  { name: "Go", detail: "Serviços e CLIs; uso direto quando o problema pede concorrência.", color: "#00add8", icon: siGo },
  { name: "Lua", detail: "Script embarcado e configuração leve em ferramentas e Jenkins.", color: "#000080", icon: siLua },
  { name: "Python", detail: "Automação, validação de dados e scripts de apoio ao build.", color: "#3776ab", icon: siPython },
  { name: "Rust", detail: "Segurança de memória e performance em ferramentas de sistema.", color: "#ad552f", icon: siRust },
  { name: "Flutter", detail: "resong e loopgamer: Android, Windows, Linux e iOS com uma base só.", color: "#02569b", icon: siFlutter },
  { name: "Next.js", detail: "Rotas, server components e entrega full stack em projetos web.", color: "#111111", icon: siNextdotjs },
  { name: "React", detail: "Componentes e estado para interfaces web.", color: "#61dafb", icon: siReact },
  { name: "Svelte", detail: "Reatividade compilada; menos runtime para interfaces leves.", color: "#ff3e00", icon: siSvelte },
  { name: "Angular", detail: "Estrutura e escala para interfaces maiores.", color: "#dd0031", icon: siAngular },
  { name: "Node.js", detail: "pix-qr-kit: QR, webhooks, adapters de PSP e persistência.", color: "#5fa04e", icon: siNodedotjs },
  { name: "MongoDB", detail: "Documentos para dados que mudam de forma com frequência.", color: "#47a248", icon: siMongodb },
  { name: "Postgres", detail: "SQL, joins e integridade para dados relacionais.", color: "#4169e1", icon: siPostgresql },
  { name: "Docker", detail: "Build e execução reproduzíveis na máquina e no CI.", color: "#2496ed", icon: siDocker },
  { name: "Linux", detail: "Ambiente de trabalho: shell, permissões, GTK3, libmpv e builds.", color: "#161616", icon: siLinux },
  { name: "Git", detail: "Histórico, branches, tags de release e commits pequenos.", color: "#f03c2e", icon: siGit },
  { name: "GitHub Actions", detail: "Build de .apk, .exe e .deb; publicação automática nas releases.", color: "#2088ff", icon: siGithubactions },
];

function StackIcon({ item, size = 20 }: { item: StackItem; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill={item.color}>
      <path d={item.icon.path} />
    </svg>
  );
}

function SkillTip({ item }: { item: StackItem }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      const node = e.target as Node;
      if (triggerRef.current?.contains(node) || contentRef.current?.contains(node)) return;
      setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <Tooltip open={open} onOpenChange={() => {}}>
      <span ref={triggerRef} className="inline-flex">
        <TooltipTrigger asChild>
          <motion.button
            type="button"
            aria-label={item.name}
            aria-expanded={open}
            className="stack-chip"
            onClick={() => setOpen((v) => !v)}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(true); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(false); }}
            whileHover={{ y: -3, scale: 1.12, rotate: -4 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
          >
            <StackIcon item={item} />
          </motion.button>
        </TooltipTrigger>
      </span>
      <TooltipContent ref={contentRef} side="top" className="max-w-[220px] whitespace-normal text-left">
        <span className="block font-display">{item.name}</span>
        <span className="mt-0.5 block !font-normal text-muted">{item.detail}</span>
      </TooltipContent>
    </Tooltip>
  );
}

export default function LanguageCinema() {
  return (
    <TooltipProvider delayDuration={120} skipDelayDuration={200}>
      <ul className="stack-row" aria-label="Ferramentas do dia a dia">
        {STACKS.map((item) => (
          <li key={item.name}><SkillTip item={item} /></li>
        ))}
      </ul>
    </TooltipProvider>
  );
}
