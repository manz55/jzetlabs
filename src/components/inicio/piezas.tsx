import { useEffect, useRef, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { AL_VERSE, ENTRADA, RESORTE } from "./movimiento";
import { quetzales } from "./formato";

export function Contador({ valor, moneda = false, decimales = 0, desde }: { valor: number; moneda?: boolean; decimales?: number; desde?: number }) {
  const sinMovimiento = useReducedMotion();
  const actual = useMotionValue(desde ?? valor);
  const yaConto = useRef(desde === undefined);
  const texto = useTransform(actual, (v) => (moneda ? quetzales(v, decimales) : Math.round(v).toLocaleString("en-US")));

  useEffect(() => {
    if (sinMovimiento) {
      actual.set(valor);
      return;
    }
    const control = animate(actual, valor, yaConto.current ? { ...RESORTE, restDelta: 0.5 } : {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onComplete: () => {
        yaConto.current = true;
      },
    });
    return () => control.stop();
  }, [actual, sinMovimiento, valor]);

  return <motion.span className="tabular-nums">{texto}</motion.span>;
}

export function Encabezado({ id, antetitulo, titulo, children }: { id: string; antetitulo: string; titulo: string; children?: ReactNode }) {
  return (
    <motion.div {...AL_VERSE} variants={ENTRADA} className="max-w-2xl">
      <p className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-[#1D4ED8]">{antetitulo}</p>
      <h2 id={id} className="mt-3 text-[2rem] font-extrabold leading-tight sm:text-[2.6rem]">
        {titulo}
      </h2>
      {children && <p className="mt-4 text-[1.05rem] font-medium text-slate-600">{children}</p>}
    </motion.div>
  );
}
