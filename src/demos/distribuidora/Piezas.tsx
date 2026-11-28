import { useEffect, useRef, useState } from "react";
import { MapPin, Menu, Package, ShoppingCart, Store, Truck, X } from "lucide-react";
import { qz, SECCIONES } from "./datos";

export type Vista = "catalogo" | "portal" | "bodega";

const VISTAS: { id: Vista; nombre: string; icono: typeof Package }[] = [
  { id: "catalogo", nombre: "Catálogo Mayorista", icono: Package },
  { id: "portal", nombre: "Portal de Tiendas", icono: Store },
  { id: "bodega", nombre: "Panel Bodega y Rutas", icono: Truck },
];

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 text-left">
      <span
        aria-hidden
        className={`flex h-7 w-7 shrink-0 flex-col justify-between rounded-lg p-1.5 ${
          claro ? "bg-[#D97706]" : "bg-[#1E3A8A]"
        }`}
      >
        <span className="ml-auto block h-1.5 w-3 rounded-[2px] bg-white" />
        <span className="mr-auto block h-2 w-3.5 rounded-[2px] bg-white/95" />
      </span>
      <span className="min-w-0 leading-none">
        <span
          className={`block text-[1.05rem] font-extrabold tracking-tight sm:text-[1.15rem] ${
            claro ? "text-white" : "text-[#0F172A]"
          }`}
        >
          EL PROGRESO
        </span>
        <span
          className={`mt-1 block truncate text-[0.6rem] font-bold uppercase tracking-[0.16em] ${
            claro ? "text-slate-400" : "text-slate-500 max-sm:hidden"
          }`}
        >
          ABASTECIMIENTO MAYORISTA · GUATEMALA
        </span>
      </span>
    </span>
  );
}

export function Foto({
  src,
  alt,
  className = "",
  prioridad = false,
}: {
  src: string;
  alt: string;
  className?: string;
  prioridad?: boolean;
}) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#F1F5F9] text-slate-400 ${className}`}
      >
        <Package size={28} aria-hidden />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={prioridad ? "eager" : "lazy"}
      decoding={prioridad ? "sync" : "async"}
      onError={() => setError(true)}
      className={`block w-full bg-[#F1F5F9] object-cover ${className}`}
    />
  );
}

