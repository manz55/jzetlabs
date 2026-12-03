import { useEffect, useState } from "react";
import { BandaDemos, CierreJzet } from "../comun";
import type { ServicioId } from "./datos";
import { useAgenda } from "./estado";
import Panel from "./Panel";
import Portada from "./Portada";
import Reserva from "./Reserva";
import "./fundadora.css";

const VISTAS = [
  { id: "portada", nombre: "Portada", hash: "", titulo: "Valeria Mendoza, estrategia comercial en Guatemala" },
  { id: "reserva", nombre: "Reservar", hash: "#reservar", titulo: "Reservar con Valeria Mendoza" },
  { id: "panel", nombre: "Panel de la fundadora", hash: "#panel", titulo: "Panel de Valeria Mendoza" },
] as const;
type Vista = (typeof VISTAS)[number]["id"];

const vistaDelHash = (): Vista => VISTAS.find((v) => v.hash && v.hash === location.hash)?.id ?? "portada";

export default function FundadoraDemo() {
  const controles = useAgenda();
  const [vista, setVista] = useState(vistaDelHash);
  const [elegido, setElegido] = useState<ServicioId>("diagnostico");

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
  const reservar = (id?: ServicioId) => {
    if (id) setElegido(id);
    ir("reserva");
  };

  return (
    <div className="vm min-h-screen overflow-x-clip">
      <BandaDemos />
      <div className="vm-selector print:hidden" role="group" aria-label="Vistas de la demo">
        {VISTAS.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.id === vista} onClick={() => ir(v.id)}>{v.nombre}</button>
        ))}
      </div>
      {vista === "portada" && <Portada agenda={controles.agenda} alReservar={reservar} />}
      {vista === "reserva" && <Reserva agenda={controles.agenda} elegido={elegido} alElegir={setElegido} alReservar={controles.reservar} alVerPanel={() => ir("panel")} />}
      {vista === "panel" && <Panel {...controles} alNueva={() => reservar()} alVerPagina={() => ir("portada")} />}
      <div className="print:hidden">
        <CierreJzet demo="marca personal y mentorías" />
      </div>
    </div>
  );
}
