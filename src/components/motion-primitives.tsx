"use client";

import type { ReactNode } from "react";
import { motion, MotionConfig } from "motion/react";

export const WORKSHOP_EASE = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.36, ease: WORKSHOP_EASE }}
    >
      {children}
    </MotionConfig>
  );
}

export function RevealBlock({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-48px" }}
      transition={{ duration: 0.42, delay, ease: WORKSHOP_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
