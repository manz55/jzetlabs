import { useState } from "react";
import { Menu, RotateCcw, ShieldCheck, Smartphone, X } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import type { Rol } from "./modelos";
import { ROLES, useClimatec } from "./store";
import Admin from "./Admin";
import AppEmpleado, { EMPLEADO_DEL_DISPOSITIVO } from "./AppEmpleado";
import Notificaciones from "./Notificaciones";
import "./climatec.css";

type Vista = "panel" | "app";

export default function ClimatecDemo() {
  const [rol, setRol] = useState<Rol>("dueno");
  const [vista, setVista] = useState<Vista>("panel");
  const [menuAbierto, setMenuAbierto] = useState(false);
  const a = useClimatec(rol);
  const enApp = vista === "app";
  const alertasAdmin = a.notificaciones.filter((n) => n.destino === "admin");
  const alertasEmpleado = a.notificaciones.filter((n) => n.destino === "empleado" && n.empleadoId === EMPLEADO_DEL_DISPOSITIVO);

  const cambiarRol = (nuevo: Rol) => {
    setRol(nuevo);
    setVista(nuevo === "colaborador" ? "app" : "panel");
  };
  const irAPanel = () => {
    if (rol === "colaborador") setRol("dueno");
    setVista("panel");
  };

  const selector = (
    <label className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[var(--marino)]">
      Usuario activo
      <select value={rol} onChange={(e) => cambiarRol(e.target.value as Rol)} className="cl-selector min-w-0 flex-1">
        {ROLES.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
      </select>
    </label>
  );
  const campana = enApp && rol === "colaborador" ? (
    <Notificaciones items={alertasEmpleado} alLeer={a.confirmarAlerta} rotuloLeer="Confirmar" />
  ) : (
    <Notificaciones items={alertasAdmin} alLeer={a.marcarLeida} alLeerTodas={a.marcarTodasAdmin} rotuloLeer="Leída" />
  );

  return (
    <div className="cl min-h-screen w-full max-w-full overflow-x-clip">
      <BandaDemos />
      <header className="cl-cabecera sticky top-0 z-30">
        <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <h1 className="cl-h1">Climatec</h1>
          <div className="flex min-w-0 items-center gap-2">
            <div className="hidden min-w-0 items-center gap-2 md:flex">{selector}</div>
            {campana}
            <button type="button" onClick={() => setMenuAbierto((x) => !x)} aria-expanded={menuAbierto} aria-controls="menu-climatec" className="cl-boton cl-boton-linea cl-boton-chico cl-solo-movil">
              {menuAbierto ? <X size={16} strokeWidth={1.5} aria-hidden /> : <Menu size={16} strokeWidth={1.5} aria-hidden />} Menú
            </button>
            <button type="button" onClick={a.restablecer} className="cl-boton cl-boton-linea cl-boton-chico cl-solo-escritorio">
              <RotateCcw size={14} strokeWidth={1.5} aria-hidden /> Restablecer
            </button>
          </div>
        </div>
        {menuAbierto && (
          <nav id="menu-climatec" className="mx-auto grid max-w-[90rem] gap-3 border-t border-[var(--borde)] px-3 py-3 md:hidden" aria-label="Menú de Climatec">
            <div className="grid gap-2">{selector}</div>
            <button type="button" aria-pressed={!enApp} onClick={() => { irAPanel(); setMenuAbierto(false); }} className="cl-vista cl-izquierda"><ShieldCheck size={16} strokeWidth={1.5} aria-hidden /> Panel de Control (Jefe / Admin)</button>
            <button type="button" aria-pressed={enApp} onClick={() => { setVista("app"); setMenuAbierto(false); }} className="cl-vista cl-izquierda"><Smartphone size={16} strokeWidth={1.5} aria-hidden /> App del Empleado (Campo)</button>
            <button type="button" onClick={() => { a.restablecer(); setMenuAbierto(false); }} className="cl-boton cl-boton-linea cl-izquierda"><RotateCcw size={14} strokeWidth={1.5} aria-hidden /> Restablecer datos</button>
          </nav>
        )}
        <div className="mx-auto hidden max-w-[90rem] flex-wrap gap-2 px-3 pb-3 sm:px-6 md:flex" role="tablist" aria-label="Vista">
          <button type="button" role="tab" aria-selected={!enApp} onClick={irAPanel} className="cl-vista"><ShieldCheck size={16} strokeWidth={1.5} aria-hidden /> Panel de Control (Jefe / Admin)</button>
          <button type="button" role="tab" aria-selected={enApp} onClick={() => setVista("app")} className="cl-vista"><Smartphone size={16} strokeWidth={1.5} aria-hidden /> App del Empleado (Campo)</button>
        </div>
      </header>
      <main className="mx-auto min-h-[70vh] max-w-[90rem] px-3 py-4 sm:px-6 sm:py-6">
        {enApp ? <AppEmpleado a={a} /> : <Admin a={a} esDueno={rol === "dueno"} />}
      </main>
      <CierreJzet demo="sistema de control de personal y operaciones para empresas de CCTV y redes" />
    </div>
  );
}
