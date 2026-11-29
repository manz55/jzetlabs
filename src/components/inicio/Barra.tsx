import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";

const ENLACES = [
  { href: "#demos", texto: "Sistemas en Vivo" },
  { href: "#trabajos", texto: "Proyectos" },
  { href: "#como-trabajamos", texto: "Cómo Trabajamos" },
  { href: "/precios", texto: "Planes" },
];

function useSeccionVisible() {
  const [seccion, setSeccion] = useState("");

  useEffect(() => {
    const medir = () => {
      const linea = window.innerHeight * 0.4;
      const actual = [...document.querySelectorAll<HTMLElement>("main section[id], section#contacto")].find((el) => {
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

export function Barra({ alAgendar }: { alAgendar: () => void }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const seccion = useSeccionVisible();

  return (
    <header className="sticky top-3 z-40 mt-3 px-3 sm:px-5">
      <motion.div layoutRoot className="relative mx-auto max-w-6xl rounded-2xl border border-slate-200/80 bg-white/80 shadow-sm backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-4 pl-4 pr-2.5 sm:pl-5">
          <Logo />

          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {ENLACES.map((enlace) => (
              <a
                key={enlace.href}
                href={enlace.href}
                aria-current={seccion === enlace.href ? "location" : undefined}
                className={`relative whitespace-nowrap rounded-lg px-3.5 py-2 text-[0.875rem] font-semibold transition-colors ${seccion === enlace.href ? "text-[#0F172A]" : "text-slate-600 hover:text-[#0F172A]"}`}
              >
                {seccion === enlace.href && <motion.span layoutId="seccion-activa" aria-hidden className="absolute inset-0 rounded-lg bg-slate-100" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <span className="relative">{enlace.texto}</span>
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={alAgendar} className="jz-boton jz-boton-chico jz-boton-obsidiana !hidden sm:!inline-flex">
              Agendar diagnóstico
            </button>
            <button
              type="button"
              onClick={() => setMenuAbierto((abierto) => !abierto)}
              aria-expanded={menuAbierto}
              aria-controls="menu-movil"
              aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
              className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-[#0F172A] lg:hidden"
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
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg lg:hidden"
            >
              <div className="grid max-h-[calc(100dvh-7rem)] overflow-y-auto px-4 pb-4 pt-1">
                {ENLACES.map((enlace) => (
                  <a key={enlace.href} href={enlace.href} onClick={() => setMenuAbierto(false)} className="border-b border-slate-100 py-3.5 font-semibold text-[#0F172A]">
                    {enlace.texto}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMenuAbierto(false);
                    alAgendar();
                  }}
                  className="jz-boton jz-boton-obsidiana mt-4"
                >
                  Agendar diagnóstico
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  );
}
