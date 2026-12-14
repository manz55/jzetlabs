import { useEffect, useState } from "react";
import { ClipboardList, LayoutDashboard, RotateCcw, Wrench } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import Admin from "./Admin";
import MiServicio from "./MiServicio";
import Servicios from "./Servicios";
import { useTaller } from "./estado";
import "./tecnico.css";

const VISTAS = [
  { id: "servicios", nombre: "Servicios", hash: "", titulo: "Climatec Servicio Técnico", Icono: Wrench },
  { id: "mi-servicio", nombre: "Mi servicio", hash: "#mi-servicio", titulo: "Mi servicio en Climatec", Icono: ClipboardList },
  { id: "admin", nombre: "Administración", hash: "#panel", titulo: "Administración de Climatec", Icono: LayoutDashboard },
] as const;

type Vista = (typeof VISTAS)[number]["id"];

const ANCLAS = [
  ["servicios", "Precios"],
  ["como", "Cómo funciona"],
  ["pedir", "Pedir visita"],
] as const;

const vistaDelHash = (): Vista => VISTAS.find((v) => v.hash && v.hash === location.hash)?.id ?? "servicios";

export default function TecnicoDemo() {
  const b = useTaller();
  const [vista, setVista] = useState(vistaDelHash);
  const contadores: Record<Vista, number> = { servicios: 0, "mi-servicio": b.resumen.misActivas, admin: b.resumen.porAtender };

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
    <div className="tc min-h-screen overflow-x-clip">
      <BandaDemos />
      <div className="tc-control">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center px-4 py-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <nav className="flex min-w-0 justify-center lg:col-start-2" aria-label="Vistas de la demo">
            <div className="tc-pildora-vistas w-full sm:w-auto">
              {VISTAS.map(({ id, nombre, Icono }) => (
                <button key={id} type="button" onClick={() => ir(id)} aria-current={vista === id ? "page" : undefined} className="tc-vista">
                  <Icono size={17} strokeWidth={1.5} aria-hidden />
                  <span>{nombre}</span>
                  {contadores[id] > 0 && <span className="tc-contador">{contadores[id]}</span>}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </div>
      <header className="tc-cabecera sticky top-0 z-30">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <p className="tc-marca">Climatec</p>
          {vista === "servicios" && (
            <nav className="hidden items-center gap-8 lg:flex" aria-label="Secciones">
              {ANCLAS.map(([id, nombre]) => (
                <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })} className="tc-enlace">{nombre}</button>
              ))}
            </nav>
          )}
          <div className="flex justify-end lg:col-start-3">
            {vista === "admin" ? (
              <button type="button" onClick={b.restablecer} className="tc-boton tc-boton-chico tc-boton-linea">
                <RotateCcw size={15} strokeWidth={1.5} aria-hidden /> Restablecer
              </button>
            ) : (
              <button type="button" onClick={() => (vista === "servicios" ? document.getElementById("pedir")?.scrollIntoView({ behavior: "smooth" }) : ir("servicios"))} className="tc-boton tc-boton-chico tc-boton-acento">
                Pedir visita
              </button>
            )}
          </div>
        </div>
      </header>
      {vista === "servicios" && <Servicios b={b} alVerMiServicio={() => ir("mi-servicio")} />}
      {vista === "mi-servicio" && <MiServicio b={b} alPedir={() => ir("servicios")} />}
      {vista === "admin" && <Admin b={b} alVerSitio={() => ir("servicios")} />}
      <CierreJzet demo="servicio técnico a domicilio con agenda y panel de visitas" />
    </div>
  );
}
