import { motion } from "framer-motion";
import { AL_VERSE, ENTRADA, ESCALONADO } from "./movimiento";
import { Encabezado } from "./piezas";
import { PLAZOS } from "./plazos";

const HERRAMIENTAS = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Vercel"];

export function Tecnologia() {
  return (
    <section id="tecnologia" className="border-b border-slate-200" aria-labelledby="tecnologia-titulo">
      <div className="jz-ancho py-14 sm:py-20">
        <Encabezado id="tecnologia-titulo" antetitulo="Tecnología y plazos" titulo="Con qué lo construyo y cuánto tarda" />

        <motion.div {...AL_VERSE} variants={ESCALONADO} className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70">
          <motion.ul variants={ENTRADA} aria-label="Herramientas" className="flex flex-wrap gap-2 border-b border-slate-200 p-5 sm:px-7">
            {HERRAMIENTAS.map((herramienta) => (
              <li key={herramienta} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[0.875rem] font-bold text-[#09090B]">
                {herramienta}
              </li>
            ))}
          </motion.ul>
          <dl className="grid divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
            {PLAZOS.map(({ proyecto, plazo }) => (
              <motion.div key={proyecto} variants={ENTRADA} className="flex min-w-0 flex-col-reverse justify-end gap-1 p-5 sm:p-7">
                <dt className="text-[0.92rem] font-medium text-slate-600">{proyecto}</dt>
                <dd className="text-[1.65rem] font-extrabold leading-tight tracking-[-0.03em] tabular-nums text-[#09090B]">{plazo}</dd>
              </motion.div>
            ))}
          </dl>
        </motion.div>
        <p className="mt-3 text-[0.84rem] text-slate-500">Los días se cuentan desde que recibo sus textos, fotos e información.</p>
      </div>
    </section>
  );
}