export function Nav({
  vista,
  cajasPedido,
  totalPedido,
  alVista,
  alSeccion,
  alAbrirPedido,
}: {
  vista: Vista;
  cajasPedido: number;
  totalPedido: number;
  alVista: (v: Vista) => void;
  alSeccion: (id: string) => void;
  alAbrirPedido: () => void;
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const botonMenuRef = useRef<HTMLButtonElement>(null);
  const esPortada = vista === "catalogo";

  useEffect(() => {
    setMenuAbierto(false);
  }, [vista]);

  useEffect(() => {
    if (!menuAbierto) return;
    const alTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuAbierto(false);
        botonMenuRef.current?.focus();
      }
    };
    const alClicFuera = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenuAbierto(false);
    };
    addEventListener("keydown", alTecla);
    addEventListener("pointerdown", alClicFuera);
    return () => {
      removeEventListener("keydown", alTecla);
      removeEventListener("pointerdown", alClicFuera);
    };
  }, [menuAbierto]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-slate-200 bg-[#FAFAFA]/95 backdrop-blur print:hidden"
    >
      <div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <button
          type="button"
          onClick={() => alVista("catalogo")}
          aria-label="Distribuidora El Progreso, ir al catálogo mayorista"
          className="min-w-0 shrink-0 justify-self-start"
        >
          <Logo />
        </button>

        <nav
          aria-label="Vistas del sistema"
          className="hidden items-center gap-1 rounded-full border border-slate-200 bg-[#F1F5F9] p-1 lg:flex"
        >
          {VISTAS.map(({ id, nombre, icono: Icono }) => {
            const activa = vista === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={activa ? "page" : undefined}
                onClick={() => alVista(id)}
                className={`inline-flex min-h-9 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-[0.82rem] font-bold transition ${
                  activa
                    ? "bg-[#1E3A8A] text-white shadow-sm"
                    : "text-slate-700 hover:bg-white hover:text-[#0F172A]"
                }`}
              >
                <Icono size={15} aria-hidden />
                {nombre}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center justify-end gap-2">
          {esPortada ? (
            <button
              type="button"
              onClick={alAbrirPedido}
              className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-[#D97706] px-3.5 py-2 text-[0.84rem] font-bold text-white shadow-sm transition hover:bg-[#B45309] active:scale-[0.98]"
            >
              <ShoppingCart size={16} aria-hidden />
              <span className="max-sm:sr-only">Ver pedido</span>
              {cajasPedido > 0 && (
                <span className="rounded-md bg-[#0F172A]/20 px-2 py-0.5 text-[0.76rem] font-extrabold tabular-nums">
                  {cajasPedido}
                  <span className="max-sm:sr-only">
                    {" "}
                    {cajasPedido === 1 ? "caja" : "cajas"} · {qz(totalPedido)}
                  </span>
                </span>
              )}
            </button>
          ) : (
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-[#F1F5F9] px-3.5 py-1.5 text-[0.76rem] font-semibold text-slate-600 sm:inline-flex">
              <MapPin size={13} aria-hidden className="text-[#1E3A8A]" />
              Centro de Distribución · Calzada Aguilar Batres
            </span>
          )}

          <button
            ref={botonMenuRef}
            type="button"
            aria-expanded={menuAbierto}
            aria-controls="menu-movil-distribuidora"
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setMenuAbierto((v) => !v)}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0F172A] lg:hidden"
          >
            {menuAbierto ? <X size={19} aria-hidden /> : <Menu size={19} aria-hidden />}
          </button>
        </div>
      </div>

      {esPortada && (
        <nav
          aria-label="Secciones de la portada"
          className="hidden border-t border-slate-200/80 bg-white/90 lg:block"
        >
          <div className="mx-auto flex max-w-[90rem] items-center justify-center gap-7 px-6 py-2">
            {SECCIONES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => alSeccion(s.id)}
                className="text-[0.82rem] font-semibold text-slate-600 transition hover:text-[#1E3A8A]"
              >
                {s.nombre}
              </button>
            ))}
          </div>
        </nav>
      )}

      {menuAbierto && (
        <div
          id="menu-movil-distribuidora"
          className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-xl lg:hidden"
        >
          <div className="mx-auto grid max-w-md gap-4 px-5 py-5">
            <nav aria-label="Vistas del sistema" className="grid gap-1.5">
              {VISTAS.map(({ id, nombre, icono: Icono }) => {
                const activa = vista === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={activa ? "page" : undefined}
                    onClick={() => {
                      setMenuAbierto(false);
                      alVista(id);
                    }}
                    className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3.5 text-left text-sm font-bold transition ${
                      activa
                        ? "bg-[#1E3A8A] text-white"
                        : "bg-[#F1F5F9] text-[#0F172A] hover:bg-slate-200"
                    }`}
                  >
                    <Icono size={16} aria-hidden />
                    {nombre}
                  </button>
                );
              })}
            </nav>

            {esPortada ? (
              <nav
                aria-label="Secciones de la portada"
                className="grid gap-1 border-t border-slate-200 pt-3"
              >
                {SECCIONES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setMenuAbierto(false);
                      alSeccion(s.id);
                    }}
                    className="min-h-10 rounded-lg px-3 text-left text-sm font-semibold text-slate-700 hover:bg-[#F1F5F9] hover:text-[#1E3A8A]"
                  >
                    {s.nombre}
                  </button>
                ))}
              </nav>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F1F5F9] px-3 py-2.5 text-xs font-semibold text-slate-600">
                <MapPin size={14} aria-hidden className="shrink-0 text-[#1E3A8A]" />
                Centro de Distribución · Calzada Aguilar Batres
              </div>
            )}
          </div>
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
              Abastecimiento mayorista de abarrotes, bebidas, limpieza y descartables para tiendas, minimarkets y restaurantes en Guatemala.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Centro de Distribución
            </h2>
            <ul className="mt-3 grid gap-2 text-sm text-slate-400">
              <li>Calzada Aguilar Batres 34-18, Zona 11, Guatemala</li>
              <li>Atención mayorista: Lunes a sábado, 6:00 a 18:00 h</li>
              <li>Pedidos antes de las 17:00 h salen en la ruta siguiente</li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Pagos y Facturación
            </h2>
            <ul className="mt-3 grid gap-2 text-sm text-slate-400">
              <li>Contra entrega en efectivo al piloto de ruta</li>
              <li>Transferencia bancaria a Banco Industrial (BI) y BAC Credomatic</li>
              <li>Línea de crédito a 15 días previa evaluación comercial</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-6 text-sm text-slate-400">
          <p>© {new Date().getFullYear()} Distribuidora El Progreso</p>
          <p>
            Sitio desarrollado por{" "}
            <a href="/" className="font-bold text-white underline underline-offset-4 hover:text-[#D97706]">
              Jzet Labs
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
