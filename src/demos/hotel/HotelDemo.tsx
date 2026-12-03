import { useEffect, useState } from "react";
import { Hotel, KeyRound, LayoutGrid } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import { hoyIso, sumarDias } from "./cuentas";
import { HOTEL } from "./datos";
import Estadia from "./Estadia";
import { estaActiva, useHotel } from "./estado";
import Portada, { type Busqueda } from "./Portada";
import Recepcion from "./Recepcion";
import "./hotel.css";

const VISTAS = [
  { id: "portada", nombre: "Hotel Boutique", corto: "Hotel Boutique", hash: "", titulo: HOTEL, Icono: Hotel },
  { id: "estadia", nombre: "Portal del Huésped", corto: "Huésped", hash: "#estadia", titulo: `Mi Estadía, ${HOTEL}`, Icono: KeyRound },
  { id: "recepcion", nombre: "Panel de Recepción", corto: "Recepción", hash: "#recepcion", titulo: `Recepción, ${HOTEL}`, Icono: LayoutGrid },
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

  const { reservas, solicitudes, misReservas } = controles.hotel;
  const contadores: Record<Vista, { total: number; detalle: string }> = {
    portada: { total: 0, detalle: "" },
    estadia: { total: reservas.filter((r) => misReservas.includes(r.codigo) && estaActiva(r)).length, detalle: "reservas activas" },
    recepcion: { total: solicitudes.filter((s) => s.estado !== "atendido").length, detalle: "solicitudes pendientes" },
  };

  return (
    <div className="ca min-h-screen overflow-x-clip">
      <BandaDemos />
      <nav className="flex justify-center border-b border-[#d9dde6] bg-white px-3 py-2.5" aria-label="Vistas del sistema">
        <div className="flex w-full gap-1 rounded-full bg-[#EFECE6] p-1.5 sm:w-auto">
          {VISTAS.map(({ id, nombre, corto, Icono }) => {
            const { total, detalle } = contadores[id];
            return (
              <button
                key={id}
                type="button"
                aria-current={id === vista ? "page" : undefined}
                onClick={() => ir(id)}
                className={`relative flex min-h-11 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[0.72rem] font-bold leading-tight sm:flex-none sm:flex-row sm:gap-2 sm:px-5 sm:text-[0.86rem] ${id === vista ? "bg-[#18181B] text-white" : "text-[#52525B] hover:text-[#18181B]"}`}
              >
                <Icono size={16} strokeWidth={1.5} aria-hidden className="shrink-0" />
                <span className="truncate sm:hidden">{corto}</span>
                <span className="hidden sm:inline">{nombre}</span>
                {total > 0 && (
                  <span
                    className="absolute -top-1 right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#B45309] px-1 text-[0.68rem] tabular-nums text-white sm:static"
                    aria-label={`${total} ${detalle}`}
                  >
                    {total}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {vista === "portada" && <Portada controles={controles} busqueda={busqueda} alBuscar={setBusqueda} alVerEstadia={() => ir("estadia")} />}
      {vista === "estadia" && <Estadia controles={controles} alReservar={() => ir("portada")} alVerRecepcion={() => ir("recepcion")} />}
      {vista === "recepcion" && <Recepcion controles={controles} alNuevaReserva={() => ir("portada")} />}
      {vista === "portada" && <CierreJzet demo="sistema para hotel boutique" />}
    </div>
  );
}
