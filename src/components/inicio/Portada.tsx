import { motion } from "framer-motion";
import { ArrowDown, MessageCircle } from "lucide-react";
import { WA_HOLA } from "@/data/site";
import { BarraDemos } from "./BarraDemos";
import { FlujoEnVivo } from "./FlujoEnVivo";
import { ENTRADA, ESCALONADO } from "./movimiento";
import { PuntoVivo } from "./piezas";

export function Portada() {
  return (
    <section id="inicio" className="relative -mt-[4.75rem] border-b border-slate-200 pt-[4.75rem]">
      <div aria-hidden className="jz-desvanece absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px]" />
      <motion.div variants={ESCALONADO} initial="oculto" animate="visible" className="jz-ancho relative pb-10 pt-10 sm:pb-12 sm:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-6">
            <motion.p variants={ENTRADA} className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-[0.7rem] font-bold uppercase leading-snug tracking-[0.1em] text-[#0F172A] shadow-sm sm:text-[0.75rem]">
              <PuntoVivo />
              Disponible para nuevos proyectos · Guatemala
            </motion.p>
            <motion.h1 variants={ENTRADA} className="mt-6 text-[2.2rem] font-extrabold leading-[1.1] text-[#09090B] sm:text-[3rem] lg:text-[2.5rem] xl:text-[2.9rem]">
              Deje de operar su empresa en Excel y chats sueltos. <span className="text-[#2563EB]">Construimos el sistema exacto para su operación.</span>
            </motion.h1>
            <motion.p variants={ENTRADA} className="mt-5 max-w-xl text-[1.06rem] leading-relaxed text-slate-600">
              Programamos plataformas web donde sus clientes agendan, piden y pagan, y su equipo controla citas, inventario, cobros y sucursales desde un solo panel.
            </motion.p>
            <motion.div variants={ENTRADA} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#demos" className="jz-boton jz-boton-azul whitespace-nowrap">
                Probar sistemas en vivo <ArrowDown size={18} aria-hidden />
              </a>
              <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-borde whitespace-nowrap">
                <MessageCircle size={18} aria-hidden className="text-[#047857]" /> Hablar por WhatsApp
              </a>
            </motion.div>
          </div>
          <motion.div variants={ENTRADA} className="min-w-0 lg:col-span-6">
            <FlujoEnVivo />
          </motion.div>
        </div>
        <motion.div variants={ENTRADA} className="mt-10 sm:mt-12">
          <BarraDemos />
        </motion.div>
      </motion.div>
    </section>
  );
}
