import { useState } from "react";
import { RotateCcw, ShieldCheck, Smartphone } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import type { Rol } from "./modelos";
import { ROLES, useClimatec } from "./store";
import Admin from "./Admin";
import AppEmpleado from "./AppEmpleado";
import Notificaciones from "./Notificaciones";
import "./climatec.css";

type Vista = "panel" | "app";

export default function ClimatecDemo() {
  const [rol, setRol] = useState<Rol>("dueno");
  const [vista, setVista] = useState<Vista>("panel");
  const [empleadoId, setEmpleadoId] = useState("e1");
  const a = useClimatec(rol);
  const enApp = vista === "app";
  const alertasAdmin = a.notificaciones.filter((n) => n.destino === "admin");
  const alertasEmpleado = a.notificaciones.filter((n) => n.destino === "empleado" && n.empleadoId === empleadoId);

  const cambiarRol = (nuevo: Rol) => {
    setRol(nuevo);
    setVista(nuevo === "colaborador" ? "app" : "panel");
  };
  const irAPanel = () => {
    if (rol === "colaborador") setRol("dueno");
    setVista("panel");
  };

  return (
    <div className="cl min-h-screen overflow-x-clip">
      <BandaDemos />
      <header className="cl-cabecera sticky top-0 z-30">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <h1 className="cl-h1">Climatec</h1>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <label className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[var(--marino)]">
              Usuario activo
              <select value={rol} onChange={(e) => cambiarRol(e.target.value as Rol)} className="cl-selector">
                {ROLES.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
            </label>
            {enApp && rol === "colaborador" ? (
              <Notificaciones items={alertasEmpleado} alLeer={a.confirmarAlerta} rotuloLeer="Confirmar" />
            ) : (
              <Notificaciones items={alertasAdmin} alLeer={a.marcarLeida} alLeerTodas={a.marcarTodasAdmin} rotuloLeer="Leída" />
            )}
            <button type="button" onClick={a.restablecer} className="cl-boton cl-boton-linea cl-boton-chico">
              <RotateCcw size={14} strokeWidth={1.5} aria-hidden /> Restablecer
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-[90rem] flex-wrap gap-2 px-4 pb-3 sm:px-6" role="tablist" aria-label="Vista">
          <button type="button" role="tab" aria-selected={!enApp} onClick={irAPanel} className="cl-vista"><ShieldCheck size={16} strokeWidth={1.5} aria-hidden /> Panel de Control (Jefe / Admin)</button>
          <button type="button" role="tab" aria-selected={enApp} onClick={() => setVista("app")} className="cl-vista"><Smartphone size={16} strokeWidth={1.5} aria-hidden /> App del Empleado (Campo)</button>
        </div>
      </header>
      <main className="mx-auto min-h-[70vh] max-w-[90rem] px-4 py-6 sm:px-6">
        {enApp ? <AppEmpleado a={a} empleadoId={empleadoId} alCambiar={setEmpleadoId} /> : <Admin a={a} esDueno={rol === "dueno"} />}
      </main>
      <CierreJzet demo="sistema de control de personal y operaciones para empresas de CCTV y redes" />
    </div>
  );
}
