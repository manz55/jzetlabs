import { useState } from "react";
import { LayoutDashboard, UserRound } from "lucide-react";
import { RUBROS, type RubroId } from "./rubros";
import { Encabezado } from "./piezas";

const TOTAL = RUBROS.reduce((suma, { demos }) => suma + demos.length, 0);

export function Pruebas() {
  const [activo, setActivo] = useState<RubroId>("clinicas");
  const rubro = RUBROS.find(({ id }) => id === activo) ?? RUBROS[0];

  return (
    <section id="pruebas" className="border-b border-slate-200" aria-labelledby="pruebas-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="pruebas-titulo" antetitulo={`${TOTAL} demos por rubro`} titulo="Pruébelo como su cliente y como dueño">
          Elija su tipo de negocio. En cada demo puede pedir o agendar desde la vista del cliente y ver cómo le llega en el panel del dueño.
        </Encabezado>

        <div role="group" aria-label="Rubro de negocio" className="mt-8 flex flex-wrap gap-2">
          {RUBROS.map(({ id, nombre, demos }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === activo}
              onClick={() => setActivo(id)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[0.88rem] font-bold transition-colors ${id === activo ? "border-[#09090B] bg-[#09090B] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-[#09090B] hover:text-[#09090B]"}`}
            >
              {nombre}
              <span className={`text-[0.76rem] tabular-nums ${id === activo ? "text-slate-300" : "text-slate-400"}`}>{demos.length}</span>
            </button>
          ))}
        </div>

        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rubro.demos.map(({ nombre, href, panel, resuelve }) => (
            <li key={href} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h3 className="text-[1.15rem] font-extrabold text-[#09090B]">{nombre}</h3>
              <p className="mt-2 flex-1 text-[0.94rem] font-medium tabular-nums text-slate-600">{resuelve}</p>
              <div className="mt-5 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
                <a href={href} aria-label={`${nombre}: vista del cliente`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-[0.84rem] font-bold text-[#09090B] transition-colors hover:border-[#09090B]">
                  <UserRound size={16} aria-hidden /> Vista del cliente
                </a>
                <a href={`${href}${panel}`} aria-label={`${nombre}: panel del dueño`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#09090B] px-3 text-[0.84rem] font-bold text-white transition-colors hover:bg-[#1D4ED8]">
                  <LayoutDashboard size={16} aria-hidden /> Panel del dueño
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
