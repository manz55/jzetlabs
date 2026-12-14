import { useState } from "react";
import { RotateCcw, ShieldCheck, Smartphone } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import Admin from "./Admin";
import Notificaciones from "./Notificaciones";
import Portal from "./Portal";
import { useClimatec } from "./store";
import "./climatec.css";

type Vista = "admin" | "portal";

export default function ClimatecDemo() {
  const a = useClimatec();
  const [vista, setVista] = useState<Vista>("admin");

  return (
    <div className="cl min-h-screen overflow-x-clip">
      <BandaDemos />
      <header className="cl-cabecera sticky top-0 z-30">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <h1 className="cl-h1">Climatec</h1>
          <div className="flex items-center gap-3">
            <button type="button" onClick={a.restablecer} className="cl-boton cl-boton-linea cl-boton-chico">
              <RotateCcw size={14} strokeWidth={1.5} aria-hidden /> Restablecer datos
            </button>
            <Notificaciones a={a} />
          </div>
        </div>
        <div className="mx-auto flex max-w-[90rem] gap-2 px-4 pb-3 sm:px-6" role="tablist" aria-label="Panel">
          <button type="button" role="tab" aria-selected={vista === "admin"} onClick={() => setVista("admin")} className="cl-vista"><ShieldCheck size={16} strokeWidth={1.5} aria-hidden /> Panel Administrador</button>
          <button type="button" role="tab" aria-selected={vista === "portal"} onClick={() => setVista("portal")} className="cl-vista"><Smartphone size={16} strokeWidth={1.5} aria-hidden /> Portal Colaborador</button>
        </div>
      </header>
      <main className="mx-auto min-h-[70vh] max-w-[90rem] px-4 py-6 sm:px-6">
        {vista === "admin" ? <Admin a={a} /> : <Portal a={a} />}
      </main>
      <CierreJzet demo="sistema de proyectos, campo y flota para empresas de CCTV y redes" />
    </div>
  );
}
