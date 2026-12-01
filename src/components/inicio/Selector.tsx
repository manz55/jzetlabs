import { useRef, type KeyboardEvent } from "react";
import { motion, type MotionValue } from "framer-motion";
import { RESORTE } from "./movimiento";

export type Opcion<Id extends string> = { id: Id; nombre: string; cuenta?: number };

type Props<Id extends string> = {
  opciones: Opcion<Id>[];
  activa: Id;
  alElegir: (id: Id) => void;
  grupo: string;
  etiqueta: string;
  panelId?: string;
  columnas?: string;
  apilable?: boolean;
  progreso?: MotionValue<number>;
};

export function Selector<Id extends string>({ opciones, activa, alElegir, grupo, etiqueta, panelId, columnas, apilable = false, progreso }: Props<Id>) {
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
    <div role={sonPestanas ? "tablist" : "group"} aria-label={etiqueta} className={`grid w-full gap-1 rounded-xl border border-slate-200 bg-white p-1 ${columnas ?? (apilable ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-3")}`}>
      {opciones.map(({ id, nombre, cuenta }, i) => {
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
            onClick={() => alElegir(id)}
            onKeyDown={(e) => moverConTeclado(e, i)}
            className={`relative min-h-11 min-w-0 rounded-lg px-1.5 py-1.5 text-[0.76rem] font-bold leading-tight transition-colors sm:px-3 sm:text-[0.84rem] ${elegida ? "text-white" : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#09090B]"}`}
          >
            {elegida && <motion.span layoutId={grupo} aria-hidden className="absolute inset-0 rounded-lg bg-[#09090B]" transition={RESORTE} />}
            {elegida && progreso && <motion.span aria-hidden className="absolute inset-x-2 bottom-1 h-[3px] origin-left rounded-full bg-emerald-400" style={{ scaleX: progreso }} />}
            <span className="relative">
              {nombre}
              {cuenta !== undefined && <span className={`ml-1.5 tabular-nums ${elegida ? "text-slate-300" : "text-slate-400"}`}>{cuenta}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
