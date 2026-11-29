import { ArrowDown, ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { WA_HOLA } from "@/data/site";

const CAMBIOS = [
  { hoy: "Citas y pedidos perdidos entre chats", despues: "Sus clientes agendan y piden solos" },
  { hoy: "Inventario y cobros en varios Excel", despues: "Existencias y saldos al día en un panel" },
  { hoy: "Un cuaderno distinto en cada sucursal", despues: "Todas las sedes en la misma pantalla" },
];

const DEMOS_RAPIDAS = [
  { href: "/demos/medicina/", nombre: "Medicina general" },
  { href: "/demos/oftalmologia/", nombre: "Oftalmología y óptica" },
  { href: "/demos/distribuidora/", nombre: "Distribuidora" },
  { href: "/demos/tiempo-compartido/", nombre: "Tiempo compartido" },
  { href: "/demos/ferreteria/", nombre: "Ferretería" },
  { href: "/demos/veterinaria/", nombre: "Veterinaria" },
];

export function Portada() {
  return (
    <section id="inicio" className="border-b border-zinc-200">
      <div className="jz-ancho py-12 sm:py-16">
        <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-[#C2410C] sm:text-[0.8rem]">
          Ingeniería web &amp; sistemas operativos a la medida
        </p>
        <h1 className="mt-5 max-w-6xl text-4xl font-bold leading-[1.1] tracking-tight text-[#18181B] sm:text-6xl sm:leading-[1.08]">
          Deje de operar su empresa en Excel y chats sueltos. Construimos el sistema exacto que su negocio necesita.
        </h1>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <p className="max-w-2xl text-[1.08rem] leading-relaxed text-zinc-600 sm:text-[1.18rem]">
              Diseñamos y programamos plataformas web donde sus clientes agendan, cotizan o compran solos, mientras su equipo controla inventarios, citas, cobros y sucursales desde un solo panel.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#sistemas" className="jz-boton jz-boton-cobre">
                Probar sistemas en vivo <ArrowDown size={19} aria-hidden />
              </a>
              <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-borde">
                <MessageCircle size={19} aria-hidden className="text-[#15803D]" /> Hablar por WhatsApp
              </a>
            </div>
          </div>

          <dl className="min-w-0 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white lg:col-span-5">
            {CAMBIOS.map((cambio) => (
              <div key={cambio.hoy} className="px-5 py-4 sm:px-6">
                <dt className="text-[0.85rem] text-zinc-500 line-through decoration-zinc-300">{cambio.hoy}</dt>
                <dd className="mt-1 flex items-start gap-2.5 font-bold text-[#18181B]">
                  <ArrowRight size={18} aria-hidden className="mt-[0.2rem] shrink-0 text-[#15803D]" />
                  {cambio.despues}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <nav aria-label="Demos en vivo" className="mt-10 flex flex-col gap-3 border-t border-zinc-200 pt-6 lg:flex-row lg:items-center lg:gap-5">
          <p className="shrink-0 text-[0.85rem] font-bold text-[#18181B]">Pruébelos ahora</p>
          <ul className="flex flex-wrap gap-2">
            {DEMOS_RAPIDAS.map((demo) => (
              <li key={demo.href}>
                <a href={demo.href} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 text-[0.87rem] font-semibold text-zinc-700 transition-colors hover:border-[#18181B] hover:text-[#18181B]">
                  {demo.nombre} <ArrowUpRight size={15} aria-hidden className="text-[#C2410C]" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
