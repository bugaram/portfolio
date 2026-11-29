import { useState, type ReactNode } from "react";
import { CaretDown, CaretRight, Folder, FolderOpen, FileText } from "@phosphor-icons/react";
import { Hint } from "./ui/tooltip";

export interface TreeItem {
  path: string;
  type: string;
  size: number | null;
}

interface TreeNode {
  name: string;
  path: string;
  type: "tree" | "blob";
  size?: number | null;
  children?: TreeNode[];
}

function buildTree(items: TreeItem[]): TreeNode[] {
  const byPath = new Map<string, TreeNode>();
  const roots: TreeNode[] = [];

  const parentOf = (path: string): TreeNode | null => {
    const parts = path.split("/").filter(Boolean);
    let acc = "";
    let cur: TreeNode | null = null;
    for (const part of parts) {
      const candidate = acc ? `${acc}/${part}` : part;
      const next = byPath.get(candidate) ?? null;
      if (!next) break;
      cur = next;
      acc = candidate;
    }
    return cur;
  };

  const sorted = [...items].sort((a, b) => a.path.localeCompare(b.path));
  for (const item of sorted) {
    const parts = item.path.split("/").filter(Boolean);
    const node: TreeNode = {
      name: parts[parts.length - 1] ?? item.path,
      path: item.path,
      type: item.type === "tree" ? "tree" : "blob",
      size: item.type === "tree" ? undefined : item.size,
    };
    const parent = parts.length > 1 ? parentOf(parts.slice(0, -1).join("/")) : null;
    if (parent?.children) parent.children.push(node);
    else roots.push(node);
    byPath.set(node.path, node);
    if (node.type === "tree") node.children = node.children ?? [];
  }

  const sortRec = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => Number(a.type === "tree") - Number(b.type === "tree") || a.name.localeCompare(b.name));
    nodes.forEach((n) => { if (n.children) sortRec(n.children); });
  };
  sortRec(roots);
  return roots;
}

export default function ProjectFiles({ tree }: { tree: TreeItem[] }) {
  const [openPaths, setOpenPaths] = useState<Set<string>>(() => new Set<string>());
  const roots = buildTree(tree);

  function toggle(path: string) {
    setOpenPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function renderNodes(nodes: TreeNode[], depth: number): ReactNode {
    return (
      <ul className="min-w-0 space-y-0.5">
        {nodes.map((node) => {
          const isFolder = node.type === "tree";
          const expanded = openPaths.has(node.path);
          const indent = Math.min(depth, 8) * 10;

          if (isFolder) {
            return (
              <li key={node.path} className="min-w-0">
                <button
                  type="button"
                  onClick={() => toggle(node.path)}
                  aria-expanded={expanded}
                  className="focus-ring flex w-full min-w-0 items-center gap-1 rounded-md py-1 pr-1 text-left text-xs text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                  style={{ paddingLeft: indent }}
                >
                  {expanded ? <CaretDown size={10} className="shrink-0" /> : <CaretRight size={10} className="shrink-0" />}
                  {expanded ? <FolderOpen size={11} className="shrink-0" /> : <Folder size={11} className="shrink-0" />}
                  <span className="min-w-0 flex-1 truncate">{node.name}</span>
                </button>
                {expanded && node.children && node.children.length > 0 ? (
                  <div className="ml-2 min-w-0 border-l border-line pl-1">
                    {renderNodes(node.children, depth + 1)}
                  </div>
                ) : null}
              </li>
            );
          }

          return (
            <li key={node.path} className="min-w-0">
              <Hint tip={node.path} className="w-full" contentClassName="max-w-[280px] break-all">
                <div
                  className="flex w-full min-w-0 items-center gap-1 py-1 text-xs text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                  style={{ paddingLeft: indent + 12 }}
                >
                  <FileText size={11} className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{node.name}</span>
                </div>
              </Hint>
            </li>
          );
        })}
      </ul>
    );
  }

  if (!roots.length) return <p className="text-sm text-muted">—</p>;

  return (
    <div className="max-w-full min-w-0 overflow-hidden [overflow-wrap:anywhere]">
      {renderNodes(roots, 0)}
    </div>
  );
}
