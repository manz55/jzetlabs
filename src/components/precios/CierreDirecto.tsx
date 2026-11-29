import { Mail, MessageCircle, Phone } from "lucide-react";
import { EMAIL, WHATSAPP_DISPLAY, whatsappLink } from "@/data/site";

export function CierreDirecto({ mensaje, alAgendar }: { mensaje: string; alAgendar: () => void }) {
  return (
    <section aria-labelledby="cierre-titulo">
      <div className="jz-ancho py-14 sm:py-20">
        <h2 id="cierre-titulo" className="max-w-2xl text-[2rem] font-extrabold leading-tight sm:text-[2.6rem]">
          Escríbame y le respondo yo
        </h2>
        <div className="mt-8 grid border-y border-slate-200 md:grid-cols-2 md:divide-x md:divide-slate-200">
          <a href={whatsappLink(mensaje)} target="_blank" rel="noopener noreferrer" className="group flex min-w-0 flex-col gap-1 border-b border-slate-200 py-6 md:border-b-0 md:pr-8">
            <span className="inline-flex items-center gap-2 text-[0.84rem] font-bold text-slate-500">
              <MessageCircle size={16} aria-hidden /> WhatsApp
            </span>
            <span className="text-[1.9rem] font-extrabold leading-tight tracking-[-0.03em] tabular-nums text-[#09090B] group-hover:text-[#047857] sm:text-[2.5rem]">{WHATSAPP_DISPLAY}</span>
          </a>
          <a href={`mailto:${EMAIL}`} className="group flex min-w-0 flex-col gap-1 py-6 md:pl-8">
            <span className="inline-flex items-center gap-2 text-[0.84rem] font-bold text-slate-500">
              <Mail size={16} aria-hidden /> Correo
            </span>
            <span className="break-words text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em] text-[#09090B] group-hover:text-[#1D4ED8] sm:text-[2.1rem]">{EMAIL}</span>
          </a>
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a href={whatsappLink(mensaje)} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde">
            <MessageCircle size={21} aria-hidden /> Escribirme por WhatsApp
          </a>
          <button type="button" onClick={alAgendar} className="jz-boton jz-boton-borde">
            <Phone size={18} aria-hidden /> Agendar llamada de 15 min
          </button>
        </div>
      </div>
    </section>
  );
}
