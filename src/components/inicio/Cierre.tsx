import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Asomo } from "@/components/marca/Asomo";
import { WA_HOLA } from "@/data/site";
import { AL_VERSE, ENTRADA } from "./movimiento";

export function Cierre() {
  return (
    <section aria-labelledby="cierre-titulo">
      <div className="jz-ancho pb-16 pt-12 sm:pb-24">
        <motion.div {...AL_VERSE} variants={ENTRADA} className="relative">
          <Asomo />
          <div className="flex flex-col gap-7 rounded-2xl bg-[#09090B] p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 id="cierre-titulo" className="text-[1.75rem] font-extrabold leading-tight text-white sm:text-[2.2rem]">
                Cuénteme cómo trabaja hoy
              </h2>
              <p className="mt-3 text-slate-300">Le digo qué conviene sistematizar primero y cuánto cuesta, por escrito.</p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde">
                <MessageCircle size={21} aria-hidden /> Hablar por WhatsApp
              </a>
              <a href="/precios/" className="jz-boton jz-boton-blanco">
                Ver precios <ArrowRight size={18} aria-hidden />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
