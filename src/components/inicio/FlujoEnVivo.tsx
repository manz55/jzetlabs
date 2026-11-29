import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, Banknote, Bell, CalendarPlus, Check, RotateCcw, type LucideIcon } from "lucide-react";
import { Contador, PuntoVivo } from "./piezas";
import { Estado, type Tono } from "./Estado";

const ACCIONES: { texto: string; Icono: LucideIcon }[] = [
  { texto: "1. Cliente agenda cita", Icono: CalendarPlus },
  { texto: "2. Solicita cambio de hora", Icono: ArrowLeftRight },
  { texto: "3. Caja registra cobro", Icono: Banknote },
];

const INDICADORES = [
  { etiqueta: "Citas de hoy", valores: [11, 12, 12, 12], prefijo: "" },
  { etiqueta: "Por aprobar", valores: [0, 0, 1, 0], prefijo: "" },
  { etiqueta: "Cobrado hoy", valores: [2850, 2850, 2850, 3200], prefijo: "Q" },
];

const CITA_NUEVA: { hora: string; nombre: string; detalle: string; estado: string; tono: Tono }[] = [
  { hora: "11:00", nombre: "Horario disponible", detalle: "Abierto en la web", estado: "Libre", tono: "neutro" },
  { hora: "11:00", nombre: "María López", detalle: "Control", estado: "Nueva", tono: "proceso" },
  { hora: "15:30", nombre: "María López", detalle: "Control", estado: "Cambio pedido", tono: "pendiente" },
  { hora: "15:30", nombre: "María López", detalle: "Control", estado: "Pagada", tono: "listo" },
];

const AVISOS = [
  { titulo: "Nueva cita desde la web", detalle: "María López reservó a las 11:00" },
  { titulo: "Solicitud de cambio", detalle: "María López pide pasar a las 15:30" },
  { titulo: "Cobro registrado: Q350", detalle: "Visanet · cambio de hora aprobado" },
];

function Cita({ hora, nombre, detalle, estado, tono, resaltada = false }: { hora: string; nombre: string; detalle: string; estado: string; tono: Tono; resaltada?: boolean }) {
  return (
    <li className={`flex min-h-12 min-w-0 items-center gap-3 rounded-xl border px-3 py-2 transition-colors duration-300 ${resaltada ? "border-blue-200 bg-blue-50/60" : "border-slate-200 bg-white"}`}>
      <span className="relative w-11 shrink-0 text-[0.82rem] font-bold tabular-nums text-[#0F172A]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={hora} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="block">
            {hora}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[0.82rem] font-bold text-[#0F172A]">{nombre}</span>
        <span className="block truncate text-[0.74rem] font-medium text-slate-500">{detalle}</span>
      </span>
      <Estado texto={estado} tono={tono} />
    </li>
  );
}

export function FlujoEnVivo() {
  const [paso, setPaso] = useState(0);
  const avisos = AVISOS.slice(0, paso)
    .map((aviso, i) => ({ ...aviso, id: i }))
    .reverse()
    .slice(0, 2);

  return (
    <div className="jz-sombra-capas rounded-3xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 text-[1.05rem] font-extrabold leading-tight">Flujo en Tiempo Real</h2>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {paso > 0 && (
            <button type="button" onClick={() => setPaso(0)} aria-label="Reiniciar" className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg px-2 text-[0.78rem] font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]">
              <RotateCcw size={14} aria-hidden /> <span className="hidden sm:inline">Reiniciar</span>
            </button>
          )}
          <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-emerald-50 px-2.5 py-1 text-[0.72rem] font-bold text-[#047857]">
            <PuntoVivo /> En vivo
          </span>
        </div>
      </div>

      <div role="group" aria-label="Acciones del flujo" className="mt-3 grid gap-2 sm:grid-cols-3">
        {ACCIONES.map(({ texto, Icono }, i) => {
          const hecha = i < paso;
          const siguiente = i === paso;
          return (
            <motion.button
              key={texto}
              type="button"
              aria-disabled={!siguiente}
              onClick={() => siguiente && setPaso(i + 1)}
              whileTap={siguiente ? { scale: 0.97 } : undefined}
              className={`relative flex min-h-12 items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-[0.8rem] font-bold leading-snug transition-[translate,background-color,border-color,color] duration-300 sm:flex-col sm:items-start sm:gap-2 sm:py-3 ${
                siguiente
                  ? "border-[#2563EB] bg-[#2563EB] text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,.7)] hover:-translate-y-1"
                  : hecha
                    ? "cursor-default border-emerald-200 bg-emerald-50 text-[#047857]"
                    : "cursor-default border-slate-200 bg-[#F8FAFC] text-slate-500"
              }`}
            >
              {hecha ? <Check size={17} aria-hidden className="shrink-0" /> : <Icono size={17} aria-hidden className="shrink-0" />}
              <span>{texto}</span>
              {siguiente && (
                <span className="absolute right-3 top-3">
                  <PuntoVivo />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2">
        {INDICADORES.map(({ etiqueta, valores, prefijo }) => (
          <div key={etiqueta} className="min-w-0 rounded-xl border border-slate-200 bg-[#F8FAFC] px-2.5 py-2.5 sm:px-3">
            <dt className="whitespace-nowrap text-[0.66rem] font-medium text-slate-500 sm:text-[0.72rem]">{etiqueta}</dt>
            <dd className="text-[1.05rem] font-extrabold tracking-[-0.03em] text-[#0F172A] min-[360px]:text-[1.25rem] sm:text-[1.5rem]">
              <Contador valor={valores[paso]} prefijo={prefijo} />
            </dd>
          </div>
        ))}
      </dl>

      <ul aria-label="Agenda de hoy" className="mt-3 grid grid-cols-1 gap-1.5">
        <Cita hora="08:30" nombre="Ana Pérez" detalle="Limpieza" estado="Confirmada" tono="neutro" />
        <Cita hora="09:15" nombre="Luis García" detalle="Consulta" estado="En consulta" tono="proceso" />
        <Cita {...CITA_NUEVA[paso]} resaltada={paso > 0} />
      </ul>

      <div aria-live="polite" className="mt-3 h-[7.25rem] overflow-hidden rounded-xl bg-[#09090B] p-2">
        {paso === 0 ? (
          <p className="grid h-full place-items-center px-4 text-center text-[0.82rem] font-medium text-slate-300">Toque la primera acción y vea cómo se entera todo su equipo.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-1.5">
            <AnimatePresence mode="popLayout" initial={false}>
              {avisos.map((aviso, i) => (
                <motion.li
                  key={aviso.id}
                  layout
                  initial={{ opacity: 0, y: -16, scale: 0.96 }}
                  animate={{ opacity: i === 0 ? 1 : 0.55, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16 }}
                  className="flex h-[3.1rem] items-center gap-3 rounded-lg bg-white/[0.07] px-3"
                >
                  <Bell size={16} aria-hidden className={i === 0 ? "shrink-0 text-[#10B981]" : "shrink-0 text-slate-400"} />
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-[0.8rem] font-bold text-white">{aviso.titulo}</span>
                    <span className="block truncate text-[0.74rem] text-slate-300">{aviso.detalle}</span>
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
