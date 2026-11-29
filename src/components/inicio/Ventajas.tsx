import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { AL_VERSE, ENTRADA, ESCALONADO } from "./movimiento";
import { Encabezado } from "./piezas";

const OTRAS = ["Agencias corporativas de zona 10 y zona 14", "Desarrolladoras de software tradicionales"] as const;

const COMPARACION: { tema: string; otras: [string, string]; jzet: string }[] = [
  {
    tema: "Presupuesto e inversión",
    otras: [
      "El precio suele sostener oficina, ejecutivos de cuenta y varias capas de equipo. Referencia del mercado local: tiendas de Q5,000 a Q12,000.*",
      "Suelen cotizar por fases y horas. Referencia del mercado local: aplicaciones o plataformas de Q12,000 a Q30,000.*",
    ],
    jzet: "Invierte directo en código y diseño, sin pagar oficinas de lujo ni intermediarios. Tienda desde Q3,200 y sistema desde Q5,500.",
  },
  {
    tema: "Velocidad de respuesta y cambios",
    otras: ["Un ajuste suele pasar por ejecutivo de cuenta, diseñador y programador antes de publicarse.", "Los cambios suelen entrar a una fila de tickets o a la siguiente fase de trabajo."],
    jzet: "Trato directo conmigo por WhatsApp: cambios sencillos publicados en horas.",
  },
  {
    tema: "Propiedad del código y licencias",
    otras: ["Pregunte si hay contrato anual y de quién queda la página al terminarlo.", "Pregunte si cobran licencia por cada usuario adicional y si le entregan el código."],
    jzet: "Con pago único el sistema es 100% suyo, sin rentas mensuales por empleado.",
  },
  {
    tema: "Operación en Guatemala",
    otras: ["Pregunte si el diseño parte de una plantilla general adaptada a su marca.", "Pregunte cuánto de su producto general se ajusta a su forma de trabajar."],
    jzet: "Lógica hecha para su operación: Quetzales, DPI, NIT y FEL, IGSS y pedidos por WhatsApp, según lo que cotice.",
  },
];

const FUENTES = [
  { nombre: "Estoria, abril 2026", href: "https://estoria.gt/cuanto-cobra-una-agencia-de-marketing-digital-en-guatemala/" },
  { nombre: "WAB Guatemala, octubre 2025", href: "https://wab.com.gt/cuanto-cuesta-hacer-una-pagina-web-en-guatemala-en-2025/" },
];

const COLUMNAS = "lg:grid-cols-[11rem_1fr_1fr_1.15fr]";

export function Ventajas() {
  return (
    <section id="ventajas" className="border-b border-slate-200 bg-[#F8FAFC]" aria-labelledby="ventajas-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="ventajas-titulo" antetitulo="Comparativa" titulo="Jzet Labs contra agencias de Guatemala">
          Antes de firmar con cualquiera, compare precio, tiempos, propiedad y adaptación.
        </Encabezado>

        <motion.div {...AL_VERSE} variants={ESCALONADO} role="table" aria-labelledby="ventajas-titulo" className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div role="row" className={`hidden border-b border-slate-200 lg:grid ${COLUMNAS}`}>
            <span role="columnheader" className="self-end px-5 py-4 text-[0.8rem] font-bold text-slate-500">
              Tema
            </span>
            {OTRAS.map((otra) => (
              <span key={otra} role="columnheader" className="self-end px-5 py-4 text-[0.9rem] font-extrabold leading-snug tabular-nums text-slate-600">
                {otra}
              </span>
            ))}
            <span role="columnheader" className="flex items-end bg-[#09090B] px-5 py-4 text-[1rem] font-extrabold text-white">
              Jzet Labs
            </span>
          </div>
          {COMPARACION.map(({ tema, otras, jzet }) => (
            <motion.div key={tema} role="row" variants={ENTRADA} className={`grid border-b border-slate-200 last:border-b-0 ${COLUMNAS}`}>
              <span role="rowheader" className="bg-[#F8FAFC] px-5 py-3 text-[0.95rem] font-extrabold text-[#09090B] lg:bg-white lg:py-5">
                {tema}
              </span>
              {otras.map((texto, i) => (
                <span key={OTRAS[i]} role="cell" className="flex gap-2.5 px-5 py-3.5 text-[0.92rem] tabular-nums text-slate-600 lg:py-5">
                  <X size={17} aria-hidden className="mt-1 shrink-0 text-slate-400" />
                  <span>
                    <span className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-slate-500 lg:hidden">{OTRAS[i]}</span>
                    {texto}
                  </span>
                </span>
              ))}
              <span role="cell" className="flex gap-2.5 border-t border-slate-200 bg-blue-50/60 px-5 py-4 text-[0.95rem] font-semibold tabular-nums text-[#09090B] lg:border-l lg:border-t-0 lg:py-5">
                <Check size={18} aria-hidden className="mt-1 shrink-0 text-[#1D4ED8]" />
                <span>
                  <span className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#1D4ED8] lg:hidden">Jzet Labs</span>
                  {jzet}
                </span>
              </span>
            </motion.div>
          ))}
        </motion.div>
        <p className="mt-4 text-[0.82rem] tabular-nums text-slate-500">
          * Rangos publicados por agencias de Guatemala, consultados en noviembre de 2026:{" "}
          {FUENTES.map(({ nombre, href }, i) => (
            <span key={href}>
              {i > 0 && " y "}
              <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#1D4ED8]">
                {nombre}
              </a>
            </span>
          ))}
          . Cada alcance es distinto; compare cotizaciones por escrito.
        </p>
        <p className="mt-3 text-[0.9rem]">
          <a href="/precios/" className="font-bold text-[#1D4ED8] underline underline-offset-4">
            Ver precios y modalidades
          </a>
        </p>
      </div>
    </section>
  );
}
