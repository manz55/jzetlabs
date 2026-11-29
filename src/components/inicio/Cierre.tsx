import { motion } from "framer-motion";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { Logo } from "@/components/Logo";
import { EMAIL, WA_DIAGNOSTICO, WHATSAPP_DISPLAY } from "@/data/site";
import { AL_VERSE, ENTRADA } from "./movimiento";

const ENLACES = [
  { href: "#demos", texto: "Sistemas en Vivo" },
  { href: "#trabajos", texto: "Proyectos" },
  { href: "#como-trabajamos", texto: "Cómo Trabajamos" },
  { href: "/precios", texto: "Planes" },
  { href: "/web", texto: "Páginas web" },
];

export function Cierre() {
  return (
    <>
      <section id="contacto" aria-labelledby="contacto-titulo" className="px-3 pb-3 sm:px-5 sm:pb-5">
        <motion.div {...AL_VERSE} variants={ENTRADA} className="jz-resplandor relative overflow-hidden rounded-[1.75rem] bg-[#09090B] px-5 py-16 text-center sm:px-10 sm:py-24">
          <h2 id="contacto-titulo" className="mx-auto max-w-3xl text-[2rem] font-extrabold text-white sm:text-[3rem]">
            Revisemos su operación sin costo
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[1.05rem] text-slate-300">
            Cuéntenos cómo trabaja hoy. Le decimos qué conviene sistematizar primero, con alcance, tiempos y precio por escrito.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={WA_DIAGNOSTICO} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde">
              <MessageCircle size={18} aria-hidden /> WhatsApp {WHATSAPP_DISPLAY}
            </a>
            <a href="/precios" className="jz-boton jz-boton-blanco">
              Ver planes y modalidades <ArrowRight size={18} aria-hidden />
            </a>
          </div>
        </motion.div>
      </section>

      <footer>
        <div className="jz-ancho py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <Logo />
            <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 text-[0.875rem] font-semibold text-slate-600">
              {ENLACES.map((enlace) => (
                <a key={enlace.href} href={enlace.href} className="inline-flex min-h-11 items-center hover:text-[#2563EB]">
                  {enlace.texto}
                </a>
              ))}
            </nav>
            <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center gap-2.5 text-[0.875rem] font-semibold text-[#0F172A] hover:text-[#2563EB]">
              <Mail size={17} aria-hidden /> {EMAIL}
            </a>
          </div>
          <p className="mt-6 border-t border-slate-200 pt-6 text-[0.82rem] tabular-nums text-slate-500">© {new Date().getFullYear()} Jzet Labs · Guatemala</p>
        </div>
      </footer>
    </>
  );
}
