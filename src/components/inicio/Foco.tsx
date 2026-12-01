import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";

type Props = {
  children: ReactNode;
  className?: string;
  grosorBorde?: number;
  color?: string;
};

export function Foco({ children, className = "", grosorBorde = 1, color = "29 78 216" }: Props) {
  const x = useMotionValue(-500);
  const y = useMotionValue(-500);
  const brillo = useSpring(0, { stiffness: 260, damping: 30 });
  const interior = useMotionTemplate`radial-gradient(360px circle at ${x}px ${y}px, rgb(${color} / 0.08), transparent 70%)`;
  const borde = useMotionTemplate`radial-gradient(240px circle at ${x}px ${y}px, rgb(${color} / 0.95), transparent 72%)`;

  function seguir(e: PointerEvent<HTMLDivElement>) {
    const caja = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - caja.left);
    y.set(e.clientY - caja.top);
  }

  return (
    <div onPointerMove={seguir} onPointerEnter={() => brillo.set(1)} onPointerLeave={() => brillo.set(0)} className={`relative ${className}`}>
      {children}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: interior, opacity: brillo }} />
      <motion.div
        aria-hidden
        className="jz-foco-borde pointer-events-none absolute rounded-[inherit]"
        style={{ background: borde, opacity: brillo, inset: -grosorBorde, padding: grosorBorde + 1 }}
      />
    </div>
  );
}
