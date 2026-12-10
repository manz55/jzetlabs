import { useEffect, useState } from "react";
import { FlaskConical, LayoutDashboard, RotateCcw, ShoppingBag } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import Admin from "./Admin";
import Carrito from "./Carrito";
import Coleccion from "./Coleccion";
import { useAtelier } from "./estado";
import "./atelier.css";

const VISTAS = [
  { id: "coleccion", nombre: "Colección y Sets", hash: "", titulo: "Atelier Éter", Icono: FlaskConical },
  { id: "admin", nombre: "Administración", hash: "#panel", titulo: "Administración de Atelier Éter", Icono: LayoutDashboard },
] as const;

type Vista = (typeof VISTAS)[number]["id"];

const ANCLAS = [
  ["set", "Set de Descubrimiento"],
  ["catalogo", "Catálogo"],
  ["envios", "Envíos y pagos"],
] as const;

const vistaDelHash = (): Vista => VISTAS.find((v) => v.hash && v.hash === location.hash)?.id ?? "coleccion";

export default function AtelierDemo() {
  const b = useAtelier();
  const [vista, setVista] = useState(vistaDelHash);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const contadores: Record<Vista, number> = { coleccion: b.unidadesCarrito, admin: b.resumen.porEntregar };

  useEffect(() => {
    const cambio = () => setVista(vistaDelHash());
    addEventListener("hashchange", cambio);
    addEventListener("popstate", cambio);
    return () => {
      removeEventListener("hashchange", cambio);
      removeEventListener("popstate", cambio);
    };
  }, []);

  useEffect(() => {
    document.title = `${VISTAS.find((v) => v.id === vista)!.titulo} | Demo de Jzet Labs`;
  }, [vista]);

  const ir = (destino: Vista) => {
    history.pushState(null, "", VISTAS.find((v) => v.id === destino)!.hash || location.pathname);
    setVista(destino);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <div className="ae min-h-screen overflow-x-clip">
      <BandaDemos />
      <header className="sticky top-0 z-30 border-b border-[var(--linea)] bg-[var(--crema)]/95 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-x-3 gap-y-2 px-4 py-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <p className="ae-marca min-w-0 truncate">Atelier Éter <span>Fragancias &amp; Esencias</span></p>
          <nav className="col-span-2 row-start-2 flex min-w-0 justify-center lg:col-span-1 lg:col-start-2 lg:row-start-1" aria-label="Vistas de la demo">
            <div className="ae-pildora-vistas w-full sm:w-auto">
              {VISTAS.map(({ id, nombre, Icono }) => (
                <button key={id} type="button" onClick={() => ir(id)} aria-current={vista === id ? "page" : undefined} className="ae-vista">
                  <Icono size={17} strokeWidth={1.5} aria-hidden />
                  <span>{nombre}</span>
                  {contadores[id] > 0 && <span className="ae-contador">{contadores[id]}</span>}
                </button>
              ))}
            </div>
          </nav>
          <div className="col-start-2 row-start-1 flex justify-end lg:col-start-3">
            {vista === "admin" ? (
              <button type="button" onClick={b.restablecer} className="ae-boton ae-boton-chico ae-boton-linea">
                <RotateCcw size={15} strokeWidth={1.5} aria-hidden /> Restablecer
              </button>
            ) : (
              <button type="button" onClick={() => setCarritoAbierto(true)} className="ae-boton ae-boton-chico">
                <ShoppingBag size={15} strokeWidth={1.5} aria-hidden /> Mi pedido{b.unidadesCarrito > 0 && <span className="ae-contador">{b.unidadesCarrito}</span>}
              </button>
            )}
          </div>
        </div>
        {vista === "coleccion" && (
          <nav className="hidden border-t border-[var(--linea)] md:block" aria-label="Secciones">
            <div className="mx-auto flex max-w-7xl justify-center gap-8 px-6 py-2.5">
              {ANCLAS.map(([id, nombre]) => (
                <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })} className="ae-enlace">{nombre}</button>
              ))}
            </div>
          </nav>
        )}
      </header>
      {vista === "coleccion" ? <Coleccion b={b} alAgregar={() => setCarritoAbierto(true)} /> : <Admin b={b} alVerTienda={() => ir("coleccion")} />}
      <Carrito b={b} abierto={carritoAbierto} alCerrar={() => setCarritoAbierto(false)} />
      {vista === "coleccion" && <CierreJzet demo="perfumería con set de descubrimiento y panel de stock" />}
    </div>
  );
}
