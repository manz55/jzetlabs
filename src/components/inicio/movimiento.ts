import type { Variants } from "framer-motion";

export const SUAVE = [0.22, 1, 0.36, 1] as const;

export const ENTRADA: Variants = {
  oculto: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: SUAVE } },
};

export const ESCALONADO: Variants = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export const AL_VERSE = {
  initial: "oculto",
  whileInView: "visible",
  viewport: { once: true, amount: 0.2 },
} as const;
