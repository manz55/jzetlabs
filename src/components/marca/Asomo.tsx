import { motion } from "framer-motion";
import { COLITA, OREJAS } from "./trazos";

const SUBE = { oculto: { y: "105%" }, visible: { y: "0%" } };

export function Asomo() {
  return (
    <motion.div aria-hidden initial="oculto" whileInView="visible" viewport={{ once: true, amount: 1 }} className="pointer-events-none absolute bottom-full right-6 flex h-12 items-end gap-5 overflow-hidden sm:right-12">
      <motion.svg variants={SUBE} transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.75 }} viewBox="1.5 18.8 10 10" className="h-9 w-9">
        <motion.path
          variants={{ oculto: { rotate: 0 }, visible: { rotate: [0, -20, 14, -6, 0] } }}
          transition={{ duration: 1.1, delay: 1.4, ease: "easeInOut" }}
          style={{ originX: 0.85, originY: 1 }}
          d={COLITA}
          fill="none"
          stroke="#1d4ed8"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </motion.svg>
      <motion.svg variants={SUBE} transition={{ type: "spring", stiffness: 110, damping: 13, delay: 0.35 }} viewBox="10.8 2 14.4 8.4" className="h-11 w-[4.7rem]">
        <path d={OREJAS} fill="#1d4ed8" stroke="#1d4ed8" strokeWidth="1.2" strokeLinejoin="round" />
      </motion.svg>
    </motion.div>
  );
}
