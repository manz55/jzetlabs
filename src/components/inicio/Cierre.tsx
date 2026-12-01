import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Asomo } from "@/components/marca/Asomo";
import { AL_VERSE, ENTRADA } from "./movimiento";
import { Pase } from "./Pase";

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
              <a href="/precios/" className="jz-boton jz-boton-blanco mt-7">
                Ver precios <ArrowRight size={18} aria-hidden />
              </a>
            </div>
            <div className="shrink-0">
              <Pase />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
