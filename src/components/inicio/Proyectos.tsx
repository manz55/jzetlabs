import { useState } from "react";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { motion } from "framer-motion";
import { ArrowUpRight, Lock } from "lucide-react";
import { Selector, type Opcion } from "./Selector";
import { CASOS, type Caso, type Categoria } from "./casos";
import { AL_VERSE, ENTRADA, RESORTE } from "./movimiento";
import { Encabezado } from "./piezas";

type Filtro = "todos" | Categoria;

const cuantos = (filtro: Filtro) => CASOS.filter((caso) => filtro === "todos" || caso.categoria === filtro).length;

const FILTROS: Opcion<Filtro>[] = [
  { id: "todos", nombre: "Todos", cuenta: cuantos("todos") },
  { id: "sistema", nombre: "Sistemas Internos", cuenta: cuantos("sistema") },
  { id: "web", nombre: "Web y Tiendas", cuenta: cuantos("web") },
];

function Proyecto({ caso, invertido }: { caso: Caso; invertido: boolean }) {
  return (
    <motion.div initial="reposo" whileHover="encima" className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white lg:grid-cols-12">
      <div className={`flex min-w-0 flex-col justify-center p-6 sm:p-9 lg:col-span-5 ${invertido ? "lg:order-2" : ""}`}>
        <p className="text-[0.8rem] font-bold text-[#1D4ED8]">{caso.tipo}</p>
        <h3 className="mt-2 text-[1.7rem] font-extrabold">{caso.nombre}</h3>
        <p className="mt-3 text-slate-600">{caso.resumen}</p>
        <div className="mt-6 border-l-2 border-[#059669] pl-4">
          <p className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-slate-500">Resultado</p>
          <p className="mt-1 text-[1.6rem] font-extrabold leading-tight tracking-[-0.03em] tabular-nums text-[#059669]">{caso.resultado.destacado}</p>
          <p className="mt-1 text-[0.92rem] font-medium text-slate-600">{caso.resultado.detalle}</p>
        </div>
        <div className="mt-5">
          {caso.sitio ? (
            <a href={caso.sitio} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-bold text-[#09090B] underline decoration-slate-300 underline-offset-4 hover:decoration-[#1D4ED8]">
              {caso.sitio.replace("https://", "")} <ArrowUpRight size={17} aria-hidden />
            </a>
          ) : (
            <p className="inline-flex min-h-11 items-center gap-2 text-[0.875rem] font-bold text-slate-500">
              <Lock size={15} aria-hidden /> Acceso privado para su equipo
            </p>
          )}
        </div>
      </div>
      <div className={`flex min-w-0 items-center border-t border-slate-200 bg-[#F8FAFC] p-5 sm:p-9 lg:col-span-7 lg:border-t-0 ${invertido ? "lg:order-1 lg:border-r" : "lg:border-l"}`}>
        <div className="relative w-full pb-3 pr-[10%]">
          <img src={caso.escritorio} alt={`${caso.nombre} en computadora`} loading="lazy" className="block aspect-[16/10] w-full rounded-lg border border-slate-200 bg-white object-cover object-top" />
          <motion.img
            variants={{ reposo: { y: 0, boxShadow: "0 0 0 0 rgba(9,9,11,0)" }, encima: { y: -12, boxShadow: "0 18px 0 -10px rgba(9,9,11,0.18), 0 14px 24px -8px rgba(9,9,11,0.45)" } }}
            transition={RESORTE}
            src={caso.telefono}
            alt={`${caso.nombre} en teléfono`}
            loading="lazy"
            className="absolute bottom-0 right-0 aspect-[9/18] w-[23%] rounded-[0.9rem] border-4 border-[#09090B] bg-[#09090B] object-cover object-top"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[0.72rem] font-bold text-slate-700">
            <motion.span
              aria-hidden
              variants={{ reposo: { scale: 1 }, encima: { scale: [1, 1.5, 1], transition: { duration: 1.1, repeat: Infinity, ease: "easeInOut" } } }}
              className="size-2 rounded-full bg-[#059669]"
            />
            En producción
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export function Proyectos() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [lista] = useAutoAnimate<HTMLDivElement>({ duration: 180 });
  const visibles = CASOS.filter((caso) => filtro === "todos" || caso.categoria === filtro);

  return (
    <section id="proyectos" className="border-b border-slate-200 bg-[#F8FAFC]" aria-labelledby="proyectos-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <Encabezado id="proyectos-titulo" antetitulo="Proyectos reales" titulo="Cuatro proyectos en producción">
            Qué problema tenía cada uno, qué construí y qué cambió.
          </Encabezado>
          <div className="w-full lg:w-[34rem] lg:shrink-0">
            <Selector opciones={FILTROS} activa={filtro} alElegir={setFiltro} grupo="filtro-proyectos" etiqueta="Filtrar proyectos" />
          </div>
        </div>

        <div ref={lista} className="mt-10 grid grid-cols-1 gap-6">
          {visibles.map((caso, i) => (
            <article key={caso.nombre} className="min-w-0">
              <motion.div {...AL_VERSE} variants={ENTRADA}>
                <Proyecto caso={caso} invertido={i % 2 === 1} />
              </motion.div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
