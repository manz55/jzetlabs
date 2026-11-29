import type { Variants } from "framer-motion";

export const SUAVE = [0.22, 1, 0.36, 1] as const;

export const ENTRADA: Variants = {
  oculto: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: SUAVE } },
};

export const ESCALONADO: Variants = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

export const AL_VERSE = {
  initial: "oculto",
  whileInView: "visible",
  viewport: { once: true, amount: 0.15 },
} as const;
