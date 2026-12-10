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
  ["catalogo", "Catálogo"],
  ["set", "Set de prueba"],
  ["envios", "Envíos"],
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
      <div className="ae-control">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center px-4 py-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <nav className="flex min-w-0 justify-center lg:col-start-2" aria-label="Vistas de la demo">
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
        </div>
      </div>
      <header className="ae-cabecera sticky top-0 z-30">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <p className="ae-marca whitespace-nowrap">Atelier Éter</p>
          {vista === "coleccion" && (
            <nav className="hidden items-center gap-8 lg:flex" aria-label="Secciones">
              {ANCLAS.map(([id, nombre]) => (
                <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })} className="ae-enlace">{nombre}</button>
              ))}
            </nav>
          )}
          <div className="flex justify-end lg:col-start-3">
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
      </header>
      {vista === "coleccion" ? <Coleccion b={b} alAgregar={() => setCarritoAbierto(true)} /> : <Admin b={b} alVerTienda={() => ir("coleccion")} />}
      <Carrito b={b} abierto={carritoAbierto} alCerrar={() => setCarritoAbierto(false)} />
      {vista === "coleccion" && <CierreJzet demo="perfumería con set de descubrimiento y panel de stock" />}
    </div>
  );
}
