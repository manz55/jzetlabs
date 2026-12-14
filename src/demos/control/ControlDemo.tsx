import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BandaDemos, CierreJzet } from "../comun";
import { ADMINISTRADORES, LETRAS, TECNICOS, usuarioDe } from "./catalogo";
import { Acceso } from "./Acceso";
import { AppTecnico } from "./AppTecnico";
import { useControl } from "./almacen";
import { Cabecera, type Vista } from "./Cabecera";
import { PanelAdmin } from "./PanelAdmin";
import { TEMA } from "./tema";
import { Portada } from "./Portada";
import { alertasAbiertas, alertasDelTecnico, jornadaDeHoy } from "./reglas";
import { useSesion } from "./sesion";
import "./control.css";

const HASH: Record<Vista, string> = { portada: "", tecnico: "#tecnico", admin: "#admin" };

const TITULOS: Record<Vista, string> = {
  portada: "RONDA, control de personal técnico | Demo de Jzet Labs",
  tecnico: "App del técnico, RONDA",
  admin: "Panel de operaciones, RONDA",
};

const vistaDeHash = (): Vista => (location.hash === "#tecnico" ? "tecnico" : location.hash === "#admin" ? "admin" : "portada");

const irASeccion = (id: string) => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: quieto ? "instant" : "smooth", block: "start" });
};

export default function ControlDemo() {
  const control = useControl();
  const { sesiones, entrar, salir } = useSesion();
  const [vista, setVista] = useState<Vista>(vistaDeHash);
  const seccionPendiente = useRef("");

  useLayoutEffect(() => {
    if (document.querySelector(`link[href="${LETRAS}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = LETRAS;
    document.head.appendChild(link);
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [vista]);

  useEffect(() => {
    document.title = TITULOS[vista];
    if (!seccionPendiente.current || vista !== "portada") return;
    const id = seccionPendiente.current;
    const t = window.setTimeout(() => {
      seccionPendiente.current = "";
      irASeccion(id);
    }, 120);
    return () => window.clearTimeout(t);
  }, [vista]);

  useEffect(() => {
    const alCambio = () => setVista(vistaDeHash());
    addEventListener("hashchange", alCambio);
    addEventListener("popstate", alCambio);
    return () => {
      removeEventListener("hashchange", alCambio);
      removeEventListener("popstate", alCambio);
    };
  }, []);

  const irAVista = (nueva: Vista) => {
    if (nueva === vista) {
      scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    history.pushState(null, "", location.pathname + HASH[nueva]);
    setVista(nueva);
  };

  const alSeccion = (id: string) => {
    if (vista === "portada") irASeccion(id);
  };

  const tecnicoId = sesiones.tecnico;
  const adminId = sesiones.admin;
  const { estado, ahora } = control;
  const cuentas = {
    portada: 0,
    tecnico: tecnicoId ? alertasDelTecnico(estado, tecnicoId, ahora).length : 0,
    admin: adminId ? alertasAbiertas(estado, ahora).length : 0,
  };
  const activo = vista === "tecnico" ? tecnicoId : vista === "admin" ? adminId : null;

  const etiquetasTecnicos = Object.fromEntries(
    TECNICOS.map((t) => {
      const j = jornadaDeHoy(estado, t.id, ahora);
      return [t.id, j && !j.salida ? "En turno" : ""];
    }),
  );

  return (
    <>
      <div className="relative z-50 print:hidden">
        <BandaDemos />
      </div>
      <div style={TEMA} className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#F4F6F9] text-base text-[#0E1A2B]">
        <Cabecera
          vista={vista}
          alVista={irAVista}
          alSeccion={alSeccion}
          cuentas={cuentas}
          usuario={activo ? usuarioDe(activo).nombre : null}
          alSalir={() => salir(vista === "admin" ? "admin" : "tecnico")}
        />
        <main className="flex-1">
          {vista === "portada" && <Portada control={control} alVista={irAVista} />}
          {vista === "tecnico" &&
            (tecnicoId ? (
              <AppTecnico control={control} usuarioId={tecnicoId} />
            ) : (
              <Acceso rol="tecnico" usuarios={TECNICOS} etiquetas={etiquetasTecnicos} alEntrar={(id) => entrar("tecnico", id)} />
            ))}
          {vista === "admin" &&
            (adminId ? <PanelAdmin control={control} administradorId={adminId} /> : <Acceso rol="admin" usuarios={ADMINISTRADORES} etiquetas={{}} alEntrar={(id) => entrar("admin", id)} />)}
        </main>
        <CierreJzet demo="control de personal técnico" />
      </div>
    </>
  );
}
