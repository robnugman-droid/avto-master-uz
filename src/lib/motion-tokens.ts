export const EASE = {
  enter: [0.22, 1, 0.36, 1],
  emphasis: [0.16, 1, 0.3, 1],
  move: [0.65, 0, 0.35, 1],
  exit: [0.32, 0, 0.67, 0],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export const DUR = {
  micro: 0.1,
  fast: 0.16,
  base: 0.24,
  moderate: 0.34,
  slow: 0.48,
} as const;

export const SPRING_SNAPPY = {
  type: "spring",
  visualDuration: 0.28,
  bounce: 0,
} as const;
