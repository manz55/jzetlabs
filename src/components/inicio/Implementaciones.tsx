import { useState } from "react";
import { ArrowUpRight, Globe, Lock } from "lucide-react";
import efamicEscritorio from "@/assets/portfolio/efamic-desk.jpg";
import efamicTelefono from "@/assets/portfolio/efamic-mob.jpg";
import asistenciaEscritorio from "@/assets/portfolio/maestros-desk.jpg";
import asistenciaTelefono from "@/assets/portfolio/maestros-mob-grupos.jpg";
import plomeriaEscritorio from "@/assets/portfolio/danny-desk.jpg";
import plomeriaTelefono from "@/assets/portfolio/danny-mob.jpg";
import gomideliEscritorio from "@/assets/portfolio/gomideli-desk.jpg";
import gomideliTelefono from "@/assets/portfolio/gomideli-mob.jpg";

type Categoria = "sistema" | "web";

type Caso = {
  nombre: string;
  categoria: Categoria;
  tipo: string;
  resumen: string;
  escritorio: string;
  telefono: string;
  sitio?: string;
};

const CASOS: Caso[] = [
  {
    nombre: "EFAMIC",
    categoria: "sistema",
    tipo: "Sistema interno · Contratista de mantenimiento y construcción",
    resumen: "El personal marca desde su teléfono y la planilla se genera automáticamente. Antes tomaba de 3 a 5 días armarla.",
    escritorio: efamicEscritorio,
    telefono: efamicTelefono,
  },
  {
    nombre: "Control de Asistencia Infantil",
    categoria: "sistema",
    tipo: "Sistema privado · Ministerio y eventos",
    resumen: "Registro digital en tiempo real por grupos de edad, gafetes numerados y reportes operativos.",
    escritorio: asistenciaEscritorio,
    telefono: asistenciaTelefono,
  },
  {
    nombre: "Plomería Danny",
    categoria: "web",
    tipo: "Web comercial · Servicios 24/7 en Guatemala",
    resumen: "Captación directa de clientes con cotizador, llamadas y WhatsApp, publicada con dominio propio.",
    escritorio: plomeriaEscritorio,
    telefono: plomeriaTelefono,
    sitio: "https://plomeriadanny.com",
  },
  {
    nombre: "GomiDeli",
    categoria: "web",
    tipo: "E-commerce · Catálogo interactivo",
    resumen: "El cliente arma su pedido desde el teléfono y llega al negocio directo por WhatsApp.",
    escritorio: gomideliEscritorio,
    telefono: gomideliTelefono,
    sitio: "https://gomideli-tienda.vercel.app",
  },
];

const FILTROS: { id: "todos" | Categoria; texto: string }[] = [
  { id: "todos", texto: "Todos" },
  { id: "sistema", texto: "Sistemas a medida" },
  { id: "web", texto: "Web Comercial" },
];

export function Implementaciones() {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]["id"]>("todos");
  const visibles = CASOS.filter((caso) => filtro === "todos" || caso.categoria === filtro);

  return (
    <section id="trabajos" className="border-b border-zinc-200" aria-labelledby="trabajos-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="trabajos-titulo" className="text-[2rem] font-bold leading-tight sm:text-[2.75rem]">
              Implementaciones reales en producción
            </h2>
            <p className="mt-4 text-[1.05rem] text-zinc-600">Proyectos desplegados y trabajando, cada uno construido sobre la forma de operar de su dueño.</p>
          </div>
          <div role="group" aria-label="Filtrar implementaciones" className="flex flex-wrap gap-2">
            {FILTROS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filtro === f.id}
                onClick={() => setFiltro(f.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[0.9rem] font-bold transition-colors ${filtro === f.id ? "border-[#18181B] bg-[#18181B] text-white" : "border-zinc-200 bg-white text-zinc-700 hover:border-[#18181B]"}`}
              >
                {f.texto}
                <span className={`text-[0.78rem] ${filtro === f.id ? "text-zinc-300" : "text-zinc-500"}`}>
                  {f.id === "todos" ? CASOS.length : CASOS.filter((c) => c.categoria === f.id).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {visibles.map((caso) => (
            <article key={caso.nombre} className="jz-entra flex min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white">
              <div className="border-b border-zinc-200 bg-[#F5F5F4] p-5 sm:p-7">
                <div className="relative pb-4 pr-[9%]">
                  <img
                    src={caso.escritorio}
                    alt={`${caso.nombre} en computadora`}
                    loading="lazy"
                    className="block aspect-[16/10] w-full rounded-lg border border-zinc-200 bg-white object-cover object-top"
                  />
                  <img
                    src={caso.telefono}
                    alt={`${caso.nombre} en teléfono`}
                    loading="lazy"
                    className="absolute bottom-0 right-0 aspect-[9/18] w-[22%] rounded-[0.9rem] border-4 border-[#18181B] bg-[#18181B] object-cover object-top shadow-[0_18px_30px_-14px_rgba(24,24,27,.55)]"
                  />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[0.82rem] font-bold text-[#C2410C]">{caso.tipo}</p>
                <h3 className="mt-2 text-[1.6rem] font-bold">{caso.nombre}</h3>
                <p className="mt-2 text-zinc-600">{caso.resumen}</p>
                <div className="mt-auto pt-5">
                  {caso.sitio ? (
                    <a href={caso.sitio} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-bold text-[#18181B] underline decoration-zinc-300 underline-offset-4 hover:decoration-[#C2410C]">
                      <Globe size={17} aria-hidden className="text-[#15803D]" /> Visitar sitio en línea <ArrowUpRight size={17} aria-hidden />
                    </a>
                  ) : (
                    <p className="inline-flex min-h-11 items-center gap-2 text-[0.9rem] font-bold text-zinc-500">
                      <Lock size={16} aria-hidden /> Acceso restringido a su equipo
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
