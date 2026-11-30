import { motion } from "framer-motion";
import { LogoGato } from "./LogoGato";

export function IsotipoVivo({ className = "" }: { className?: string }) {
  return (
    <span className="inline-block shrink-0" style={{ perspective: 400 }}>
      <motion.span
        className="block"
        initial="reposo"
        whileHover="encima"
      >
        <motion.span
          className="block"
          animate={{ rotateY: [0, -24, 24, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 3.5, ease: "easeInOut" }}
          whileHover={{ rotateY: 25, scale: 1.06, transition: { duration: 0.25, ease: "easeOut" } }}
        >
          <LogoGato className={className} />
        </motion.span>
      </motion.span>
    </span>
  );
}
