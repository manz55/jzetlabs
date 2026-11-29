import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { AL_VERSE, ENTRADA, ESCALONADO } from "./movimiento";
import { Encabezado } from "./piezas";

const COMPARACION = [
  {
    tema: "Comunicación",
    agencia: "Vendedores en medio que convierten un ajuste de 2 minutos en días de espera.",
    jzet: "Trato directo conmigo, quien programa el sistema.",
  },
  {
    tema: "Licencias por usuario",
    agencia: "Cobros mensuales cada vez que contrata personal nuevo.",
    jzet: "Con pago único el desarrollo es suyo: cada usuario nuevo se paga una sola vez, sin renta mensual por cabeza.",
  },
  {
    tema: "Plazos",
    agencia: "De 6 a 12 semanas en reuniones antes de ver algo real.",
    jzet: "Avances publicados cada semana en un enlace privado.",
  },
  {
    tema: "Contexto local",
    agencia: "Plantillas genéricas pensadas para otros mercados.",
    jzet: "Listo para operar en Guatemala: Quetzales, DPI, NIT, IGSS y WhatsApp.",
  },
];

export function Ventajas() {
  return (
    <section id="ventajas" className="border-b border-slate-200" aria-labelledby="ventajas-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="ventajas-titulo" antetitulo="Ventajas" titulo="Jzet Labs frente a una agencia tradicional" />

        <motion.div {...AL_VERSE} variants={ESCALONADO} role="table" aria-labelledby="ventajas-titulo" className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div role="row" className="hidden border-b border-slate-200 md:grid md:grid-cols-[12rem_1fr_1fr]">
            <span role="columnheader" className="px-6 py-4 text-[0.8rem] font-bold text-slate-500">
              Tema
            </span>
            <span role="columnheader" className="px-6 py-4 text-[0.9rem] font-extrabold text-slate-600">
              Agencia tradicional / Software enlatado
            </span>
            <span role="columnheader" className="bg-[#09090B] px-6 py-4 text-[0.9rem] font-extrabold text-white">
              Jzet Labs
            </span>
          </div>
          {COMPARACION.map(({ tema, agencia, jzet }) => (
            <motion.div key={tema} role="row" variants={ENTRADA} className="grid border-b border-slate-200 last:border-b-0 md:grid-cols-[12rem_1fr_1fr]">
              <span role="rowheader" className="bg-[#F8FAFC] px-5 py-3 text-[0.95rem] font-extrabold text-[#09090B] md:bg-white md:px-6 md:py-5">
                {tema}
              </span>
              <span role="cell" className="flex gap-3 px-5 py-4 text-slate-500 md:px-6 md:py-5">
                <X size={18} aria-hidden className="mt-1 shrink-0 text-slate-400" />
                <span>
                  <span className="block text-[0.72rem] font-bold uppercase tracking-[0.08em] md:hidden">Agencia / enlatado</span>
                  {agencia}
                </span>
              </span>
              <span role="cell" className="flex gap-3 border-t border-slate-200 bg-blue-50/50 px-5 py-4 font-medium text-[#09090B] md:border-l md:border-t-0 md:px-6 md:py-5">
                <Check size={18} aria-hidden className="mt-1 shrink-0 text-[#1D4ED8]" />
                <span>
                  <span className="block text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[#1D4ED8] md:hidden">Jzet Labs</span>
                  {jzet}
                </span>
              </span>
            </motion.div>
          ))}
        </motion.div>
        <p className="mt-4 text-[0.9rem] text-slate-600">
          También trabajo por suscripción mensual.{" "}
          <a href="/precios" className="font-bold text-[#1D4ED8] underline underline-offset-4">
            Compare las modalidades
          </a>
        </p>
      </div>
    </section>
  );
}
