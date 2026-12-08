export const motionTokens = { fast: 0.15, base: 0.25, slow: 0.4, ease: [0.22, 1, 0.36, 1] };
const transition = { duration: motionTokens.slow, ease: motionTokens.ease };
export const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition } };
export const fadeIn = { hidden: { opacity: 0 }, visible: { opacity: 1, transition } };
export const scaleIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition },
};
export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.06 } },
};
export const slideInRight = {
  hidden: { opacity: 0, x: 24 },
  visible: { opacity: 1, x: 0, transition },
};
export const pageTransition = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition,
};
