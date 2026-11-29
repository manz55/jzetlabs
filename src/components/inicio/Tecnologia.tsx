import { motion } from "framer-motion";
import { Cloud, Database, MonitorSmartphone, Server } from "lucide-react";
import { AL_VERSE, ENTRADA, ESCALONADO } from "./movimiento";
import { Encabezado } from "./piezas";
import { PLAZOS } from "./plazos";

const STACK = [
  {
    area: "Frontend y Aplicaciones",
    Icono: MonitorSmartphone,
    herramientas: ["Next.js 15", "React", "TypeScript", "JavaScript (ES6+)", "Astro", "Tailwind CSS", "Framer Motion", "HTML5 / CSS3"],
  },
  {
    area: "Backend y Lógica de Negocio",
    Icono: Server,
    herramientas: ["Node.js", "Python", "Flask", "REST APIs", "Webhooks WhatsApp", "Autenticación JWT / OAuth"],
  },
  {
    area: "Bases de Datos y SQL",
    Icono: Database,
    herramientas: ["PostgreSQL", "SQL", "SQLite", "Supabase", "Modelado Relacional", "Respaldos Automáticos"],
  },
  {
    area: "Infraestructura y Despliegue",
    Icono: Cloud,
    herramientas: ["Vercel", "Netlify", "Git / GitHub", "SSL / Dominios", "Optimización Core Web Vitals"],
  },
];

export function Tecnologia() {
  return (
    <section id="tecnologia" className="border-b border-slate-200" aria-labelledby="tecnologia-titulo">
      <div className="jz-ancho py-14 sm:py-20">
        <Encabezado id="tecnologia-titulo" antetitulo="Tecnología y plazos" titulo="Con qué lo construyo y cuánto tarda">
          Desde la pantalla que ve su cliente hasta la base de datos y el servidor.
        </Encabezado>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          <motion.div {...AL_VERSE} variants={ESCALONADO} className="grid min-w-0 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:col-span-8">
            {STACK.map(({ area, Icono, herramientas }) => (
              <motion.div key={area} variants={ENTRADA} className="min-w-0 bg-white p-5 sm:p-6">
                <h3 className="flex items-center gap-2.5 text-[1rem] font-extrabold text-[#09090B]">
                  <Icono size={19} aria-hidden className="shrink-0 text-[#1D4ED8]" /> {area}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {herramientas.map((herramienta) => (
                    <li key={herramienta} className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1.5 text-[0.82rem] font-bold tabular-nums text-[#09090B]">
                      {herramienta}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>

          <motion.dl {...AL_VERSE} variants={ESCALONADO} className="grid min-w-0 divide-y divide-zinc-800 rounded-2xl bg-[#09090B] md:grid-cols-3 md:divide-x md:divide-y-0 lg:col-span-4 lg:grid-cols-1 lg:divide-x-0 lg:divide-y">
            {PLAZOS.map(({ proyecto, plazo }) => (
              <motion.div key={proyecto} variants={ENTRADA} className="flex min-w-0 flex-col-reverse justify-center gap-1.5 p-6">
                <dt className="text-[0.92rem] font-medium text-zinc-400">{proyecto}</dt>
                <dd className="text-[1.65rem] font-extrabold leading-tight tracking-[-0.03em] tabular-nums text-white">{plazo}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </div>
        <p className="mt-3 text-[0.84rem] text-slate-500">Los días se cuentan desde que recibo sus textos, fotos e información.</p>
      </div>
    </section>
  );
}
