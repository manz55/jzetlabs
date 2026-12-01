import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, Check, Loader2, MessageCircle, Ticket } from "lucide-react";
import { whatsappLink } from "@/data/site";

const CODIGO = "#JZET-2026";
const ENLACE = whatsappLink(`Hola, Joshua. Quiero usar mi pase ${CODIGO} para el diagnóstico de 15 minutos sin costo.`);
const ESPERA_ANTES_DE_ABRIR = 900;

type Etapa = "listo" | "sellando" | "activado";

function abrirWhatsApp() {
  const ventana = window.open(ENLACE, "_blank");
  if (ventana) ventana.opener = null;
  else window.location.assign(ENLACE);
}

export function Pase() {
  const [etapa, setEtapa] = useState<Etapa>("listo");
  const espera = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(espera.current), []);

  function activar() {
    if (etapa === "activado") {
      abrirWhatsApp();
      return;
    }
    if (etapa === "sellando") return;
    setEtapa("sellando");
    espera.current = window.setTimeout(() => {
      setEtapa("activado");
      abrirWhatsApp();
    }, ESPERA_ANTES_DE_ABRIR);
  }

  return (
    <motion.div
      whileHover={{ rotate: -1.2, y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className="relative w-full overflow-hidden rounded-2xl bg-white text-[#09090B] shadow-[0_30px_60px_-30px_rgba(5,150,105,0.55)] sm:w-[22rem]"
    >
      <div className="p-6 pb-5">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[#1D4ED8]">
            <Ticket size={15} aria-hidden /> Pase digital
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.72rem] font-bold text-emerald-800">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-70 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-600" />
            </span>
            {etapa === "activado" ? "Activado" : "Vigente"}
          </span>
        </div>
        <p className="mt-4 text-[1.45rem] font-extrabold leading-tight tracking-[-0.03em]">Diagnóstico de 15 minutos sin costo</p>
        <p className="mt-2 flex items-center gap-2 text-[0.88rem] font-medium text-slate-600">
          <CalendarClock size={16} aria-hidden className="shrink-0 text-slate-500" /> Por WhatsApp o llamada, directo conmigo
        </p>
      </div>

      <div aria-hidden className="relative flex items-center">
        <span className="absolute -left-3 size-6 rounded-full bg-[#09090B]" />
        <span className="mx-5 w-full border-t-2 border-dashed border-slate-300" />
        <span className="absolute -right-3 size-6 rounded-full bg-[#09090B]" />
      </div>

      <div className="relative p-6 pt-5">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-slate-500">Código de pase</p>
        <p className="mt-0.5 text-[1.15rem] font-extrabold tracking-[0.04em] tabular-nums">{CODIGO}</p>

        <motion.button
          type="button"
          onClick={activar}
          whileTap={{ scale: 0.96 }}
          aria-live="polite"
          className={`jz-boton mt-5 w-full text-[1rem] text-white ${etapa === "listo" ? "bg-[#059669] hover:bg-[#047857]" : "bg-[#09090B]"}`}
        >
          {etapa === "listo" && (
            <>
              <MessageCircle size={20} aria-hidden /> Activar pase y abrir WhatsApp
            </>
          )}
          {etapa === "sellando" && (
            <>
              <Loader2 size={20} aria-hidden className="animate-spin" /> Activando su pase
            </>
          )}
          {etapa === "activado" && (
            <>
              <Check size={20} aria-hidden /> Abrir WhatsApp de nuevo
            </>
          )}
        </motion.button>

        <AnimatePresence>
          {etapa !== "listo" && (
            <motion.div
              aria-hidden
              initial={{ scale: 2.6, opacity: 0, rotate: -32 }}
              animate={{ scale: 1, opacity: 1, rotate: -14 }}
              transition={{ type: "spring", stiffness: 520, damping: 17 }}
              className="pointer-events-none absolute right-5 top-1 grid size-24 place-items-center rounded-full border-[3px] border-[#059669] bg-white/85 text-center text-[#059669]"
            >
              <span className="grid size-[5.2rem] place-items-center rounded-full border border-dashed border-[#059669]">
                <span className="text-[0.68rem] font-extrabold uppercase leading-tight tracking-[0.12em]">
                  Pase
                  <br />
                  activado
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
