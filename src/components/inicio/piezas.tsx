import { useEffect, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { AL_VERSE, ENTRADA, RESORTE } from "./movimiento";
import { quetzales } from "./formato";

export function Contador({ valor, moneda = false, decimales = 0 }: { valor: number; moneda?: boolean; decimales?: number }) {
  const sinMovimiento = useReducedMotion();
  const actual = useMotionValue(valor);
  const texto = useTransform(actual, (v) => (moneda ? quetzales(v, decimales) : Math.round(v).toLocaleString("en-US")));

  useEffect(() => {
    if (sinMovimiento) {
      actual.set(valor);
      return;
    }
    const control = animate(actual, valor, { ...RESORTE, restDelta: 0.5 });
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
