import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, MessageCircle, X } from "lucide-react";
import { MarcaViva } from "@/components/marca/MarcaViva";
import { WA_HOLA } from "@/data/site";
import { ENLACES_PORTADA, type Enlace } from "./enlaces";

function useSeccionVisible() {
  const [seccion, setSeccion] = useState("");

  useEffect(() => {
    const medir = () => {
      const linea = window.innerHeight * 0.4;
      const actual = [...document.querySelectorAll<HTMLElement>("main section[id]")].find((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        return top <= linea && bottom > linea;
      });
      setSeccion(actual ? `#${actual.id}` : "");
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, []);

  return seccion;
}

export function Barra({ enlaces = ENLACES_PORTADA, inicio }: { enlaces?: Enlace[]; inicio?: string }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const seccion = useSeccionVisible();

  return (
    <motion.header layoutRoot className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="jz-ancho flex h-[4.5rem] items-center justify-between gap-4">
        <MarcaViva href={inicio} />

        <nav aria-label="Principal" className="hidden h-full items-stretch gap-1 lg:flex">
          {enlaces.map((enlace) => (
            <a
              key={enlace.href}
              href={enlace.href}
              aria-current={seccion === enlace.href ? "location" : undefined}
              className={`relative flex items-center whitespace-nowrap px-3 text-[0.9rem] font-bold transition-colors ${seccion === enlace.href ? "text-[#09090B]" : "text-slate-500 hover:text-[#09090B]"}`}
            >
              {enlace.texto}
              {seccion === enlace.href && <motion.span layoutId="seccion-activa" aria-hidden className="absolute inset-x-3 -bottom-px h-0.5 bg-[#1D4ED8]" />}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-chico jz-boton-verde">
            <MessageCircle size={16} aria-hidden /> WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 bg-white text-[#09090B] lg:hidden"
          >
            {menuAbierto ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {menuAbierto && (
          <motion.nav
            id="menu-movil"
            aria-label="Menú"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.12 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-y border-slate-200 bg-white lg:hidden"
          >
            <div className="jz-ancho grid pb-5 pt-1">
              {enlaces.map((enlace) => (
                <a key={enlace.href} href={enlace.href} onClick={() => setMenuAbierto(false)} className="border-b border-slate-100 py-3.5 font-bold text-[#09090B]">
                  {enlace.texto}
                </a>
              ))}
              <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" onClick={() => setMenuAbierto(false)} className="jz-boton jz-boton-verde mt-4">
                <MessageCircle size={18} aria-hidden /> Hablar por WhatsApp
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
