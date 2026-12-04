import { MessageCircle } from "lucide-react";
import { WA_HOLA, WHATSAPP_DISPLAY } from "@/data/site";
import { Comparador } from "./hero/Comparador";

export function Portada() {
  return (
    <section id="inicio" className="border-b border-slate-200">
      <div className="jz-ancho grid items-start gap-12 py-10 sm:py-14 lg:grid-cols-12 lg:gap-10 xl:gap-12">
        <div className="min-w-0 lg:col-span-6 lg:pt-6">
          <p className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-[#1D4ED8]">
            Soy Joshua Zet, desarrollo web y sistemas en Guatemala
          </p>
          <h1 className="mt-5 text-[2.1rem] font-extrabold leading-[1.1] text-[#09090B] sm:text-[3rem] lg:text-[2.6rem] xl:text-[3rem]">
            Deje de perder clientes por contestar tarde en WhatsApp y llevar la agenda en cuaderno
          </h1>
          <p className="mt-5 max-w-xl text-[1.08rem] font-medium leading-relaxed text-slate-600">
            Le entrego su página web con catálogo, calendario, reservas con anticipo y un panel propio, lista para operar. Así su negocio no depende solo de las redes sociales.
          </p>
          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
            <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde w-full sm:w-auto">
              <MessageCircle size={21} aria-hidden /> ¡Escríbeme!
            </a>
            <a href="#pruebas" className="jz-boton jz-boton-blanco w-full !border !border-slate-300 sm:w-auto">
              Explorar las demos
            </a>
          </div>
          <p className="mt-3 text-[0.875rem] tabular-nums text-slate-500">
            {WHATSAPP_DISPLAY}, le respondo yo
          </p>
        </div>
        <div className="min-w-0 lg:col-span-6">
          <Comparador />
        </div>
      </div>
    </section>
  );
}
