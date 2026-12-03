import { useEffect, useState } from "react";
import { BedDouble, ConciergeBell, KeyRound } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import { hoyIso, sumarDias } from "./cuentas";
import { HOTEL } from "./datos";
import Estadia from "./Estadia";
import { useHotel } from "./estado";
import Portada, { type Busqueda } from "./Portada";
import Recepcion from "./Recepcion";
import "./hotel.css";

const VISTAS = [
  { id: "portada", numero: "01", nombre: "Portada y reservas", corto: "Reservar", hash: "", titulo: HOTEL, Icono: BedDouble },
  { id: "estadia", numero: "02", nombre: "Mi Estadía", corto: "Mi Estadía", hash: "#estadia", titulo: `Mi Estadía, ${HOTEL}`, Icono: KeyRound },
  { id: "recepcion", numero: "03", nombre: "Recepción y ama de llaves", corto: "Recepción", hash: "#recepcion", titulo: `Recepción, ${HOTEL}`, Icono: ConciergeBell },
] as const;

export type Vista = (typeof VISTAS)[number]["id"];

const vistaDelHash = (): Vista => VISTAS.find((v) => v.hash && v.hash === location.hash)?.id ?? "portada";

export default function HotelDemo() {
  const controles = useHotel();
  const [vista, setVista] = useState(vistaDelHash);
  const [busqueda, setBusqueda] = useState<Busqueda>(() => ({ entrada: sumarDias(hoyIso(), 1), salida: sumarDias(hoyIso(), 3), huespedes: 2 }));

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

  const pendientes = controles.hotel.solicitudes.filter((s) => s.estado !== "atendido").length + controles.hotel.reservas.filter((r) => r.estado === "nueva").length;

  return (
    <div className="ca min-h-screen overflow-x-clip">
      <BandaDemos />
      <nav className="ca-vistas" aria-label="Vistas del sistema">
        <div className="mx-auto grid max-w-7xl grid-cols-3 gap-2 px-3 py-2.5 sm:px-6">
          {VISTAS.map(({ id, numero, nombre, corto, Icono }) => (
            <button key={id} type="button" aria-current={id === vista ? "page" : undefined} onClick={() => ir(id)}>
              <Icono size={18} aria-hidden className="hidden shrink-0 sm:block" />
              <span className="min-w-0">
                <span className="ca-numero tabular-nums">Vista {numero}</span>
                <span className="block truncate sm:hidden">{corto}</span>
                <span className="hidden truncate sm:block">{nombre}</span>
              </span>
              {id === "recepcion" && pendientes > 0 && (
                <span className="ca-contador tabular-nums" aria-label={`${pendientes} pendientes`}>
                  {pendientes}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {vista === "portada" && <Portada controles={controles} busqueda={busqueda} alBuscar={setBusqueda} alVerEstadia={() => ir("estadia")} />}
      {vista === "estadia" && <Estadia controles={controles} alReservar={() => ir("portada")} alVerRecepcion={() => ir("recepcion")} />}
      {vista === "recepcion" && <Recepcion controles={controles} alNuevaReserva={() => ir("portada")} />}
      {vista === "portada" && <CierreJzet demo="sistema para hotel boutique" />}
    </div>
  );
}
