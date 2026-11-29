import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";

export function PuntoVivo({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`relative flex h-2 w-2 shrink-0 ${className}`}>
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
    </span>
  );
}

export function Contador({ valor, prefijo = "" }: { valor: number; prefijo?: string }) {
  const sinMovimiento = useReducedMotion();
  const actual = useMotionValue(valor);
  const texto = useTransform(actual, (v) => `${prefijo}${Math.round(v).toLocaleString("en-US")}`);

  useEffect(() => {
    if (sinMovimiento) {
      actual.set(valor);
      return;
    }
    const control = animate(actual, valor, { duration: 0.8, ease: "easeOut" });
    return () => control.stop();
  }, [actual, sinMovimiento, valor]);

  return <motion.span className="tabular-nums">{texto}</motion.span>;
}

export function Antetitulo({ children }: { children: string }) {
  return <p className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-[#2563EB]">{children}</p>;
}
