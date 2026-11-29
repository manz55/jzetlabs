import { useCallback, useEffect, type PointerEvent } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { LogoGato } from "@/components/Logo";
import { MARCA } from "@/data/site";

const GIRO_MAXIMO = 16;
const PAUSA_ENTRE_MIRADAS = 5500;

export function MarcaViva({ claro = false, href = "#inicio" }: { claro?: boolean; href?: string }) {
  const sinMovimiento = useReducedMotion();
  const objetivo = useMotionValue(0);
  const giro = useSpring(objetivo, { stiffness: 170, damping: 16 });

  const mirar = useCallback(() => animate(objetivo, [0, -GIRO_MAXIMO, GIRO_MAXIMO, 0], { duration: 1.8, ease: "easeInOut" }), [objetivo]);

  useEffect(() => {
    if (sinMovimiento) return;
    const primera = window.setTimeout(mirar, 900);
    const reloj = window.setInterval(mirar, PAUSA_ENTRE_MIRADAS);
    return () => {
      window.clearTimeout(primera);
      window.clearInterval(reloj);
    };
  }, [mirar, sinMovimiento]);

  function seguirCursor(e: PointerEvent<HTMLAnchorElement>) {
    if (sinMovimiento) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    objetivo.set(((e.clientX - left) / width - 0.5) * 2 * GIRO_MAXIMO);
  }

  return (
    <a href={href} onPointerMove={seguirCursor} onPointerLeave={() => objetivo.set(0)} className={`group inline-flex min-h-11 items-center gap-2 ${claro ? "text-white" : "text-[#09090B]"}`} aria-label={`${MARCA}, inicio`}>
      <motion.span style={{ rotateY: giro, transformPerspective: 110 }} className="inline-block">
        <LogoGato className="h-9 w-8" />
      </motion.span>
      <span className="whitespace-nowrap text-[1.2rem] font-extrabold tracking-[-0.03em]">{MARCA}</span>
    </a>
  );
}
