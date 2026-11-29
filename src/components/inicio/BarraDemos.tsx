import { ArrowUpRight, Eye, Hammer, PawPrint, ReceiptText, Stethoscope, TreePalm, Truck } from "lucide-react";
import { PuntoVivo } from "./piezas";

const DEMOS = [
  { href: "/demos/medicina/", nombre: "Medicina general", Icono: Stethoscope },
  { href: "/demos/oftalmologia/", nombre: "Oftalmología", Icono: Eye },
  { href: "/demos/distribuidora/", nombre: "Distribuidora", Icono: Truck },
  { href: "/demos/tiempo-compartido/", nombre: "Tiempo compartido", Icono: TreePalm },
  { href: "/demos/ferreteria/", nombre: "Ferretería", Icono: Hammer },
  { href: "/demos/veterinaria/", nombre: "Veterinaria", Icono: PawPrint },
  { href: "/demos/planilla/", nombre: "Planilla", Icono: ReceiptText },
];

export function BarraDemos() {
  return (
    <nav aria-label="Demos en vivo" className="border-t border-slate-200 pt-6">
      <p className="flex items-center gap-2.5 text-[0.82rem] font-bold text-[#0F172A]">
        <PuntoVivo /> Demos en vivo: ábralas y úselas
      </p>
      <ul className="jz-carril -mx-5 mt-3 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-2 pt-1 sm:mx-0 sm:scroll-px-0 sm:px-0 lg:flex-wrap xl:justify-between">
        {DEMOS.map(({ href, nombre, Icono }) => (
          <li key={href} className="shrink-0 snap-start">
            <a href={href} className="jz-brillo group inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 text-[0.82rem] font-semibold text-[#0F172A] hover:-translate-y-1">
              <Icono size={17} aria-hidden className="text-[#2563EB]" />
              {nombre}
              <ArrowUpRight size={15} aria-hidden className="text-slate-400 transition-colors group-hover:text-[#2563EB]" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
