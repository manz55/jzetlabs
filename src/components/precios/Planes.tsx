import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, MessageCircle } from "lucide-react";
import { quetzales } from "@/components/inicio/formato";
import { ENTRADA, ESCALONADO } from "@/components/inicio/movimiento";
import { whatsappLink } from "@/data/site";
import { CONDICIONES, PLANES, type Modalidad } from "./catalogo";

const MODALIDADES: { id: Modalidad; nombre: string; ventaja: string }[] = [
  { id: "unico", nombre: "Pago Único", ventaja: "El sistema es suyo" },
  { id: "mensual", nombre: "Suscripción Mensual", ventaja: "Sin inversión fuerte inicial" },
];

export function Planes() {
  const [modalidad, setModalidad] = useState<Modalidad>("unico");
  const esUnico = modalidad === "unico";

  return (
    <section aria-label="Planes y precios" className="border-b border-slate-200 bg-[#F8FAFC]">
      <div className="jz-ancho py-12 sm:py-16">
        <div role="group" aria-label="Forma de pago" className="mx-auto grid max-w-2xl grid-cols-1 gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 sm:grid-cols-2">
          {MODALIDADES.map(({ id, nombre, ventaja }) => (
            <button
              key={id}
              type="button"
              aria-pressed={modalidad === id}
              onClick={() => setModalidad(id)}
              className={`relative min-h-14 rounded-xl px-4 py-2 leading-tight transition-colors ${modalidad === id ? "text-white" : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#09090B]"}`}
            >
              {modalidad === id && <motion.span layoutId="forma-de-pago" aria-hidden className="absolute inset-0 rounded-xl bg-[#09090B]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <span className="relative block text-[0.95rem] font-extrabold">{nombre}</span>
              <span className={`relative block text-[0.8rem] font-medium ${modalidad === id ? "text-slate-300" : "text-slate-500"}`}>({ventaja})</span>
            </button>
          ))}
        </div>

        <motion.ul variants={ESCALONADO} initial="oculto" animate="visible" className="mt-8 grid gap-5 lg:grid-cols-3">
          {PLANES.map((plan) => {
            const precio = esUnico ? plan.unico : plan.mensual;
            const unidad = esUnico ? "pago único" : "al mes";
            const mensaje = `Hola, Joshua. Me interesa ${plan.nombre} desde ${quetzales(precio)} ${unidad}. Quiero una cotización.`;
            return (
              <motion.li key={plan.nombre} variants={ENTRADA} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
                <h2 className="text-[1.3rem] font-extrabold leading-snug">{plan.nombre}</h2>
                <div aria-live="polite" className="mt-4 min-h-[6.5rem]">
                  <p className="text-[0.84rem] font-bold text-slate-500">Desde</p>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={modalidad} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.16 }}>
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-[2.6rem] font-extrabold leading-tight tracking-[-0.03em] tabular-nums text-[#09090B]">{quetzales(precio)}</span>
                        <span className="text-[0.95rem] font-bold text-slate-500">{unidad}</span>
                      </p>
                      <p className="text-[0.86rem] tabular-nums text-slate-500">{esUnico ? `o ${quetzales(plan.mensual)}/mes` : `o ${quetzales(plan.unico)} en pago único`}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>
                <p className="mt-4 flex items-center gap-2 border-t border-slate-200 pt-4 text-[0.9rem] font-bold tabular-nums text-[#09090B]">
                  <Clock size={16} aria-hidden className="text-[#1D4ED8]" /> Entrega en {plan.plazo}
                </p>
                <ul className="mt-4 grid gap-2.5 text-[0.94rem]">
                  {plan.incluye.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check size={17} aria-hidden className="mt-[0.2rem] shrink-0 text-[#059669]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <a href={whatsappLink(mensaje)} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-tinta w-full">
                    <MessageCircle size={18} aria-hidden /> Cotizar por WhatsApp
                  </a>
                </div>
              </motion.li>
            );
          })}
        </motion.ul>

        <ul className="mt-6 grid gap-x-8 gap-y-2 text-[0.84rem] tabular-nums text-slate-500 md:grid-cols-2">
          {CONDICIONES.map((condicion) => (
            <li key={condicion}>{condicion}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
