import type { Transition } from 'framer-motion';

export const SPRING_CONFIG: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 28,
  mass: 0.9,
};

export const BOTTOM_PILL_SPRING: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 30,
};
