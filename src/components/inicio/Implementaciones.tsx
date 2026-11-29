import { useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { ArrowUpRight, Lock } from "lucide-react";
import { Selector, type Opcion } from "./Selector";
import { CASOS, type Caso, type Categoria } from "./casos";
import { AL_VERSE, ENTRADA, SUAVE } from "./movimiento";
import { Antetitulo, PuntoVivo } from "./piezas";

type Filtro = "todos" | Categoria;

const cuantos = (filtro: Filtro) => CASOS.filter((caso) => filtro === "todos" || caso.categoria === filtro).length;

const FILTROS: Opcion<Filtro>[] = [
  { id: "todos", nombre: "Todos", cuenta: cuantos("todos") },
  { id: "sistema", nombre: "Sistemas a medida", cuenta: cuantos("sistema") },
  { id: "web", nombre: "Web Comercial", cuenta: cuantos("web") },
];

const ESCRITORIO: Variants = { reposo: { y: 0, scale: 1 }, encima: { y: -4, scale: 1.015 } };
const TELEFONO: Variants = { reposo: { y: 0, rotate: 0 }, encima: { y: -14, rotate: 4 } };

function Maqueta({ caso }: { caso: Caso }) {
  return (
    <motion.div initial="reposo" animate="reposo" whileHover="encima" className="relative overflow-hidden rounded-t-3xl border-b border-slate-200 bg-[#F8FAFC] px-5 pb-6 pt-6 sm:px-7">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px]" />
      <div className="relative pb-3 pr-[10%]">
        <motion.div variants={ESCRITORIO} transition={{ duration: 0.35, ease: SUAVE }} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_24px_40px_-28px_rgba(15,23,42,.5)]">
          <div aria-hidden className="flex gap-1.5 border-b border-slate-200 px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-slate-300" />
            <span className="h-2 w-2 rounded-full bg-slate-300" />
            <span className="h-2 w-2 rounded-full bg-slate-300" />
          </div>
          <img src={caso.escritorio} alt={`${caso.nombre} en computadora`} loading="lazy" className="block aspect-[16/10] w-full object-cover object-top" />
        </motion.div>
        <motion.img
          variants={TELEFONO}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          src={caso.telefono}
          alt={`${caso.nombre} en teléfono`}
          loading="lazy"
          className="absolute bottom-0 right-0 aspect-[9/18] w-[23%] rounded-[0.9rem] border-4 border-[#09090B] bg-[#09090B] object-cover object-top shadow-[0_22px_32px_-14px_rgba(15,23,42,.65)]"
        />
      </div>
    </motion.div>
  );
}

export function Implementaciones() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const visibles = CASOS.filter((caso) => filtro === "todos" || caso.categoria === filtro);

  return (
    <section id="trabajos" className="border-b border-slate-200" aria-labelledby="trabajos-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <motion.div {...AL_VERSE} variants={ENTRADA} className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Antetitulo>Proyectos</Antetitulo>
            <h2 id="trabajos-titulo" className="mt-3 text-[2rem] font-extrabold sm:text-[2.75rem]">
              Trabajo real, en producción
            </h2>
            <p className="mt-4 text-[1.05rem] text-slate-600">Cuatro proyectos publicados, cada uno armado sobre la forma de operar de su dueño.</p>
          </div>
          <div className="min-w-0">
            <Selector opciones={FILTROS} activa={filtro} alElegir={setFiltro} grupo="pildora-filtro" etiqueta="Filtrar proyectos" />
          </div>
        </motion.div>

        <motion.div layout className="relative mt-10 grid gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visibles.map((caso) => (
              <motion.article
                key={caso.nombre}
                layout
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, ease: SUAVE }}
                className="flex min-w-0"
              >
                <div className="jz-brillo flex w-full flex-col rounded-3xl border border-slate-200 bg-white hover:-translate-y-1">
                  <Maqueta caso={caso} />
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-[0.8rem] font-bold text-[#2563EB]">{caso.tipo}</p>
                    <h3 className="mt-2 text-[1.5rem] font-extrabold">{caso.nombre}</h3>
                    <p className="mt-2 text-slate-600">{caso.resumen}</p>
                    <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                      <p className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-[#047857]">{caso.impacto.cifra ? "Antes y ahora" : "Qué cambió"}</p>
                      {caso.impacto.cifra && <p className="mt-1 text-[1.75rem] font-extrabold tracking-[-0.03em] tabular-nums text-[#0F172A]">{caso.impacto.cifra}</p>}
                      <p className="mt-1 text-[0.92rem] font-medium text-slate-700">{caso.impacto.texto}</p>
                    </div>
                    <div className="mt-auto pt-4">
                      {caso.sitio ? (
                        <a href={caso.sitio} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2.5 font-bold text-[#0F172A] underline decoration-slate-300 underline-offset-4 hover:decoration-[#2563EB]">
                          <PuntoVivo /> Visitar sitio en línea <ArrowUpRight size={17} aria-hidden />
                        </a>
                      ) : (
                        <p className="inline-flex min-h-11 items-center gap-2 text-[0.875rem] font-semibold text-slate-500">
                          <Lock size={15} aria-hidden /> Acceso privado para su equipo
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
