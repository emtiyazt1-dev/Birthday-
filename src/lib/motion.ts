/**
 * Shared cinema-grade easing curves and spring physics
 * so every transition feels cohesive, weighted, and silky at 60fps.
 */
export const CINEMA_EASE = [0.22, 1, 0.36, 1] as const;
export const CURTAIN_EASE = [0.7, 0, 0.22, 1] as const;

export const SILK_SPRING = {
  type: 'spring' as const,
  stiffness: 180,
  damping: 26,
  mass: 0.85,
};

export const SOFT_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 28,
};

export const REVEAL_VIEWPORT = {
  once: true,
  amount: 0.16,
} as const;
