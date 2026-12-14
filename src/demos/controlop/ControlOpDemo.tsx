import { useEffect, useRef, useState } from "react";
import { LayoutDashboard, RotateCcw, Smartphone } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import AppCampo from "./AppCampo";
import Dashboard from "./Dashboard";
import Notificaciones from "./Notificaciones";
import { useCampo } from "./estado";
import "./controlop.css";

const VISTAS = [
  { id: "dashboard", nombre: "Dashboard General", hash: "", titulo: "ControlOp, Dashboard General", Icono: LayoutDashboard },
  { id: "app", nombre: "App Colaborador (Campo)", hash: "#app", titulo: "ControlOp, App del colaborador", Icono: Smartphone },
] as const;

type Vista = (typeof VISTAS)[number]["id"];

const vistaDelHash = (): Vista => VISTAS.find((v) => v.hash && v.hash === location.hash)?.id ?? "dashboard";

export default function ControlOpDemo() {
  const b = useCampo();
  const [vista, setVista] = useState(vistaDelHash);
  const [aviso, setAviso] = useState<string | null>(null);
  const temporizador = useRef<number>(0);
  const contadores: Record<Vista, number> = { dashboard: b.resumen.alertasFlota, app: b.resumen.sinMarcar };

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
  const avisar = (texto: string) => {
    setAviso(texto);
    clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setAviso(null), 5000);
  };

  return (
    <div className="co min-h-screen overflow-x-clip">
      <BandaDemos />
      <header className="co-cabecera sticky top-0 z-30">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <p className="co-marca">ControlOp</p>
          <div className="flex items-center justify-end gap-2 lg:col-start-3 lg:row-start-1">
            <Notificaciones b={b} />
            <button type="button" onClick={b.restablecer} className="co-boton co-boton-linea co-boton-chico">
              <RotateCcw size={15} strokeWidth={1.5} aria-hidden /> Restablecer
            </button>
          </div>
          <nav className="col-span-2 flex min-w-0 justify-center lg:col-span-1 lg:col-start-2 lg:row-start-1" aria-label="Vistas de la demo">
            <div className="co-pildora w-full sm:w-auto">
              {VISTAS.map(({ id, nombre, Icono }) => (
                <button key={id} type="button" onClick={() => ir(id)} aria-current={vista === id ? "page" : undefined} className="co-vista">
                  <Icono size={17} strokeWidth={1.5} aria-hidden />
                  <span>{nombre}</span>
                  {contadores[id] > 0 && <span className="co-contador">{contadores[id]}</span>}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </header>
      {vista === "dashboard" ? <Dashboard b={b} alApp={() => ir("app")} avisar={avisar} /> : <AppCampo b={b} avisar={avisar} />}
      {aviso && <p className="co-aviso" role="status">{aviso}</p>}
      <CierreJzet demo="gestión de campo y flota con marcaje GPS, evidencias y control de mantenimiento" />
    </div>
  );
}
