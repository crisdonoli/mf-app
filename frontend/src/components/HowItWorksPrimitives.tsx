/** Reusable primitives for the How It Works scrollytelling page:
 * - LatexMath: KaTeX renderer (inline & display) with script-load listener and graceful fallback.
 * - ConceptHover: Viewport-clamped hover popover displaying path-free implementation excerpts.
 * - VisualPlaceholder: Clean swap-ready visual placeholder when a static asset is not yet added.
 */

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Braces, ImagePlus } from "lucide-react";

interface KatexGlobal {
  renderToString: (
    tex: string,
    options?: {
      displayMode?: boolean;
      throwOnError?: boolean;
      strict?: boolean | string;
      output?: "html" | "mathml" | "htmlAndMathml";
    }
  ) => string;
}

declare global {
  interface Window {
    katex?: KatexGlobal;
  }
}

interface LatexMathProps {
  math: string;
  display?: boolean;
  className?: string;
}

export const LatexMath: React.FC<LatexMathProps> = ({
  math,
  display = false,
  className = "",
}) => {
  const [katexReady, setKatexReady] = useState<boolean>(
    () => typeof window !== "undefined" && Boolean(window.katex)
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.katex) {
      setKatexReady(true);
      return;
    }

    const checkKatex = () => {
      if (window.katex) {
        setKatexReady(true);
      }
    };

    const scripts = Array.from(document.querySelectorAll("script"));
    const katexScript = scripts.find((s) => s.src.includes("katex"));
    if (katexScript) {
      katexScript.addEventListener("load", checkKatex);
    }
    const poll = window.setInterval(() => {
      if (window.katex) {
        setKatexReady(true);
        window.clearInterval(poll);
      }
    }, 150);

    return () => {
      if (katexScript) {
        katexScript.removeEventListener("load", checkKatex);
      }
      window.clearInterval(poll);
    };
  }, []);

  if (katexReady && typeof window !== "undefined" && window.katex) {
    const html = window.katex.renderToString(math, {
      displayMode: display,
      throwOnError: false,
      strict: "ignore",
    });

    if (display) {
      return (
        <div
          className={`my-3.5 px-4 py-3 rounded-sm border border-border bg-canvas/90 overflow-x-auto text-ink text-sm ${className}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    return (
      <span
        className={`inline-block align-baseline text-ink ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  // Clean fallback before KaTeX finishes loading or when offline
  if (display) {
    return (
      <div
        className={`my-3.5 px-4 py-3 rounded-sm border border-border bg-canvas/90 overflow-x-auto font-mono text-xs text-ink ${className}`}
      >
        {math}
      </div>
    );
  }

  return <code className={`font-mono text-xs text-ink ${className}`}>{math}</code>;
};

interface ConceptHoverProps {
  children: React.ReactNode;
  conceptTitle: string;
  snippet: string;
}

interface PopoverCoords {
  top: number;
  left: number;
  placement: "top" | "bottom";
}

export const ConceptHover: React.FC<ConceptHoverProps> = ({
  children,
  conceptTitle,
  snippet,
}) => {
  const tooltipId = useId();
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [coords, setCoords] = useState<PopoverCoords>({
    top: 0,
    left: 0,
    placement: "bottom",
  });

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const popoverWidth = Math.min(540, window.innerWidth - 24);
    const estimatedHeight = 260;

    const centeredLeft = rect.left + rect.width / 2 - popoverWidth / 2;
    const clampedLeft = Math.max(
      12,
      Math.min(centeredLeft, window.innerWidth - popoverWidth - 12)
    );

    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    setCoords({
      top: placeAbove ? rect.top - 10 : rect.bottom + 10,
      left: clampedLeft,
      placement: placeAbove ? "top" : "bottom",
    });
  }, []);

  const handleOpen = useCallback(() => {
    clearCloseTimer();
    updatePosition();
    setOpen(true);
  }, [clearCloseTimer, updatePosition]);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 150);
  }, [clearCloseTimer]);

  useEffect(() => {
    if (!open) return;
    const handleScrollOrResize = () => updatePosition();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  return (
    <>
      <span
        ref={triggerRef}
        tabIndex={0}
        role="button"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onMouseEnter={handleOpen}
        onMouseLeave={scheduleClose}
        onFocus={handleOpen}
        onBlur={scheduleClose}
        onClick={(e) => {
          e.stopPropagation();
          if (open) setOpen(false);
          else handleOpen();
        }}
        className="inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded-sm border border-accent/40 bg-accent-soft/70 text-ink font-medium text-[0.92em] leading-snug cursor-help border-b-2 border-b-accent hover:bg-accent-soft hover:border-accent transition-colors focus:outline-none focus:ring-2 focus:ring-accent/40"
      >
        <span>{children}</span>
        <Braces className="w-3 h-3 text-accent shrink-0" aria-hidden="true" />
      </span>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            id={tooltipId}
            role="tooltip"
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleClose}
            style={{
              position: "fixed",
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              transform: coords.placement === "top" ? "translateY(-100%)" : "none",
              width: "min(540px, calc(100vw - 24px))",
            }}
            className="z-50 rounded-sm border border-slate-700 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden"
          >
            <div className="px-3.5 py-2 border-b border-slate-800 bg-slate-900/95 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#7AA2DA] font-semibold truncate">
                <Braces className="w-3 h-3 shrink-0" />
                {conceptTitle}
              </span>
              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                PIPELINE EXCERPT
              </span>
            </div>
            <pre className="p-3.5 max-h-72 overflow-auto text-[11.5px] leading-relaxed font-mono text-slate-100 selection:bg-[#3E6DB3]/40">
              <code>{snippet}</code>
            </pre>
          </div>,
          document.body
        )}
    </>
  );
};

interface VisualPlaceholderProps {
  slotKey: string;
  title: string;
  subtitle: string;
  compact?: boolean;
  children?: React.ReactNode;
}

export const VisualPlaceholder: React.FC<VisualPlaceholderProps> = ({
  slotKey,
  title,
  subtitle,
  compact = false,
  children,
}) => {
  return (
    <div className="rounded-sm border border-dashed border-accent/45 bg-canvas/80 p-4 sm:p-5 space-y-4">
      {children}

      <div
        className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-sm border border-border bg-surface/90 ${
          compact ? "px-3 py-2.5" : "px-4 py-3"
        }`}
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="mt-0.5 h-7 w-7 rounded-sm bg-accent-soft border border-accent/30 flex items-center justify-center shrink-0">
            <ImagePlus className="w-3.5 h-3.5 text-accent" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-ink truncate">{title}</div>
            <p className="text-[11px] text-muted leading-snug mt-0.5">{subtitle}</p>
          </div>
        </div>
        <span className="mono-tag text-[10px] shrink-0">
          ASSET SLOT · {slotKey}
        </span>
      </div>
    </div>
  );
};
