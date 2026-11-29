import { useRef, type KeyboardEvent } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export type Opcion<Id extends string> = { id: Id; nombre: string; Icono?: LucideIcon; cuenta?: number };

type Props<Id extends string> = {
  opciones: Opcion<Id>[];
  activa: Id;
  alElegir: (id: Id) => void;
  grupo: string;
  etiqueta: string;
  panelId?: string;
};

export function Selector<Id extends string>({ opciones, activa, alElegir, grupo, etiqueta, panelId }: Props<Id>) {
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const sonPestanas = Boolean(panelId);

  function moverConTeclado(e: KeyboardEvent, actual: number) {
    const destinos: Record<string, number> = {
      ArrowRight: (actual + 1) % opciones.length,
      ArrowLeft: (actual - 1 + opciones.length) % opciones.length,
      Home: 0,
      End: opciones.length - 1,
    };
    if (!sonPestanas || !(e.key in destinos)) return;
    e.preventDefault();
    alElegir(opciones[destinos[e.key]].id);
    botones.current[destinos[e.key]]?.focus();
  }

  return (
    <motion.div layoutScroll className="jz-carril -mx-5 overflow-x-auto px-5 py-1 sm:mx-0 sm:px-0">
      <div role={sonPestanas ? "tablist" : "group"} aria-label={etiqueta} className="flex w-max gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-sm lg:w-auto lg:max-w-max lg:flex-wrap">
        {opciones.map(({ id, nombre, Icono, cuenta }, i) => {
          const elegida = id === activa;
          return (
            <button
              key={id}
              ref={(el) => {
                botones.current[i] = el;
              }}
              type="button"
              role={sonPestanas ? "tab" : undefined}
              id={sonPestanas ? `pestana-${id}` : undefined}
              aria-selected={sonPestanas ? elegida : undefined}
              aria-pressed={sonPestanas ? undefined : elegida}
              aria-controls={panelId}
              tabIndex={sonPestanas && !elegida ? -1 : 0}
              onClick={(e) => {
                alElegir(id);
                e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
              }}
              onKeyDown={(e) => moverConTeclado(e, i)}
              className={`relative inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-3.5 text-[0.875rem] font-semibold transition-colors ${elegida ? "text-white" : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"}`}
            >
              {elegida && <motion.span layoutId={grupo} aria-hidden className="absolute inset-0 rounded-xl bg-[#09090B]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className="relative flex items-center gap-2">
                {Icono && <Icono size={16} aria-hidden />}
                {nombre}
                {cuenta !== undefined && <span className={`rounded-md px-1.5 text-[0.75rem] font-bold tabular-nums ${elegida ? "bg-white/15 text-white" : "bg-slate-100 text-slate-600"}`}>{cuenta}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
