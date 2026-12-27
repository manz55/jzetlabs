import { useEffect, useState } from "react";
import { LayoutDashboard, Presentation, RotateCcw, ScanLine } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import { Bodega } from "./Bodega";
import { useCompras } from "./estado";
import { Inicio } from "./Inicio";
import { Panel, type ModuloId } from "./Panel";
import "./compras.css";

type Vista = "inicio" | "bodega" | "panel";

const HASH: Record<Vista, string> = { inicio: "", bodega: "#bodega", panel: "#panel" };
const leerVista = (): Vista => (location.hash === "#bodega" ? "bodega" : location.hash === "#panel" ? "panel" : "inicio");

export default function ComprasDemo() {
  const compras = useCompras();
  const [vista, setVista] = useState<Vista>(leerVista);
  const [modulo, setModulo] = useState<ModuloId>("ordenes");

  useEffect(() => {
    const alCambio = () => setVista(leerVista());
    addEventListener("popstate", alCambio);
    addEventListener("hashchange", alCambio);
    return () => {
      removeEventListener("popstate", alCambio);
      removeEventListener("hashchange", alCambio);
    };
  }, []);

  function irA(nueva: Vista) {
    if (nueva !== vista) history.pushState(null, "", location.pathname + HASH[nueva]);
    setVista(nueva);
    scrollTo({ top: 0, behavior: "instant" });
  }

  function abrirModulo(id: ModuloId) {
    setModulo(id);
    irA("panel");
  }

  const vistas = [
    { id: "inicio" as const, nombre: "Inicio", Icono: Presentation, cuenta: 0 },
    { id: "bodega" as const, nombre: "Bodega", Icono: ScanLine, cuenta: compras.ordenes.filter((o) => o.estado === "aprobada").length },
    { id: "panel" as const, nombre: "Panel", Icono: LayoutDashboard, cuenta: compras.ordenes.filter((o) => o.estado === "pendiente").length },
  ];

  return (
    <>
      <div className="relative z-50 print:hidden">
        <BandaDemos />
      </div>
      <div className="cb-raiz min-h-screen overflow-x-clip">
        <header className="cb-cabecera sticky top-0 z-30 print:hidden">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center justify-items-center gap-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <button type="button" onClick={() => irA("inicio")} className="cb-marca md:justify-self-start">Cuadra</button>
            <nav className="cb-pildora rounded-full p-1.5" aria-label="Vistas">
              {vistas.map(({ id, nombre, Icono, cuenta }) => (
                <button key={id} type="button" aria-current={vista === id ? "page" : undefined} onClick={() => (id === "panel" ? abrirModulo("ordenes") : irA(id))}>
                  <Icono size={16} strokeWidth={1.5} aria-hidden />
                  {nombre}
                  {cuenta > 0 && <span>{cuenta}</span>}
                </button>
              ))}
            </nav>
            <button type="button" onClick={compras.reiniciar} className="cb-reiniciar md:justify-self-end">
              <RotateCcw size={14} aria-hidden /> Reiniciar
            </button>
          </div>
          {vista === "inicio" && (
            <div className="flex justify-center gap-6 pb-3 text-sm font-semibold">
              {[["avisos", "Avisos"], ["proyecciones", "Proyecciones"], ["cuentas", "Las cuentas"]].map(([id, nombre]) => (
                <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })} className="hover:underline">
                  {nombre}
                </button>
              ))}
            </div>
          )}
        </header>
        <main>
          {vista === "inicio" && <Inicio compras={compras} alBodega={() => irA("bodega")} alModulo={abrirModulo} />}
          {vista === "bodega" && <Bodega compras={compras} />}
          {vista === "panel" && <Panel compras={compras} moduloInicial={modulo} />}
        </main>
        <div className="print:hidden">
          <CierreJzet demo="compras e inventario" />
        </div>
      </div>
    </>
  );
}
