import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BandaDemos, CierreJzet } from "../comun";
import { LETRAS, SECCIONES, TEMA, type PlanId } from "./datos";
import { usePlanilla } from "./estado";
import { PanelPlanilla } from "./PanelPlanilla";
import { Nav, Pie, type Vista } from "./Piezas";
import { PortalColaborador } from "./PortalColaborador";
import { Solucion, SolicitarDemo } from "./Solucion";
import "./planilla.css";

const leerVistaDeHash = (): Vista => {
  if (["#portal", "#colaborador", "#empleado"].includes(location.hash)) return "portal";
  if (["#panel", "#planilla", "#oficina"].includes(location.hash)) return "panel";
  return "solucion";
};

const seccionDeHash = () => SECCIONES.find((s) => `#${s.id}` === location.hash)?.id ?? "";

const HASH: Record<Vista, string> = { solucion: "", portal: "#portal", panel: "#panel" };

const TITULOS: Record<Vista, string> = {
  solucion: "CLAVE NÓMINA | Demo de Jzet Labs",
  portal: "Portal Colaborador, CLAVE NÓMINA",
  panel: "Panel Planilla, CLAVE NÓMINA",
};

const irASeccionSuave = (id: string) => {
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: quieto ? "instant" : "smooth", block: "start" });
};

export default function PlanillaDemo() {
  const planilla = usePlanilla();
  const [vista, setVista] = useState<Vista>(leerVistaDeHash);
  const [colaboradorId, setColaboradorId] = useState("mariana-lopez");
  const [planCotizado, setPlanCotizado] = useState<PlanId | null>(null);
  const seccionPendiente = useRef(seccionDeHash());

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
    const alCambio = () => {
      seccionPendiente.current = seccionDeHash();
      setPlanCotizado(null);
      setVista(leerVistaDeHash());
    };
    addEventListener("hashchange", alCambio);
    addEventListener("popstate", alCambio);
    return () => {
      removeEventListener("hashchange", alCambio);
      removeEventListener("popstate", alCambio);
    };
  }, []);

  useEffect(() => {
    document.title = TITULOS[vista];
    const id = seccionPendiente.current;
    if (!id || vista !== "solucion") return;
    const t = window.setTimeout(() => {
      seccionPendiente.current = "";
      irASeccionSuave(id);
    }, 120);
    return () => window.clearTimeout(t);
  }, [vista]);

  function irAVista(nueva: Vista) {
    const direccion = location.pathname + HASH[nueva];
    if (nueva === vista) {
      history.replaceState(null, "", direccion);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    history.pushState(null, "", direccion);
    setVista(nueva);
  }

  return (
    <>
      <div className="relative z-50 print:hidden">
        <BandaDemos />
      </div>
      <div style={TEMA} className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#FAFAFA] text-base text-[#0F172A]">
        <Nav
          vista={vista}
          alVista={irAVista}
          alSeccion={irASeccionSuave}
          alSolicitar={() => setPlanCotizado("empresa")}
        />
        <main className="flex-1">
          {vista === "solucion" && <Solucion alSeccion={irASeccionSuave} alSolicitar={(plan) => setPlanCotizado(plan ?? "empresa")} />}
          {vista === "portal" && <PortalColaborador planilla={planilla} colaboradorId={colaboradorId} alCambiar={setColaboradorId} />}
          {vista === "panel" && <PanelPlanilla planilla={planilla} />}
        </main>
        {vista !== "panel" && <CierreJzet demo="planilla y recursos humanos" />}
        <Pie />
      </div>
      {planCotizado && <SolicitarDemo planInicial={planCotizado} alCerrar={() => setPlanCotizado(null)} />}
    </>
  );
}
