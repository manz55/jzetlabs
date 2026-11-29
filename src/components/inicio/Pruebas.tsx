import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GRUPOS_DEMOS } from "@/data/demos";
import { AL_VERSE, ENTRADA } from "./movimiento";
import { Encabezado } from "./piezas";

const TOTAL = GRUPOS_DEMOS.reduce((suma, { demos }) => suma + demos.length, 0);

export function Pruebas() {
  return (
    <section id="pruebas" className="border-b border-slate-200" aria-labelledby="pruebas-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="pruebas-titulo" antetitulo={`${TOTAL} muestras por industria`} titulo="Pruebas en vivo">
          Muestras reales de cómo funcionaría su negocio por dentro y por fuera. Entre, toque botones y pruébelas.
        </Encabezado>

        <div className="mt-10 grid grid-cols-1 gap-10">
          {GRUPOS_DEMOS.map(({ grupo, demos }) => (
            <motion.div key={grupo} {...AL_VERSE} viewport={{ once: true, amount: 0.05 }} variants={ENTRADA} className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 lg:grid-cols-12 lg:gap-8">
              <div className="min-w-0 lg:col-span-3">
                <h3 className="text-[1.3rem] font-extrabold">{grupo}</h3>
                <p className="text-[0.875rem] tabular-nums text-slate-500">{demos.length} muestras</p>
              </div>
              <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:col-span-9 xl:grid-cols-3">
                {demos.map(({ nombre, href, para }) => (
                  <li key={href} className="flex min-w-0">
                    <a href={href} className="group flex w-full min-w-0 items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-[#1D4ED8] sm:p-4">
                      <span className="min-w-0">
                        <span className="block text-[0.875rem] font-extrabold leading-snug text-[#09090B] group-hover:text-[#1D4ED8] sm:text-[0.95rem]">{nombre}</span>
                        <span className="mt-1 hidden text-[0.84rem] leading-snug text-slate-500 sm:block">{para}</span>
                      </span>
                      <ArrowUpRight size={16} aria-hidden className="mt-0.5 shrink-0 text-slate-400 group-hover:text-[#1D4ED8]" />
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
