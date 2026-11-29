import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Mail, MessageCircle } from "lucide-react";
import { MarcaViva } from "@/components/marca/MarcaViva";
import { EMAIL, WA_HOLA, WHATSAPP_DISPLAY } from "@/data/site";
import { CierreDirecto } from "./CierreDirecto";
import { Configurador, describirEleccion, type Eleccion } from "./Configurador";
import { ModalLlamada } from "./ModalLlamada";
import { MuestrasEnVivo } from "./MuestrasEnVivo";
import "@/components/inicio/inicio.css";

export default function PaginaPrecios() {
  const [eleccion, setEleccion] = useState<Eleccion>({ plan: "web", modalidad: "unico" });
  const [agendando, setAgendando] = useState(false);
  const agendar = () => setAgendando(true);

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
              <a href="#pruebas" className="hidden min-h-11 items-center text-slate-500 hover:text-[#09090B] sm:inline-flex">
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
            <div className="jz-ancho py-7 sm:py-9">
              <h1 className="text-[1.9rem] font-extrabold leading-[1.12] text-[#09090B] sm:text-[2.6rem]">Arme su proyecto y vea cuánto cuesta</h1>
              <p className="mt-3 text-[1.05rem] font-medium tabular-nums text-slate-600">Desde Q1,500 en pago único o desde Q350 al mes. El precio final, el alcance y la fecha van por escrito.</p>
            </div>
          </section>
          <Configurador eleccion={eleccion} alElegir={setEleccion} alAgendar={agendar} />
          <MuestrasEnVivo />
          <CierreDirecto mensaje={`Hola, Joshua. Quiero platicar sobre: ${describirEleccion(eleccion)}.`} alAgendar={agendar} />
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
            <p className="mt-6 border-t border-zinc-800 pt-5 text-[0.84rem] tabular-nums text-zinc-500">© {new Date().getFullYear()} Jzet Labs, Guatemala</p>
          </div>
        </footer>

        <ModalLlamada abierto={agendando} proyecto={describirEleccion(eleccion)} alCerrar={() => setAgendando(false)} />
      </div>
    </MotionConfig>
  );
}
