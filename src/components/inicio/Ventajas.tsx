import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { AL_VERSE, ENTRADA, ESCALONADO } from "./movimiento";
import { Encabezado } from "./piezas";

const COMPARACION = [
  {
    tema: "Inversión",
    agencia: "Las agencias grandes en Guatemala suelen cobrar entre Q12,000 y Q35,000+ por desarrollos a medida o tiendas completas.",
    jzet: "En Jzet Labs arranco proyectos comerciales desde Q1,500, según lo que realmente necesite su operación.",
  },
  {
    tema: "Cambios y soporte",
    agencia: "Abre un ticket, pasa por un ejecutivo de cuenta y un cambio simple tarda días, o se lo cobran aparte.",
    jzet: "Trato directo conmigo por WhatsApp: ajustes rápidos publicados el mismo día.",
  },
  {
    tema: "Quién hace el trabajo",
    agencia: "Le atiende un vendedor que no programa y luego delegan su proyecto.",
    jzet: "Habla directo con Joshua Zet, quien diseña, programa y entrega su página o sistema.",
  },
  {
    tema: "Usuarios y contratos",
    agencia: "Contratos forzosos de 12 meses o pagos extra por cada empleado.",
    jzet: "Con pago único el sistema es suyo. Agregue usuarios sin pagar renta mensual por cabeza.",
  },
];

const COLUMNAS = "md:grid-cols-[12rem_1fr_1fr]";

export function Ventajas() {
  return (
    <section id="ventajas" className="border-b border-slate-200 bg-[#F8FAFC]" aria-labelledby="ventajas-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="ventajas-titulo" antetitulo="Comparativa" titulo="Jzet Labs contra agencias de Guatemala" />

        <motion.div {...AL_VERSE} variants={ESCALONADO} role="table" aria-labelledby="ventajas-titulo" className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div role="row" className={`hidden border-b border-slate-200 md:grid ${COLUMNAS}`}>
            <span role="columnheader" className="px-6 py-4 text-[0.8rem] font-bold text-slate-500">
              Tema
            </span>
            <span role="columnheader" className="px-6 py-4 text-[0.9rem] font-extrabold text-slate-600">
              Agencia en Guatemala
            </span>
            <span role="columnheader" className="bg-[#09090B] px-6 py-4 text-[0.9rem] font-extrabold text-white">
              Jzet Labs
            </span>
          </div>
          {COMPARACION.map(({ tema, agencia, jzet }) => (
            <motion.div key={tema} role="row" variants={ENTRADA} className={`grid border-b border-slate-200 last:border-b-0 ${COLUMNAS}`}>
              <span role="rowheader" className="bg-[#F8FAFC] px-5 py-3 text-[0.95rem] font-extrabold text-[#09090B] md:bg-white md:px-6 md:py-5">
                {tema}
              </span>
              <span role="cell" className="flex gap-3 px-5 py-4 tabular-nums text-slate-500 md:px-6 md:py-5">
                <X size={18} aria-hidden className="mt-1 shrink-0 text-slate-400" />
                <span>
                  <span className="block text-[0.72rem] font-bold uppercase tracking-[0.08em] md:hidden">Agencia</span>
                  {agencia}
                </span>
              </span>
              <span role="cell" className="flex gap-3 border-t border-slate-200 bg-blue-50/50 px-5 py-4 font-medium tabular-nums text-[#09090B] md:border-l md:border-t-0 md:px-6 md:py-5">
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
          <a href="/precios/" className="font-bold text-[#1D4ED8] underline underline-offset-4">
            Ver precios y modalidades
          </a>
        </p>
      </div>
    </section>
  );
}
