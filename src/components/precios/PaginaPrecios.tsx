import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { MarcaViva } from "@/components/marca/MarcaViva";
import { EMAIL, WA_HOLA, WHATSAPP_DISPLAY } from "@/data/site";
import { Cifras } from "./Cifras";
import { ModalLlamada } from "./ModalLlamada";
import { Planes } from "./Planes";
import "@/components/inicio/inicio.css";

export default function PaginaPrecios() {
  const [agendando, setAgendando] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="jz flex flex-col overflow-x-clip">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
          <div className="jz-ancho flex h-[4.5rem] items-center justify-between gap-4">
            <MarcaViva href="/" />
            <nav aria-label="Principal" className="flex items-center gap-5 text-[0.9rem] font-bold">
              <a href="/" className="hidden min-h-11 items-center text-slate-500 hover:text-[#09090B] sm:inline-flex">
                Inicio
              </a>
              <a href="/#pruebas" className="hidden min-h-11 items-center text-slate-500 hover:text-[#09090B] sm:inline-flex">
                Pruebas en vivo
              </a>
              <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-chico jz-boton-tinta">
                <MessageCircle size={16} aria-hidden /> WhatsApp
              </a>
            </nav>
          </div>
        </header>

        <main>
          <section className="border-b border-slate-200">
            <div className="jz-ancho py-12 text-center sm:py-20">
              <h1 className="mx-auto max-w-4xl text-[2.1rem] font-extrabold leading-[1.12] text-[#09090B] sm:text-[3.1rem]">
                Inversión clara para su negocio: pago único o suscripción mensual
              </h1>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde">
                  <MessageCircle size={21} aria-hidden /> Escribirme por WhatsApp
                </a>
                <button type="button" onClick={() => setAgendando(true)} className="jz-boton jz-boton-borde">
                  <Phone size={18} aria-hidden /> Agendar llamada de 15 min
                </button>
              </div>
              <p className="mt-4 text-[0.9rem] tabular-nums text-slate-500">
                {WHATSAPP_DISPLAY}
              </p>
            </div>
          </section>
          <Planes />
          <Cifras />
        </main>

        <footer className="mt-auto bg-[#09090B] text-zinc-300">
          <div className="jz-ancho py-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <MarcaViva claro href="/" />
              <ul className="flex flex-col gap-x-8 text-[0.9rem] font-bold sm:flex-row">
                <li>
                  <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center gap-2.5 hover:text-white">
                    <Mail size={17} aria-hidden /> {EMAIL}
                  </a>
                </li>
                <li>
                  <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2.5 tabular-nums hover:text-white">
                    <MessageCircle size={17} aria-hidden /> {WHATSAPP_DISPLAY}
                  </a>
                </li>
              </ul>
            </div>
            <p className="mt-6 border-t border-zinc-800 pt-5 text-[0.84rem] tabular-nums text-zinc-500">© {new Date().getFullYear()} Jzet Labs · Guatemala</p>
          </div>
        </footer>

        <ModalLlamada abierto={agendando} alCerrar={() => setAgendando(false)} />
      </div>
    </MotionConfig>
  );
}
