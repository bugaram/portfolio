import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type ElementRef, type ReactNode } from "react";
import { forwardRef } from "react";

const TooltipProvider = TooltipPrimitive.Provider;
const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipContent = forwardRef<
  ElementRef<typeof TooltipPrimitive.Content>,
  ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className = "", sideOffset = 6, children, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={`tooltip-content z-[80] rounded-md border border-line bg-card px-2.5 py-1.5 text-[11px] font-bold text-ink shadow-[0_14px_34px_-20px_color-mix(in_srgb,var(--color-ink)_55%,transparent)] ${className}`}
      {...props}
    >
      {children}
      <TooltipPrimitive.Arrow className="fill-card" width={9} height={5} />
    </TooltipPrimitive.Content>
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = "TooltipContent";

export function Hint({
  tip,
  children,
  className = "",
  contentClassName = "",
  side = "top",
}: {
  tip: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  side?: "top" | "right" | "bottom" | "left";
}) {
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
    <TooltipProvider delayDuration={120} skipDelayDuration={200}>
      <Tooltip open={open} onOpenChange={() => {}}>
        <span
          ref={triggerRef}
          className={`inline-flex max-w-full min-w-0 overflow-hidden ${className}`}
          onClick={() => setOpen((v) => !v)}
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(true); }}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(false); }}
        >
          <TooltipTrigger asChild>{children}</TooltipTrigger>
        </span>
        <TooltipContent ref={contentRef} side={side} className={contentClassName}>{tip}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
