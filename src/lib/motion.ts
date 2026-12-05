import type { Transition } from 'framer-motion';

/**
 * Critically damped spring tuned for Keynote-style Magic Move:
 * smooth acceleration, velvety deceleration, zero cartoonish bounce,
 * and seamlessly interruptible mid-flight.
 */
export const MAGIC_MOVE_SPRING: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 30,
  mass: 0.9,
};

export const MAGIC_MOVE_TRANSITION: Transition = {
  layout: MAGIC_MOVE_SPRING,
  opacity: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
  scale: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
  y: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
};

export const PILL_SPRING: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 32,
};
