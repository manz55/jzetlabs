import { ArrowRight, Banknote, CalendarRange, Check, ChevronsUp, Coins, Receipt, Ship, UserPlus, Users, X } from "lucide-react";
import { type Solicitud, type TipoSolicitud } from "./datos";
import {
  compararSolicitud,
  describirSolicitud,
  destinoDeSolicitud,
  fechaCorta,
  impedimento,
  socioDe,
  type Accion,
  type Club,
} from "./club";
import { InsigniaSolicitud, Pildoras } from "./piezas";

export type FiltroSolicitudes = "todas" | "fecha" | "upgrade" | "huesped" | "transporte" | "pase" | "recarga" | "pagos";

const FILTROS: [FiltroSolicitudes, string][] = [
  ["todas", "Todas"],
  ["fecha", "Cambios de fecha"],
  ["upgrade", "Upgrades"],
  ["huesped", "Huéspedes extra"],
  ["transporte", "Transporte"],
  ["pase", "Pases de invitado"],
  ["recarga", "Recargas de puntos"],
  ["pagos", "Pagos"],
];

const ICONOS: Record<TipoSolicitud, typeof Check> = {
  fecha: CalendarRange,
  upgrade: ChevronsUp,
  huesped: Users,
  transporte: Ship,
  pase: UserPlus,
  recarga: Coins,
  pago: Receipt,
  efectivo: Banknote,
};

const cumpleFiltro = (filtro: FiltroSolicitudes) => (s: Solicitud) =>
  filtro === "todas" || (filtro === "pagos" ? s.tipo === "pago" || s.tipo === "efectivo" : s.tipo === filtro);

export default function PanelSolicitudes({
  club,
  despachar,
  avisar,
  filtro,
  onFiltro,
}: {
  club: Club;
  despachar: (accion: Accion) => void;
  avisar: (mensaje: string) => void;
  filtro: FiltroSolicitudes;
  onFiltro: (f: FiltroSolicitudes) => void;
}) {
  const pendientes = club.solicitudes.filter((s) => s.estado === "pendiente");
  const abiertas = pendientes.filter(cumpleFiltro(filtro)).reverse();
  const resueltas = club.solicitudes.filter((s) => s.estado !== "pendiente" && cumpleFiltro(filtro)(s)).reverse();

  function resolver(solicitud: Solicitud, aprobar: boolean) {
    const { titulo } = describirSolicitud(club, solicitud);
    despachar({ tipo: "resolver", solicitudId: solicitud.id, aprobar });
    avisar(`${titulo}: ${aprobar ? "aprobada" : "rechazada"}.`);
  }

  return (
    <>
      <div className="border-b border-[var(--linea)] px-4 py-3 sm:px-5">
        <Pildoras
          etiqueta="Filtrar solicitudes"
          activa={filtro}
          onElegir={onFiltro}
          opciones={FILTROS.map(([id, texto]) => ({ id, texto: `${texto} (${pendientes.filter(cumpleFiltro(id)).length})` }))}
        />
      </div>
      {abiertas.length === 0 && (
        <p className="c-suave p-8 text-center text-[0.88rem]">No hay solicitudes por aprobar en este filtro.</p>
      )}
      <ul className="divide-y divide-[var(--linea)]">
        {abiertas.map((s) => {
          const socio = socioDe(club, s.socioId);
          const { titulo, detalle } = describirSolicitud(club, s);
          const destino = destinoDeSolicitud(club, s);
          const comparacion = compararSolicitud(club, s);
          const bloqueo = impedimento(club, s);
          const Icono = ICONOS[s.tipo];
          return (
            <li key={s.id} className="grid gap-3 px-4 py-4 sm:px-5">
              <div className="flex min-w-0 gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fef3c7] text-[#92400e]">
                  <Icono size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.92rem] font-bold">{titulo}</p>
                  <p className="text-[0.78rem] font-semibold">
                    {socio.familia} · #{socio.contrato} · {socio.nivel}
                  </p>
                  {destino && (
                    <p className="text-[0.78rem] font-bold text-[var(--turquesa)]">
                      {destino.resort.nombre}, {destino.resort.pais} · {destino.villa} · {destino.fechas}
                    </p>
                  )}
                  <p className="c-suave break-words text-[0.76rem]">
                    {detalle} · {s.id} · Enviada el {fechaCorta(s.creada)}
                  </p>
                </div>
              </div>
              {comparacion.length > 0 && (
                <dl className="grid gap-px overflow-hidden rounded-xl border border-[var(--linea)] bg-[var(--linea)] text-[0.78rem]">
                  {comparacion.map((c) => (
                    <div
                      key={c.etiqueta}
                      className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 bg-white px-3.5 py-2 sm:grid-cols-[7rem_minmax(0,1fr)_auto_minmax(0,1fr)]"
                    >
                      <dt className="c-suave col-span-3 font-bold sm:col-span-1">{c.etiqueta}</dt>
                      <dd className="c-suave">{c.actual}</dd>
                      <dd aria-label="cambia a">
                        <ArrowRight size={14} className="text-[var(--dorado)]" />
                      </dd>
                      <dd className="font-bold">{c.nuevo}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[0.78rem] font-bold text-[#991b1b]">{bloqueo}</p>
                <div className="ml-auto flex gap-2">
                  <button type="button" className="c-btn c-btn-borde" onClick={() => resolver(s, false)}>
                    <X size={15} /> {s.tipo === "efectivo" ? "Anular reserva" : "Rechazar"}
                  </button>
                  <button type="button" className="c-btn c-btn-turquesa" disabled={Boolean(bloqueo)} onClick={() => resolver(s, true)}>
                    <Check size={15} /> {s.tipo === "efectivo" ? "Registrar pago" : "Aprobar"}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {resueltas.length > 0 && (
        <div className="border-t border-[var(--linea)] bg-[var(--arena)] px-4 py-4 sm:px-5">
          <h3 className="text-[0.82rem] font-bold">Resueltas</h3>
          <ul className="mt-1 divide-y divide-[var(--linea)]">
            {resueltas.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[0.78rem]">
                <span className="min-w-0 font-semibold">
                  {describirSolicitud(club, s).titulo}
                  <span className="c-suave font-medium"> · {socioDe(club, s.socioId).familia}</span>
                </span>
                <InsigniaSolicitud solicitud={s} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
