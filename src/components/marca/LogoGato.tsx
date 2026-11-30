import { motion } from "framer-motion";
import { COLITA, OREJA_DERECHA, OREJA_IZQUIERDA } from "./trazos";

const OREJA = { fillBox: { transformBox: "fill-box" as const, transformOrigin: "50% 100%" } };

export function LogoGato({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 40" className={`logo-gato ${className}`} aria-hidden>
      <path className="colita stroke-mano" d={COLITA} fill="none" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <motion.path
        variants={{ reposo: { rotate: 0 }, encima: { rotate: [0, -16, 6, -8, 0], transition: { duration: 0.55, ease: "easeInOut" } } }}
        style={OREJA.fillBox}
        d={OREJA_IZQUIERDA}
        className="fill-mano stroke-mano"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <motion.path
        variants={{ reposo: { rotate: 0 }, encima: { rotate: [0, 14, -6, 8, 0], transition: { duration: 0.55, delay: 0.08, ease: "easeInOut" } } }}
        style={OREJA.fillBox}
        d={OREJA_DERECHA}
        className="fill-mano stroke-mano"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M10.5 10.2 L25.5 10.2" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M21 10.2 L21 26.5 C21 33.6 16 36.8 11 35 C7.6 33.7 6.4 30.6 7.8 28.2" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinejoin="round" />
    </svg>
  );
}
