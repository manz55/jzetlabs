import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { MessageSquareWarning, Pause, Play, RefreshCw, Table2 } from "lucide-react";
import { quetzales } from "../formato";
import { Contador } from "../piezas";
import { RESORTE } from "../movimiento";
import { Foco } from "../Foco";
import { Selector, type Opcion } from "../Selector";
import { ESCENARIOS, type Escenario, type EscenarioId } from "./escenarios";

const PESTANAS: Opcion<EscenarioId>[] = ESCENARIOS.map(({ id, nombre }) => ({ id, nombre }));

const SEGUNDOS_POR_ESCENARIO = 5;

const siguiente = (id: EscenarioId) => ESCENARIOS[(ESCENARIOS.findIndex((escenario) => escenario.id === id) + 1) % ESCENARIOS.length].id;

const TONOS = [
  "border-amber-300 bg-amber-50 text-amber-800 hover:border-amber-500",
  "border-blue-200 bg-blue-50 text-[#1D4ED8] hover:border-[#1D4ED8]",
  "border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-600",
];

function AMano({ escenario }: { escenario: Escenario }) {
  return (
    <Foco color="185 28 28" className="mr-3 -rotate-1 rounded-xl border border-slate-300 bg-[#F1F5F9] p-4 pb-10 sm:mr-8">
      <p className="flex flex-wrap items-center justify-between gap-2 text-[0.75rem] font-bold text-slate-600">
        <span className="uppercase tracking-[0.1em] text-[#B91C1C]">Antes, a mano</span>
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <Table2 size={14} aria-hidden /> <span className="truncate">{escenario.archivo}</span>
        </span>
      </p>
      <table className="mt-3 w-full table-fixed border-collapse bg-white text-[0.75rem] tabular-nums text-slate-600">
        <thead>
          <tr>
            {escenario.columnas.map((columna) => (
              <th key={columna} scope="col" className="border border-slate-300 bg-slate-50 px-2 py-1 text-left font-bold">
                {columna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {escenario.filas.map(({ celdas, error }, fila) => (
            <tr key={fila}>
              {celdas.map((celda, i) => (
                <td key={i} className={`h-7 truncate border border-slate-300 px-2 py-1 ${error === i ? "bg-red-100 font-bold text-red-800" : ""}`}>
                  {celda}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-3 grid gap-1.5">
        {escenario.problemas.map((problema, i) => (
          <li key={problema} className={`flex w-fit max-w-full items-start gap-2 rounded-lg rounded-bl-none border border-slate-200 bg-white px-2.5 py-1.5 text-[0.78rem] font-semibold tabular-nums text-slate-700 ${i === 1 ? "ml-5" : ""}`}>
            <MessageSquareWarning size={15} aria-hidden className="mt-0.5 shrink-0 text-[#B91C1C]" />
            {problema}
          </li>
        ))}
      </ul>
    </Foco>
  );
}

function ConSistema({ escenario, estados, alAvanzar }: { escenario: Escenario; estados: number[]; alAvanzar: (indice: number) => void }) {
  const sumar = (incluye: (estado: number) => boolean) => escenario.registros.reduce((total, registro, i) => (incluye(estados[i]) ? total + registro.monto : total), 0);
  const metricas = [
    { nombre: "Sin atender", valor: estados.filter((estado) => estado === 0).length, moneda: false, color: "text-[#09090B]" },
    { nombre: "Por cobrar", valor: sumar((estado) => estado < 2), moneda: true, color: "text-[#09090B]" },
    { nombre: "Recuperado hoy", valor: sumar((estado) => estado === 2), moneda: true, color: "text-[#047857]" },
  ];

  return (
    <Foco grosorBorde={2} className="-mt-7 ml-3 rounded-xl border-2 border-[#09090B] bg-white p-4 shadow-[0_24px_48px_-28px_rgba(9,9,11,0.55)] sm:ml-8">
      <p className="flex flex-wrap items-center justify-between gap-2 text-[0.75rem] font-bold">
        <span className="uppercase tracking-[0.1em] text-[#047857]">Ya con su sistema</span>
        <span className="text-slate-500">{escenario.sistema}</span>
      </p>
      <dl aria-live="polite" className="mt-3 grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-[#F8FAFC]">
        {metricas.map(({ nombre, valor, moneda, color }) => (
          <div key={nombre} className="flex min-w-0 flex-col-reverse px-2.5 py-2">
            <dt className="text-[0.7rem] font-bold leading-tight text-slate-500">{nombre}</dt>
            <dd className={`text-[1.2rem] font-extrabold leading-tight tracking-[-0.02em] sm:text-[1.4rem] ${color}`}>
              <Contador valor={valor} moneda={moneda} desde={0} />
            </dd>
          </div>
        ))}
      </dl>
      <ul className="mt-2 divide-y divide-slate-100">
        {escenario.registros.map((registro, i) => (
          <li key={registro.id} className="grid grid-cols-[2.8rem_minmax(0,1fr)_auto] items-center gap-x-2.5 py-2">
            <span className="text-[0.78rem] font-bold tabular-nums text-slate-500">{registro.momento}</span>
            <span className="min-w-0">
              <span className="block truncate text-[0.85rem] font-extrabold text-[#09090B]">{registro.cliente}</span>
              <span className="block truncate text-[0.75rem] tabular-nums text-slate-500">
                {quetzales(registro.monto)}, {registro.detalle}
              </span>
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={RESORTE}
              onClick={() => alAvanzar(i)}
              aria-label={`${registro.cliente}: ${escenario.estados[estados[i]]}. Cambiar estado`}
              className={`inline-flex min-h-11 w-[7.4rem] items-center justify-center gap-1.5 rounded-lg border px-2 text-[0.75rem] font-bold leading-tight transition-colors ${TONOS[estados[i]]}`}
            >
              <span className="relative inline-flex h-4 min-w-0 items-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={estados[i]} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={RESORTE} className="whitespace-nowrap">
                    {escenario.estados[estados[i]]}
                  </motion.span>
                </AnimatePresence>
              </span>
              <RefreshCw size={12} aria-hidden className="shrink-0 opacity-60" />
            </motion.button>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[0.78rem] font-medium text-slate-500">Toque un estado y vea cómo cambia la caja.</p>
    </Foco>
  );
}

const estadosIniciales = () => Object.fromEntries(ESCENARIOS.map(({ id, registros }) => [id, registros.map((registro) => registro.estadoInicial)])) as Record<EscenarioId, number[]>;

export function Comparador() {
  const [activo, setActivo] = useState<EscenarioId>("clinica");
  const [estados, setEstados] = useState(estadosIniciales);
  const [detenido, setDetenido] = useState(false);
  const [encima, setEncima] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const enVista = useInView(caja, { amount: 0.35 });
  const sinMovimiento = useReducedMotion();
  const avance = useMotionValue(0);
  const corriendo = !detenido && !encima && enVista && !sinMovimiento;
  const escenario = ESCENARIOS.find(({ id }) => id === activo) ?? ESCENARIOS[0];

  useEffect(() => {
    avance.set(0);
  }, [activo, avance]);

  useEffect(() => {
    if (!corriendo) return;
    const control = animate(avance, 1, {
      duration: (1 - avance.get()) * SEGUNDOS_POR_ESCENARIO,
      ease: "linear",
      onComplete: () => setActivo(siguiente),
    });
    return () => control.stop();
  }, [corriendo, activo, avance]);

  const elegir = (id: EscenarioId) => {
    setDetenido(true);
    setActivo(id);
  };

  const avanzar = (indice: number) => {
    setDetenido(true);
    setEstados((actuales) => ({
      ...actuales,
      [activo]: actuales[activo].map((estado, i) => (i === indice ? (estado + 1) % escenario.estados.length : estado)),
    }));
  };

  return (
    <div ref={caja} className="min-w-0" onMouseEnter={() => setEncima(true)} onMouseLeave={() => setEncima(false)}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[1.05rem] font-extrabold text-[#09090B]">Antes a mano vs. Ya con su sistema</h2>
        {!sinMovimiento && (
          <button
            type="button"
            onClick={() => setDetenido((actual) => !actual)}
            aria-label={detenido ? "Reanudar el cambio automático de escenario" : "Detener el cambio automático de escenario"}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-[#09090B] hover:text-[#09090B]"
          >
            {detenido ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
          </button>
        )}
      </div>
      <Selector opciones={PESTANAS} activa={activo} alElegir={elegir} grupo="escenario-comparador" etiqueta="Tipo de negocio" panelId="comparador" apilable progreso={detenido || sinMovimiento ? undefined : avance} />
      <div id="comparador" role="tabpanel" aria-labelledby={`pestana-${activo}`} className="mt-4" style={{ perspective: 1400 }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={activo} initial="entra" animate="queda" exit="sale">
            <motion.div variants={{ entra: { opacity: 0, x: -48, rotate: -4 }, queda: { opacity: 1, x: 0, rotate: 0 }, sale: { opacity: 0, x: 48, rotate: 3, transition: { duration: 0.16 } } }} transition={{ type: "spring", stiffness: 320, damping: 26 }}>
              <AMano escenario={escenario} />
            </motion.div>
            <motion.div
              className="relative"
              variants={{ entra: { opacity: 0, y: 40, rotateX: -18 }, queda: { opacity: 1, y: 0, rotateX: 0 }, sale: { opacity: 0, y: 24, rotateX: 10, transition: { duration: 0.16 } } }}
              transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.05 }}
            >
              <ConSistema escenario={escenario} estados={estados[activo]} alAvanzar={avanzar} />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
