import { useState } from "react";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { ArrowUpRight } from "lucide-react";
import { Selector, type Opcion } from "@/components/inicio/Selector";
import { GRUPOS_DEMOS, type CategoriaDemo } from "@/data/demos";

type Filtro = "todas" | CategoriaDemo;

const ORDEN: CategoriaDemo[] = ["sistema", "tienda", "sitio"];

const MUESTRAS = GRUPOS_DEMOS.flatMap(({ categoria, demos }) => demos.map((demo) => ({ ...demo, categoria }))).sort((a, b) => ORDEN.indexOf(a.categoria) - ORDEN.indexOf(b.categoria));

const NOMBRES: Record<Filtro, string> = {
  todas: "Todas",
  sistema: "Sistemas con Panel",
  tienda: "Tiendas en Línea",
  sitio: "Sitios Comerciales",
};

const delFiltro = (filtro: Filtro) => MUESTRAS.filter(({ categoria }) => filtro === "todas" || categoria === filtro);

const FILTROS: Opcion<Filtro>[] = (["todas", ...ORDEN] as Filtro[]).map((id) => ({ id, nombre: NOMBRES[id], cuenta: delFiltro(id).length }));

export function MuestrasEnVivo() {
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [lista] = useAutoAnimate({ duration: 180 });

  return (
    <section id="pruebas" aria-labelledby="pruebas-titulo" className="border-b border-slate-200">
      <div className="jz-ancho py-14 sm:py-20">
        <h2 id="pruebas-titulo" className="text-[2rem] font-extrabold leading-tight sm:text-[2.6rem]">
          Pruebe antes de escribirme
        </h2>
        <p className="mt-3 max-w-2xl font-medium tabular-nums text-slate-600">{MUESTRAS.length} muestras en vivo. Entre, toque botones y vea cómo funcionaría su negocio.</p>
        <div className="mt-7 max-w-3xl">
          <Selector opciones={FILTROS} activa={filtro} alElegir={setFiltro} grupo="filtro-muestras" etiqueta="Filtrar muestras" columnas="grid-cols-2 sm:grid-cols-4" />
        </div>
        <ul ref={lista} className="mt-7 grid border-t border-slate-200 md:grid-cols-2 md:gap-x-10">
          {delFiltro(filtro).map(({ nombre, href, para, categoria }) => (
            <li key={href} className="min-w-0 border-b border-slate-200">
              <a href={href} className="group flex h-full min-w-0 items-center gap-4 py-4">
                <span className="min-w-0 flex-1">
                  <span className="block text-[1.05rem] font-extrabold leading-snug text-[#09090B] group-hover:text-[#1D4ED8]">{nombre}</span>
                  <span className="mt-0.5 block text-[0.87rem] leading-snug text-slate-500">{para}</span>
                  <span className="mt-1.5 block text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[#1D4ED8]">{NOMBRES[categoria]}</span>
                </span>
                <span className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 text-[0.84rem] font-bold text-[#09090B] transition-colors group-hover:border-[#09090B] group-hover:bg-[#09090B] group-hover:text-white">
                  Probar <ArrowUpRight size={15} aria-hidden />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
