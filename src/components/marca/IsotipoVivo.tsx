import { motion, useReducedMotion } from "framer-motion";
import { COLITA, OREJA_DERECHA, OREJA_IZQUIERDA } from "./trazos";

const RESORTE = { type: "spring", stiffness: 400, damping: 15 } as const;

export function IsotipoVivo({ className = "" }: { className?: string }) {
  const sinMovimiento = useReducedMotion();
  const quieto = Boolean(sinMovimiento);

  return (
    <span className="inline-block shrink-0" style={{ perspective: 400 }}>
      <motion.span
        className="block"
        initial={quieto ? false : { rotateY: -75, scale: 0.85 }}
        animate={{ rotateY: 0, scale: 1 }}
        transition={{ ...RESORTE, delay: 0.15 }}
        whileHover={{ rotateY: 32, rotateZ: -6, scale: 1.14, transition: RESORTE }}
        whileTap={{ scale: 0.9, transition: RESORTE }}
      >
        <svg viewBox="0 0 36 40" className={`logo-gato ${className}`} aria-hidden>
          <motion.path
            className="stroke-mano"
            d={COLITA}
            fill="none"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ originX: 0.85, originY: 1 }}
            animate={quieto ? undefined : { rotate: [0, -16, 10, -4, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }}
          />
          <motion.path
            d={OREJA_IZQUIERDA}
            className="fill-mano stroke-mano"
            strokeWidth="1.2"
            strokeLinejoin="round"
            style={{ originX: 0.5, originY: 1 }}
            animate={quieto ? undefined : { rotate: [0, -12, 0, 0, -6, 0] }}
            transition={{ duration: 2.3, repeat: Infinity, repeatDelay: 2.1, ease: "easeInOut" }}
          />
          <motion.path
            d={OREJA_DERECHA}
            className="fill-mano stroke-mano"
            strokeWidth="1.2"
            strokeLinejoin="round"
            style={{ originX: 0.5, originY: 1 }}
            animate={quieto ? undefined : { rotate: [0, 0, 12, 0, 5, 0] }}
            transition={{ duration: 2.7, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut", delay: 0.9 }}
          />
          <path d="M10.5 10.2 L25.5 10.2" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M21 10.2 L21 26.5 C21 33.6 16 36.8 11 35 C7.6 33.7 6.4 30.6 7.8 28.2" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinejoin="round" />
        </svg>
      </motion.span>
    </span>
  );
}
