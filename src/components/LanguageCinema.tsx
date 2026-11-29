import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  siDart, siTypescript, siJavascript, siCplusplus, siKotlin, siGo, siLua,
  siPython, siRust, siFlutter, siNextdotjs, siReact, siSvelte, siAngular,
  siNodedotjs, siMongodb, siPostgresql, siDocker, siLinux, siGit, siGithubactions,
  type SimpleIcon,
} from "simple-icons";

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

const ROTATE_MS = 2600;
const FOCUS_HOLD_MS = 6000;

function curveY(t: number): number {
  return 26 + Math.sin(Math.PI * t) * 150;
}

function tipAlign(index: number, total: number): string {
  if (index < 3) return " tip-left";
  if (index > total - 4) return " tip-right";
  return "";
}

function StackIcon({ item, size = 26 }: { item: StackItem; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill={item.color}>
      <path d={item.icon.path} />
    </svg>
  );
}

function ArcNode({
  item,
  index,
  total,
  selected,
  onSelect,
}: {
  item: StackItem;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = total > 1 ? index / (total - 1) : 0.5;
  const x = total <= 7 ? 9 + t * 82 : 4 + t * 92;
  const y = (curveY(t) / 210) * 100;

  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      aria-label={item.name}
      onClick={onSelect}
      style={{ left: `${x}%`, top: `${y}%` }}
      className={`stack-node${selected ? " is-selected" : ""}${tipAlign(index, total)}`}
    >
      <StackIcon item={item} />
      <span className="stack-node-tip" role="tooltip">{item.detail}</span>
    </button>
  );
}

export default function LanguageCinema() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [focusKey, setFocusKey] = useState(0);
  const [compact, setCompact] = useState(false);
  const selected = STACKS[selectedIndex] ?? STACKS[0];

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const delay = focusKey === 0 ? ROTATE_MS : FOCUS_HOLD_MS;
    const id = window.setTimeout(() => {
      setSelectedIndex((current) => (current + 1) % STACKS.length);
    }, delay);
    return () => window.clearTimeout(id);
  }, [selectedIndex, focusKey]);

  function focus(index: number) {
    setSelectedIndex(index);
    setFocusKey((key) => key + 1);
  }

  const windowSize = 7;
  const half = Math.floor(windowSize / 2);
  const visible = compact
    ? Array.from({ length: windowSize }, (_, slot) => {
        const index = (selectedIndex + slot - half + STACKS.length) % STACKS.length;
        return { item: STACKS[index], index: slot, total: windowSize, selected: slot === half, onSelect: () => focus(index) };
      })
    : STACKS.map((item, index) => ({ item, index, total: STACKS.length, selected: index === selectedIndex, onSelect: () => focus(index) }));

  return (
    <div className="stack-cinema">
      <div className="stack-featured">
        <motion.div
          key={selected.name}
          className="stack-featured-set"
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="stack-featured-icon"><StackIcon item={selected} size={44} /></span>
          <h3 className="stack-featured-name font-display">{selected.name}</h3>
          <p className="stack-featured-detail">{selected.detail}</p>
        </motion.div>
      </div>

      <div className="stack-arc-scroll">
        <div className="stack-arc" role="listbox" aria-label="Ferramentas do dia a dia">
          <svg className="stack-arc-line" viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 20 26 Q 500 326 980 26" />
          </svg>
          {visible.map((node) => (
            <ArcNode key={node.item.name} {...node} />
          ))}
        </div>
      </div>
    </div>
  );
}
