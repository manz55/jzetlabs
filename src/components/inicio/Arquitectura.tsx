import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { RUBROS } from "./rubros";

export function Arquitectura() {
  const [activo, setActivo] = useState(0);
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
  const rubro = RUBROS[activo];

  function moverConTeclado(e: KeyboardEvent) {
    const destinos: Record<string, number> = {
      ArrowRight: (activo + 1) % RUBROS.length,
      ArrowLeft: (activo - 1 + RUBROS.length) % RUBROS.length,
      Home: 0,
      End: RUBROS.length - 1,
    };
    if (!(e.key in destinos)) return;
    e.preventDefault();
    setActivo(destinos[e.key]);
    pestanas.current[destinos[e.key]]?.focus();
  }

  return (
    <section id="sistemas" className="border-b border-zinc-200 bg-[#F5F5F4]" aria-labelledby="sistemas-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <div className="max-w-3xl">
          <h2 id="sistemas-titulo" className="text-[2rem] font-bold leading-tight sm:text-[2.75rem]">
            No vendemos plantillas. Resolvemos cuellos de botella reales.
          </h2>
          <p className="mt-4 text-[1.05rem] text-zinc-600">Elija su rubro y vea qué se traba hoy, cómo se conecta la solución y pruébela usted mismo.</p>
        </div>

        <div role="tablist" aria-label="Rubro empresarial" className="mt-9 flex flex-wrap gap-2">
          {RUBROS.map(({ id, nombre, Icono }, i) => (
            <button
              key={id}
              ref={(el) => {
                pestanas.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`pestana-${id}`}
              aria-selected={i === activo}
              aria-controls="panel-rubro"
              tabIndex={i === activo ? 0 : -1}
              onClick={() => setActivo(i)}
              onKeyDown={moverConTeclado}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[0.9rem] font-bold transition-colors ${i === activo ? "border-[#18181B] bg-[#18181B] text-white" : "border-zinc-200 bg-white text-zinc-700 hover:border-[#18181B]"}`}
            >
              <Icono size={17} aria-hidden /> {nombre}
            </button>
          ))}
        </div>

        <div key={rubro.id} id="panel-rubro" role="tabpanel" aria-labelledby={`pestana-${rubro.id}`} className="jz-entra mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <div className="grid lg:grid-cols-12">
            <div className="flex min-w-0 flex-col p-6 sm:p-8 lg:col-span-5">
              <p className="text-[0.75rem] font-bold uppercase tracking-[0.16em] text-[#C2410C]">El problema en la operación</p>
              <h3 className="mt-3 text-[1.6rem] font-bold leading-snug">{rubro.problema}</h3>
              <ul className="mt-5 grid gap-3">
                {rubro.sintomas.map((sintoma) => (
                  <li key={sintoma} className="flex gap-3">
                    <X size={18} aria-hidden className="mt-[0.2rem] shrink-0 text-[#C2410C]" />
                    <span>{sintoma}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-7">
                <a href={rubro.demo.href} className="jz-boton jz-boton-carbon w-full sm:w-auto">
                  {rubro.demo.boton} <ArrowRight size={19} aria-hidden />
                </a>
                {rubro.otrasDemos && (
                  <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[0.87rem]">
                    <span className="text-zinc-500">También:</span>
                    {rubro.otrasDemos.map((otra) => (
                      <a key={otra.href} href={otra.href} className="font-bold text-[#18181B] underline decoration-zinc-300 underline-offset-4 hover:decoration-[#C2410C]">
                        {otra.nombre}
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </div>

            <figure className="min-w-0 border-t border-zinc-200 bg-[#FAFAF9] p-4 sm:p-6 lg:col-span-7 lg:border-l lg:border-t-0">
              <a href={rubro.demo.href} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-[0_24px_48px_-32px_rgba(24,24,27,.45)]">
                <img src={rubro.captura.imagen} alt="" width={1280} height={rubro.captura.alto} loading="lazy" className="block aspect-[16/10] w-full object-cover object-top" />
              </a>
              <figcaption className="mt-3 text-[0.82rem] font-semibold text-zinc-500">{rubro.captura.pie}</figcaption>
            </figure>
          </div>

          <div className="border-t border-zinc-200 px-6 pt-6 sm:px-8">
            <h4 className="text-[0.75rem] font-bold uppercase tracking-[0.16em] text-zinc-500">La arquitectura Jzet Labs: 3 capas conectadas</h4>
          </div>
          <ol className="grid gap-4 p-6 sm:px-8 sm:pb-8 lg:grid-cols-3">
            {rubro.capas.map((capa, i) => (
              <li key={capa.nombre} className={`relative min-w-0 rounded-xl border p-5 ${capa.seConstruyeEnElProyecto ? "border-dashed border-zinc-300" : "border-zinc-200 bg-[#FAFAF9]"}`}>
                <p className="flex items-center gap-2.5 text-[0.82rem] font-bold text-zinc-600">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#18181B] text-[0.8rem] text-white">{i + 1}</span>
                  {capa.nombre}
                </p>
                <h3 className="mt-3 text-[1.2rem] font-bold">{capa.titulo}</h3>
                <ul className="mt-3 grid gap-2 text-[0.92rem]">
                  {capa.funciones.map((funcion) => (
                    <li key={funcion} className="flex gap-2.5">
                      <Check size={17} aria-hidden className={`mt-[0.2rem] shrink-0 ${capa.seConstruyeEnElProyecto ? "text-zinc-400" : "text-[#15803D]"}`} />
                      <span>{funcion}</span>
                    </li>
                  ))}
                </ul>
                {capa.seConstruyeEnElProyecto && <p className="mt-4 text-[0.8rem] font-bold text-[#C2410C]">Se construye en su proyecto</p>}
                {i < 2 && (
                  <span aria-hidden className="absolute -right-[1.05rem] top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-zinc-200 bg-white text-[#18181B] lg:grid">
                    <ArrowRight size={15} />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
