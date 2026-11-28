import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Building2, Calculator, LayoutDashboard, Menu, ShieldCheck, UserRound, X } from "lucide-react";
import { SECCIONES, TEMA } from "./datos";

export type Vista = "solucion" | "portal" | "panel";

const VISTAS: { id: Vista; nombre: string; corto: string; icono: typeof Calculator }[] = [
  { id: "solucion", nombre: "Solución y Simulador", corto: "Simulador", icono: Calculator },
  { id: "portal", nombre: "Portal Colaborador", corto: "Colaborador", icono: UserRound },
  { id: "panel", nombre: "Panel Planilla", corto: "Planilla", icono: LayoutDashboard },
];

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-left">
      <span aria-hidden className="flex h-7 w-7 shrink-0 flex-col justify-center gap-1 rounded-lg bg-[#0F766E] px-1.5">
        <span className="block h-1 w-3 rounded-full bg-white" />
        <span className="ml-auto block h-1 w-3 rounded-full bg-white" />
      </span>
      <span className="min-w-0 leading-none">
        <span className={`block text-[1.2rem] font-extrabold tracking-tight ${claro ? "text-white" : "text-[#0F172A]"}`}>
          CLAVE
        </span>
        <span
          className={`mt-1 block whitespace-nowrap text-[0.54rem] font-bold uppercase tracking-[0.16em] ${
            claro ? "text-slate-400" : "text-slate-500"
          }`}
        >
          PLANILLA &amp; RR.HH. GUATEMALA
        </span>
      </span>
    </span>
  );
}

export function Foto({ src, alt, className = "", prioridad = false }: { src: string; alt: string; className?: string; prioridad?: boolean }) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div role="img" aria-label={alt} className={`flex items-center justify-center bg-[#F1F5F9] text-slate-400 ${className}`}>
        <Building2 size={28} aria-hidden />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={prioridad ? "eager" : "lazy"}
      onError={() => setError(true)}
      className={`block w-full bg-[#F1F5F9] object-cover ${className}`}
    />
  );
}

