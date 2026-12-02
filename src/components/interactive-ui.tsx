"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { EASE } from "@/lib/motion-tokens";
import { formatUZS } from "@/lib/formatters";

/**
 * Top viewport scroll progress indicator (1.5px signal bar).
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed top-0 right-0 left-0 z-50 h-[2px] bg-[#e84a27]"
    />
  );
}

type Edge = "top" | "right" | "bottom" | "left";
const OFF: Record<Edge, string> = {
  top: "0 -102%",
  right: "102% 0",
  bottom: "0 102%",
  left: "-102% 0",
};

function nearestEdge(e: PointerEvent<HTMLElement>): Edge {
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  return Math.abs(x) > Math.abs(y)
    ? x > 0
      ? "right"
      : "left"
    : y > 0
      ? "bottom"
      : "top";
}

/**
 * Primary CTA button with directional WAAPI fill sweep (GOATED-UI-SKILL recipe 4d).
 */
export function SweepActionButton({
  children,
  onClick,
  className = "",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
}) {
  const fillRef = useRef<HTMLSpanElement>(null);

  const runSweep = (to: string, from?: string) => {
    const el = fillRef.current;
    if (!el) return;
    const current = from ?? getComputedStyle(el).translate;
    el.getAnimations().forEach((a) => a.cancel());
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    el.animate(
      [{ translate: current === "none" ? "0 0" : current }, { translate: to }],
      {
        duration: reduced ? 0 : 380,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      }
    );
  };

  return (
    <button
      type={type}
      onClick={onClick}
      onPointerEnter={(e) =>
        e.pointerType === "mouse" && runSweep("0 0", OFF[nearestEdge(e)])
      }
      onPointerLeave={(e) =>
        e.pointerType === "mouse" && runSweep(OFF[nearestEdge(e)])
      }
      onFocus={() => runSweep("0 0", OFF.bottom)}
      onBlur={() => runSweep(OFF.bottom)}
      className={`btn-press group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-[#e84a27] px-6 text-[14px] font-medium text-white isolation-auto ${className}`}
    >
      <span
        ref={fillRef}
        aria-hidden="true"
        style={{ translate: "-102% 0" }}
        className="pointer-events-none absolute inset-0 z-0 bg-[#121417]"
      />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </button>
  );
}

/**
 * Smoothly animated UZS number counter for live estimate totals.
 */
export function AnimatedUzsCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const start = currentRef.current;
    const diff = value - start;
    if (diff === 0) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      currentRef.current = value;
      const t = window.setTimeout(() => setDisplay(value), 0);
      return () => window.clearTimeout(t);
    }

    const duration = 320;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(start + diff * eased);
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return <span className="tabular-nums">{formatUZS(display)}</span>;
}

const PLATFORMS = [
  "CHEVROLET COBALT / TRACKER / MALIBU",
  "BYD SONG PLUS / CHAZOR / HAN",
  "KIA K5 / SPORTAGE / SORENTO",
  "HYUNDAI TUCSON / ELANTRA / SONATA",
  "TOYOTA CAMRY HYBRID / RAV4",
  "LI AUTO L7 / L9",
  "CHERY TIGGO 7 PRO / 8 PRO",
];

/**
 * Technical vehicle platform ticker (pauses on hover/focus per WCAG 2.2.2).
 */
export function VehiclePlatformsMarquee() {
  return (
    <div
      aria-label="Поддерживаемые марки автомобилей"
      className="marquee-wrap overflow-hidden border-b border-[rgba(18,20,23,0.11)] bg-[#f8f8f6] py-3"
    >
      <div className="marquee-track">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
            {PLATFORMS.map((brand) => (
              <span
                key={`${dup}-${brand}`}
                className="flex items-center gap-3 font-mono text-[11px] font-medium tracking-wide text-[#434954]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#e84a27]" />
                {brand}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function InteractiveCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2, ease: EASE.enter }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
