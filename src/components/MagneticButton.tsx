import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "../motionPrefs";

export default function MagneticButton({
  children,
  href,
  className,
  variant = "solid",
}: {
  children: ReactNode;
  href: string;
  className?: string;
  variant?: "solid" | "ghost";
}) {
  const reduce = useReducedMotion();
  const base = "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-200";
  const skin =
    variant === "solid"
      ? "bg-accent text-accent-ink hover:bg-accent-strong"
      : "border border-line bg-surface/60 text-ink hover:border-accent hover:text-accent";

  return (
    <motion.a
      href={href}
      className={`${base} ${skin} ${className ?? ""}`}
      whileTap={reduce ? undefined : { scale: 0.97 }}
    >
      {children}
    </motion.a>
  );
}