export function Dialogo({
  titulo,
  detalle,
  alCerrar,
  ancho = "34rem",
  children,
}: {
  titulo: string;
  detalle?: string;
  alCerrar: () => void;
  ancho?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (dialogo && !dialogo.open) dialogo.showModal();
    return () => dialogo?.close();
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      onCancel={(e) => {
        e.preventDefault();
        alCerrar();
      }}
      onClick={(e) => {
        if (e.target === ref.current) alCerrar();
      }}
      className="cn-dialogo"
      style={{ ...TEMA, "--cn-ancho": ancho } as typeof TEMA}
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id={idTitulo} className="text-xl font-extrabold">
              {titulo}
            </h2>
            {detalle && <p className="mt-1 text-sm text-slate-500">{detalle}</p>}
          </div>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar"
            className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-[#F1F5F9] hover:text-[#0F172A]"
          >
            <X size={19} aria-hidden />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}

function Selector({ vista, alVista }: { vista: Vista; alVista: (v: Vista) => void }) {
  return (
    <nav aria-label="Vistas del sistema" className="flex w-full items-center gap-1 rounded-full border border-slate-200 bg-[#F1F5F9] p-1 lg:w-auto">
      {VISTAS.map(({ id, nombre, corto, icono: Icono }) => {
        const activa = vista === id;
        return (
          <button
            key={id}
            type="button"
            aria-current={activa ? "page" : undefined}
            aria-label={nombre}
            onClick={() => alVista(id)}
            className={`inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[0.78rem] font-bold transition lg:flex-none lg:px-3.5 lg:text-[0.8rem] ${
              activa ? "bg-[#0F172A] text-white shadow-sm" : "text-slate-600 hover:bg-white hover:text-[#0F172A]"
            }`}
          >
            <Icono size={14} aria-hidden className="shrink-0 max-[23rem]:hidden" />
            <span className="sm:hidden">{corto}</span>
            <span className="hidden sm:inline">{nombre}</span>
          </button>
        );
      })}
    </nav>
  );
}

function Cumplimiento({ className = "" }: { className?: string }) {
  return (
    <span
      className={`items-center gap-1.5 whitespace-nowrap rounded-full border border-[#0F766E]/25 bg-[#0F766E]/8 px-3 py-1.5 text-[0.72rem] font-bold text-[#0F766E] ${className}`}
    >
      <ShieldCheck size={14} aria-hidden />
      Cumplimiento IGSS · Código de Trabajo GT
    </span>
  );
}

export function Nav({
  vista,
  alVista,
  alSeccion,
  alSolicitar,
}: {
  vista: Vista;
  alVista: (v: Vista) => void;
  alSeccion: (id: string) => void;
  alSolicitar: () => void;
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const esPortada = vista === "solucion";

  useEffect(() => {
    setMenuAbierto(false);
  }, [vista]);

  useEffect(() => {
    if (!menuAbierto) return;
    const alTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuAbierto(false);
    };
    addEventListener("keydown", alTecla);
    return () => removeEventListener("keydown", alTecla);
  }, [menuAbierto]);

  const enlaces = SECCIONES.map((s) => (
    <a
      key={s.id}
      href={`#${s.id}`}
      onClick={(e) => {
        e.preventDefault();
        setMenuAbierto(false);
        alSeccion(s.id);
      }}
      className="flex min-h-10 items-center whitespace-nowrap rounded-lg px-2.5 text-[0.82rem] font-semibold text-slate-600 transition hover:text-[#0F766E]"
    >
      {s.nombre}
    </a>
  ));

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <button type="button" onClick={() => alVista("solucion")} aria-label="CLAVE NÓMINA, ir a la solución" className="shrink-0 justify-self-start">
          <Logo />
        </button>

        <div className="hidden lg:block">
          <Selector vista={vista} alVista={alVista} />
        </div>

        <div className="flex min-w-0 items-center justify-end gap-1.5 justify-self-end">
          {esPortada ? (
            <>
              <button type="button" onClick={alSolicitar} className="cn-boton cn-primario whitespace-nowrap max-sm:hidden">
                Solicitar demo
              </button>
              <button
                type="button"
                aria-expanded={menuAbierto}
                aria-controls="menu-planilla"
                aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
                onClick={() => setMenuAbierto((v) => !v)}
                className="grid size-10 place-items-center rounded-lg border border-slate-200 bg-white lg:hidden"
              >
                {menuAbierto ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
              </button>
            </>
          ) : (
            <>
              <Cumplimiento className="hidden min-[80rem]:inline-flex" />
              <span className="inline-flex items-center gap-1 rounded-full border border-[#0F766E]/25 px-2.5 py-1 text-[0.68rem] font-bold text-[#0F766E] lg:hidden">
                <ShieldCheck size={13} aria-hidden />
                IGSS · CT GT
              </span>
            </>
          )}
        </div>
      </div>

      <div className="px-3 pb-2.5 lg:hidden">
        <Selector vista={vista} alVista={alVista} />
      </div>

      {esPortada ? (
        <nav aria-label="Secciones de la portada" className="hidden border-t border-slate-100 lg:block">
          <div className="mx-auto flex max-w-[90rem] justify-end gap-4 px-3.5">{enlaces}</div>
        </nav>
      ) : (
        <div className="hidden justify-center border-t border-slate-100 py-1.5 lg:flex min-[80rem]:hidden">
          <Cumplimiento className="inline-flex" />
        </div>
      )}

      {esPortada && menuAbierto && (
        <div id="menu-planilla" className="absolute inset-x-0 top-full border-b border-slate-200 bg-white px-4 py-4 shadow-xl lg:hidden">
          <nav aria-label="Secciones de la portada" className="mx-auto grid max-w-md">
            {enlaces}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMenuAbierto(false);
              alSolicitar();
            }}
            className="cn-boton cn-primario mx-auto mt-3 flex w-full max-w-md"
          >
            Solicitar demo
          </button>
        </div>
      )}
    </header>
  );
}

export function Pie() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 print:hidden">
      <div className="mx-auto max-w-[90rem] px-5 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Logo claro />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              Planilla, boletas de pago, vacaciones y prestaciones para empresas en Guatemala.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Cálculos incluidos</h2>
            <ul className="mt-3 grid gap-2 text-sm text-slate-400">
              <li>Cuotas IGSS laboral y patronal, IRTRA e INTECAP</li>
              <li>Bonificación Incentivo y horas extraordinarias</li>
              <li>Provisión de Aguinaldo y Bono 14</li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">Pago de planilla</h2>
            <ul className="mt-3 grid gap-2 text-sm text-slate-400">
              <li>Banco Industrial (BI)</li>
              <li>BAC Credomatic</li>
              <li>Banco G&amp;T Continental</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-6 text-sm text-slate-400">
          <p>© {new Date().getFullYear()} CLAVE NÓMINA</p>
          <p>
            Sitio desarrollado por{" "}
            <a href="/" className="font-bold text-white underline underline-offset-4 hover:text-[#5EEAD4]">
              Jzet Labs
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
