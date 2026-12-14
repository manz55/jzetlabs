import { LayoutDashboard, LogOut, Radar, Smartphone, type LucideIcon } from "lucide-react";
import { whatsappLink } from "@/data/site";
import { SECCIONES } from "./catalogo";
import { Contador, Inicial, Logo } from "./Piezas";

export type Vista = "portada" | "tecnico" | "admin";

const VISTAS: { id: Vista; nombre: string; corto: string; Icono: LucideIcon }[] = [
  { id: "portada", nombre: "El sistema", corto: "Sistema", Icono: Radar },
  { id: "tecnico", nombre: "App del técnico", corto: "Técnico", Icono: Smartphone },
  { id: "admin", nombre: "Administración", corto: "Admin", Icono: LayoutDashboard },
];

function Selector({ vista, alVista, cuentas }: { vista: Vista; alVista: (v: Vista) => void; cuentas: Record<Vista, number> }) {
  return (
    <nav aria-label="Vistas del sistema" className="flex w-full items-center gap-1 rounded-full border border-slate-200 bg-slate-100 p-1.5 lg:w-auto">
      {VISTAS.map(({ id, nombre, corto, Icono }) => {
        const activa = vista === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={activa ? "page" : undefined}
            onClick={() => alVista(id)}
            className={`inline-flex min-h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-[0.8rem] font-bold transition lg:flex-none lg:px-4 ${
              activa ? "bg-[#0E1A2B] text-white shadow-sm" : "text-slate-600 hover:bg-white hover:text-[#0E1A2B]"
            }`}
          >
            <Icono size={16} strokeWidth={1.5} aria-hidden className="shrink-0 max-[23rem]:hidden" />
            <span className="sm:hidden">{corto}</span>
            <span className="hidden sm:inline">{nombre}</span>
            <Contador valor={cuentas[id]} claro={activa} />
          </button>
        );
      })}
    </nav>
  );
}

export function Cabecera({
  vista,
  alVista,
  alSeccion,
  cuentas,
  usuario,
  alSalir,
}: {
  vista: Vista;
  alVista: (v: Vista) => void;
  alSeccion: (id: string) => void;
  cuentas: Record<Vista, number>;
  usuario: string | null;
  alSalir: () => void;
}) {
  const esPortada = vista === "portada";

  const enlaces = SECCIONES.map((s) => (
    <a
      key={s.id}
      href={`#${s.id}`}
      onClick={(e) => {
        e.preventDefault();
        alSeccion(s.id);
      }}
      className="flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[0.82rem] font-semibold text-slate-600 transition hover:text-[#1D4ED8]"
    >
      {s.nombre}
    </a>
  ));

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <button type="button" onClick={() => alVista("portada")} aria-label="RONDA, ir al sistema" className="shrink-0 justify-self-start">
          <Logo />
        </button>

        <div className="hidden lg:block">
          <Selector vista={vista} alVista={alVista} cuentas={cuentas} />
        </div>

        <div className="flex min-w-0 items-center justify-end gap-2 justify-self-end">
          {esPortada ? (
            <a
              href={whatsappLink("Hola, Joshua. Vi la demo de control de personal técnico y quiero un sistema así para mi empresa.")}
              target="_blank"
              rel="noopener noreferrer"
              className="rn-boton rn-primario !min-h-10 whitespace-nowrap"
            >
              ¡Escríbeme!
            </a>
          ) : (
            usuario && (
              <>
                <span className="hidden min-w-0 items-center gap-2 sm:flex">
                  <Inicial nombre={usuario} tamano="size-8" />
                  <span className="truncate text-[0.82rem] font-bold">{usuario}</span>
                </span>
                <button type="button" onClick={alSalir} className="rn-boton rn-borde !min-h-10 !px-3.5">
                  <LogOut size={16} strokeWidth={1.5} aria-hidden />
                  Cerrar sesión
                </button>
              </>
            )
          )}
        </div>
      </div>

      <div className="px-3 pb-2.5 lg:hidden">
        <Selector vista={vista} alVista={alVista} cuentas={cuentas} />
      </div>

      {esPortada && (
        <nav aria-label="Secciones de la portada" className="border-t border-slate-100">
          <div className="mx-auto flex max-w-[90rem] gap-1 overflow-x-auto px-3 lg:justify-center">{enlaces}</div>
        </nav>
      )}
    </header>
  );
}
