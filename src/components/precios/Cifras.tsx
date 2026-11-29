import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { AL_VERSE, ENTRADA, ESCALONADO } from "@/components/inicio/movimiento";
import { GRUPOS_DEMOS } from "@/data/demos";

const MUESTRAS = GRUPOS_DEMOS.flatMap(({ demos }) => demos);

const DESTACADAS = ["clinica-medica", "oftalmologia", "distribuidora", "tiempo-compartido", "ferreteria", "veterinaria", "planilla"].flatMap((ruta) =>
  MUESTRAS.filter(({ href }) => href === `/demos/${ruta}/`),
);

const CIFRAS = [
  { cifra: String(MUESTRAS.length), detalle: "muestras por industria listas para probar" },
  { cifra: "5 a 10", detalle: "días hábiles para entregar una web comercial" },
  { cifra: "Q0", detalle: "extra por empleado adicional" },
];

export function Cifras() {
  return (
    <section aria-labelledby="cifras-titulo" className="border-b border-slate-200">
      <div className="jz-ancho py-14 sm:py-20">
        <motion.dl {...AL_VERSE} variants={ESCALONADO} className="grid divide-y divide-slate-200 rounded-2xl border border-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
          {CIFRAS.map(({ cifra, detalle }) => (
            <motion.div key={detalle} variants={ENTRADA} className="flex min-w-0 flex-col-reverse justify-end gap-1 p-6 sm:p-8">
              <dt className="text-[0.95rem] font-medium text-slate-600">{detalle}</dt>
              <dd className="text-[2.8rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#09090B]">{cifra}</dd>
            </motion.div>
          ))}
        </motion.dl>

        <h2 id="cifras-titulo" className="mt-12 text-[1.75rem] font-extrabold">
          Pruebas en vivo
        </h2>
        <p className="mt-2 max-w-2xl font-medium text-slate-600">Entre, toque botones y vea cómo funcionaría su negocio.</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {DESTACADAS.map(({ nombre, href }) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-[0.9rem] font-bold text-[#09090B] transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8]">
                {nombre} <ArrowUpRight size={15} aria-hidden className="text-slate-400" />
              </a>
            </li>
          ))}
        </ul>
        <a href="/#pruebas" className="mt-5 inline-flex min-h-11 items-center font-bold text-[#1D4ED8] underline underline-offset-4">
          Ver las {MUESTRAS.length} muestras
        </a>
      </div>
    </section>
  );
}
