import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { resaltar } from "./resaltar";

export function Editor({ archivo, codigo, lineas }: { archivo: string; codigo: string; lineas: number }) {
  const fragmentos = useMemo(() => resaltar(codigo), [codigo]);
  const sinMovimiento = useReducedMotion();
  const [escritos, setEscritos] = useState(0);
  const visibles = sinMovimiento ? codigo.length : escritos;
  const vista = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const control = animate(0, codigo.length, { duration: 1.5, ease: "linear", onUpdate: (v) => setEscritos(Math.round(v)) });
    return () => control.stop();
  }, [codigo]);

  useEffect(() => {
    const caja = vista.current;
    const cursor = caja?.querySelector<HTMLElement>(".jz-cursor");
    if (caja && cursor) caja.scrollTop = cursor.offsetTop - caja.clientHeight + 40;
  }, [visibles]);

  return (
    <div className="bg-[#09090B]">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-2.5">
        <p className="jz-codigo truncate text-[0.75rem] text-zinc-300">{archivo}</p>
        <p className="shrink-0 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-zinc-500">TypeScript</p>
      </div>
      <pre ref={vista} className="jz-codigo relative h-64 overflow-auto px-4 py-3 text-[0.69rem] leading-[1.1rem] text-zinc-400 md:h-[var(--alto)] lg:h-64 xl:h-[var(--alto)]" style={{ "--alto": `calc(${lineas} * 1.1rem + 1.5rem)` } as CSSProperties}>
        <code>
          {fragmentos.map(({ texto, color, inicio }) => {
            const corte = Math.max(0, Math.min(texto.length, visibles - inicio));
            const conCursor = visibles >= inicio && visibles < inicio + texto.length;
            return (
              <span key={inicio} className={color}>
                {texto.slice(0, corte)}
                {conCursor && <span aria-hidden className="jz-cursor" />}
                <span className="opacity-0">{texto.slice(corte)}</span>
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
