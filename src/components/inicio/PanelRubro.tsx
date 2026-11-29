import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Contador, PuntoVivo } from "./piezas";
import { Estado } from "./Estado";
import { ENTRADA, ESCALONADO } from "./movimiento";
import type { Panel } from "./rubros";

const PAUSA_ENTRE_CAMBIOS = 2200;

export function PanelRubro({ panel }: { panel: Panel }) {
  const caja = useRef<HTMLDivElement>(null);
  const aLaVista = useInView(caja, { amount: 0.4 });
  const sinMovimiento = useReducedMotion();
  const [avance, setAvance] = useState(() => panel.filas.map((fila) => fila.inicial));
  const [tomado, setTomado] = useState(false);
  const ultimo = panel.estados.length - 1;

  useEffect(() => {
    if (!aLaVista || tomado || sinMovimiento) return;
    const reloj = window.setInterval(() => {
      setAvance((actual) => {
        const turno = actual.findIndex((estado) => estado < ultimo);
        if (turno === -1) return panel.filas.map((fila) => fila.inicial);
        return actual.map((estado, i) => (i === turno ? estado + 1 : estado));
      });
    }, PAUSA_ENTRE_CAMBIOS);
    return () => window.clearInterval(reloj);
  }, [aLaVista, tomado, sinMovimiento, ultimo, panel]);

  function avanzar(indice: number) {
    setTomado(true);
    setAvance((actual) => actual.map((estado, i) => (i === indice ? (estado + 1) % panel.estados.length : estado)));
  }

  const terminadas = panel.filas.filter((_, i) => avance[i] === ultimo);
  const indicadores = [
    { etiqueta: panel.hechas.etiqueta, valor: panel.hechas.base + terminadas.length, prefijo: "" },
    { etiqueta: panel.pendientes.etiqueta, valor: panel.pendientes.base - terminadas.length, prefijo: "" },
    { etiqueta: panel.dinero.etiqueta, valor: panel.dinero.base + terminadas.reduce((suma, fila) => suma + fila.monto, 0), prefijo: "Q" },
  ];

  return (
    <div ref={caja} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_48px_-32px_rgba(15,23,42,.45)]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-[#09090B] px-4 py-3">
        <p className="truncate text-[0.85rem] font-bold text-white">{panel.titulo}</p>
        <span className="inline-flex shrink-0 items-center gap-2 text-[0.72rem] font-bold text-emerald-300">
          <PuntoVivo /> En vivo
        </span>
      </div>
      <dl className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200">
        {indicadores.map(({ etiqueta, valor, prefijo }) => (
          <div key={etiqueta} className="min-w-0 px-3 py-3 sm:px-4">
            <dt className="text-[0.7rem] font-medium leading-tight text-slate-500">{etiqueta}</dt>
            <dd className="mt-1 text-[1.1rem] font-extrabold tracking-[-0.03em] text-[#0F172A] sm:text-[1.45rem]">
              <Contador valor={valor} prefijo={prefijo} />
            </dd>
          </div>
        ))}
      </dl>
      <motion.ul variants={ESCALONADO} initial="oculto" animate="visible" className="grid grid-cols-1 gap-1.5 bg-[#F8FAFC] p-2.5 sm:p-3">
        {panel.filas.map((fila, i) => {
          const estado = panel.estados[avance[i]];
          return (
            <motion.li key={fila.titulo} variants={ENTRADA} className="min-w-0">
              <button
                type="button"
                onClick={() => avanzar(i)}
                aria-label={`${fila.titulo}: ${estado.texto}. Cambiar estado`}
                className="jz-brillo flex min-h-14 w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left hover:-translate-y-1"
              >
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block truncate text-[0.85rem] font-bold text-[#0F172A]">{fila.titulo}</span>
                  <span className="block text-[0.76rem] text-slate-500">{fila.detalle}</span>
                </span>
                <span className="hidden text-[0.82rem] font-bold tabular-nums text-[#0F172A] sm:block">Q{fila.monto.toLocaleString("en-US")}</span>
                <span className="flex shrink-0 justify-end sm:w-[6.5rem]">
                  <Estado texto={estado.texto} tono={estado.tono} />
                </span>
              </button>
            </motion.li>
          );
        })}
      </motion.ul>
      <p className="border-t border-slate-200 px-4 py-2.5 text-[0.76rem] font-medium text-slate-500">Toque una fila para cambiar su estado.</p>
    </div>
  );
}
