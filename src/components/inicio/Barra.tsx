import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";

const ENLACES = [
  { href: "#sistemas", texto: "Sistemas en Vivo" },
  { href: "#trabajos", texto: "Proyectos Reales" },
  { href: "#ingenieria", texto: "Ingeniería y Proceso" },
  { href: "/precios", texto: "Planes" },
];

export function Barra({ alAgendar }: { alAgendar: () => void }) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-[#FAFAF9]/95 backdrop-blur">
      <div className="jz-ancho flex h-[4.5rem] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Logo />
          <span className="hidden whitespace-nowrap rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[0.72rem] font-semibold text-zinc-600 sm:inline-block lg:hidden xl:inline-block">
            Guatemala · Software &amp; Web
          </span>
        </div>

        <nav aria-label="Principal" className="hidden items-center rounded-full border border-zinc-200 bg-white p-1 lg:flex">
          {ENLACES.map((enlace) => (
            <a key={enlace.href} href={enlace.href} className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.87rem] font-semibold text-zinc-600 transition-colors hover:bg-[#F5F5F4] hover:text-[#18181B]">
              {enlace.texto}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <a href="/precios" className="hidden whitespace-nowrap text-[0.87rem] font-semibold text-[#18181B] underline-offset-4 hover:underline min-[1180px]:inline">
            Planes y Precios
          </a>
          <button type="button" onClick={alAgendar} className="jz-boton jz-boton-chico jz-boton-cobre !hidden sm:!inline-flex">
            Agendar diagnóstico
          </button>
          <button
            type="button"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            className="grid h-11 w-11 place-items-center rounded-lg border border-zinc-300 bg-white text-[#18181B] lg:hidden"
          >
            {menuAbierto ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      {menuAbierto && (
        <nav id="menu-movil" aria-label="Menú" className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-zinc-200 bg-[#FAFAF9] lg:hidden">
          <div className="jz-ancho grid pb-5 pt-2">
            {ENLACES.map((enlace) => (
              <a
                key={enlace.href}
                href={enlace.href}
                onClick={() => setMenuAbierto(false)}
                className="border-b border-zinc-200 py-3.5 font-semibold text-[#18181B]"
              >
                {enlace.href === "/precios" ? "Planes y Precios" : enlace.texto}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuAbierto(false);
                alAgendar();
              }}
              className="jz-boton jz-boton-cobre mt-4"
            >
              Agendar diagnóstico
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
