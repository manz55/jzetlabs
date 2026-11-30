import type { Variants } from "framer-motion";

export const RESORTE = { type: "spring", stiffness: 380, damping: 30 } as const;

export const SUAVE = [0.22, 1, 0.36, 1] as const;

export const ENTRADA: Variants = {
  oculto: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: SUAVE } },
};

export const ESCALONADO: Variants = {
  oculto: {},
  visible: { transition: { staggerChildren: 0.025 } },
};

export const AL_VERSE = {
  initial: "oculto",
  whileInView: "visible",
  viewport: { once: true, margin: "0px 0px 240px 0px" },
} as const;
