import { Fragment } from "react";
import { motion } from "framer-motion";
import { Check, Globe, LayoutDashboard, UserRound } from "lucide-react";
import { ENTRADA, ESCALONADO } from "./movimiento";
import type { Capa } from "./rubros";

const NIVELES = [
  { nombre: "Portada Pública", Icono: Globe },
  { nombre: "Portal del Cliente", Icono: UserRound },
  { nombre: "Panel Administrativo", Icono: LayoutDashboard },
];

export function Capas({ capas }: { capas: Capa[] }) {
  return (
    <motion.ol variants={ESCALONADO} initial="oculto" animate="visible" className="grid lg:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)_3rem_minmax(0,1fr)]">
      {capas.map((capa, i) => {
        const { nombre, Icono } = NIVELES[i];
        return (
          <Fragment key={nombre}>
            {i > 0 && (
              <li aria-hidden className="flex items-center justify-center">
                <span className="jz-flujo" />
              </li>
            )}
            <motion.li variants={ENTRADA} className="flex min-w-0">
              <div className={`jz-brillo w-full rounded-2xl border bg-white p-5 hover:-translate-y-1 ${capa.seConstruyeEnElProyecto ? "border-dashed border-slate-300" : "border-slate-200"}`}>
                <p className="flex items-center gap-2.5 text-[0.75rem] font-bold uppercase tracking-[0.08em] text-slate-500">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#09090B] text-white">
                    <Icono size={16} aria-hidden />
                  </span>
                  {nombre}
                </p>
                <h3 className="mt-3.5 text-[1.1rem] font-extrabold">{capa.titulo}</h3>
                <ul className="mt-3 grid gap-2 text-[0.875rem] text-slate-600">
                  {capa.funciones.map((funcion) => (
                    <li key={funcion} className="flex gap-2.5">
                      <Check size={16} aria-hidden className={`mt-[0.2rem] shrink-0 ${capa.seConstruyeEnElProyecto ? "text-slate-400" : "text-[#10B981]"}`} />
                      <span>{funcion}</span>
                    </li>
                  ))}
                </ul>
                {capa.seConstruyeEnElProyecto && <p className="mt-4 text-[0.78rem] font-bold text-[#2563EB]">Se construye en su proyecto</p>}
              </div>
            </motion.li>
          </Fragment>
        );
      })}
    </motion.ol>
  );
}
