import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { Capas } from "./Capas";
import { PanelRubro } from "./PanelRubro";
import { Selector } from "./Selector";
import { AL_VERSE, ENTRADA } from "./movimiento";
import { Antetitulo } from "./piezas";
import { RUBROS, type Rubro } from "./rubros";

export function Arquitectura() {
  const [activo, setActivo] = useState<Rubro["id"]>("salud");
  const rubro = RUBROS.find((r) => r.id === activo) ?? RUBROS[0];

  return (
    <section id="demos" className="border-b border-slate-200 bg-[#F8FAFC]" aria-labelledby="demos-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <motion.div {...AL_VERSE} variants={ENTRADA} className="max-w-3xl">
          <Antetitulo>Sistemas en vivo</Antetitulo>
          <h2 id="demos-titulo" className="mt-3 text-[2rem] font-extrabold sm:text-[2.75rem]">
            Su rubro, su cuello de botella, su sistema
          </h2>
          <p className="mt-4 text-[1.05rem] text-slate-600">Elija un rubro, vea qué se traba hoy y cómo se conectan las tres capas de la solución.</p>
        </motion.div>

        <div className="mt-8">
          <Selector opciones={RUBROS} activa={activo} alElegir={setActivo} grupo="pildora-rubro" etiqueta="Rubro" panelId="panel-rubro" />
        </div>

        <motion.div {...AL_VERSE} viewport={{ once: true, amount: 0.05 }} variants={ENTRADA} className="jz-sombra-capas mt-5 rounded-3xl border border-slate-200 bg-white">
          <div id="panel-rubro" role="tabpanel" aria-labelledby={`pestana-${rubro.id}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={rubro.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
                <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-5 lg:self-center">
                    <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-slate-500">El problema en la operación</p>
                    <h3 className="mt-3 text-[1.5rem] font-extrabold leading-snug sm:text-[1.75rem]">{rubro.problema}</h3>
                    <ul className="mt-6 grid gap-3.5">
                      {rubro.sintomas.map((sintoma) => (
                        <li key={sintoma} className="flex gap-3">
                          <span aria-hidden className="mt-[0.15rem] grid h-5 w-5 shrink-0 place-items-center rounded-md bg-rose-50 text-rose-600">
                            <X size={13} strokeWidth={3} />
                          </span>
                          <span className="text-slate-600">{sintoma}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="min-w-0 lg:col-span-7">
                    <PanelRubro panel={rubro.panel} />
                  </div>
                </div>

                <div className="rounded-b-3xl border-t border-slate-200 bg-[#F8FAFC] p-5 sm:p-8">
                  <Capas capas={rubro.capas} />
                  <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <a href={rubro.demo.href} className="jz-boton jz-boton-azul group w-full sm:w-auto">
                      {rubro.demo.boton} <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
                    </a>
                    {rubro.otrasDemos && (
                      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.875rem]">
                        <span className="text-slate-500">También:</span>
                        {rubro.otrasDemos.map((otra) => (
                          <a key={otra.href} href={otra.href} className="inline-flex min-h-9 items-center font-semibold text-[#0F172A] underline decoration-slate-300 underline-offset-4 hover:decoration-[#2563EB]">
                            {otra.nombre}
                          </a>
                        ))}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
