import { motion } from "framer-motion";
import { ArrowDown, MessageCircle } from "lucide-react";
import { WA_HOLA, WHATSAPP_DISPLAY } from "@/data/site";
import { Simulador } from "./hero/Simulador";
import { ENTRADA, ESCALONADO } from "./movimiento";

export function Portada() {
  return (
    <section id="inicio" className="border-b border-slate-200">
      <motion.div variants={ESCALONADO} initial="oculto" animate="visible" className="jz-ancho grid items-start gap-12 py-10 sm:py-14 lg:grid-cols-12 lg:gap-10 xl:gap-12">
        <div className="min-w-0 lg:col-span-6 lg:pt-6">
          <motion.p variants={ENTRADA} className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-[#1D4ED8]">
            Desarrollo web y sistemas a la medida · Guatemala
          </motion.p>
          <motion.h1 variants={ENTRADA} className="mt-5 text-[1.9rem] font-extrabold leading-[1.12] text-[#09090B] sm:text-[2.9rem] lg:text-[2.35rem] xl:text-[2.55rem]">
            Soy Joshua Zet. Hago páginas web y sistemas internos para que empresas en Guatemala vendan más y dejen de llevar todo en Excel y WhatsApp.
          </motion.h1>
          <motion.p variants={ENTRADA} className="mt-5 max-w-xl text-[1.08rem] font-medium leading-relaxed text-slate-600">
            Su cliente pide o agenda solo, usted lo recibe ordenado y su caja cuadra sin volver a digitar.
          </motion.p>
          <motion.div variants={ENTRADA} className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
            <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde w-full sm:w-auto">
              <MessageCircle size={21} aria-hidden /> Hablar por WhatsApp
            </a>
            <a href="#proyectos" className="inline-flex min-h-11 items-center gap-2 font-bold text-[#09090B] underline decoration-slate-300 underline-offset-4 hover:decoration-[#1D4ED8]">
              Ver los 4 proyectos en vivo <ArrowDown size={17} aria-hidden />
            </a>
          </motion.div>
          <motion.p variants={ENTRADA} className="mt-3 text-[0.875rem] tabular-nums text-slate-500">
            {WHATSAPP_DISPLAY} · Le respondo yo
          </motion.p>
        </div>
        <motion.div variants={ENTRADA} className="min-w-0 lg:col-span-6">
          <Simulador />
        </motion.div>
      </motion.div>
    </section>
  );
}
