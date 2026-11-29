import { CalendarClock, Check, QrCode, Receipt, UserPlus, X } from "lucide-react";
import { HOY, type Estadia, type EstadoEstadia, type Solicitud } from "./datos";
import {
  contratoCorto,
  describirSolicitud,
  enMora,
  fechaCorta,
  impedimento,
  llegaEstaSemana,
  numero,
  puntosDe,
  rangoFechas,
  resortDe,
  type Accion,
  type Club,
} from "./club";
import { InsigniaSolicitud, Pildoras } from "./piezas";

export type FiltroReservas = "todas" | "hoy" | "semana" | "resort" | "invitados" | "salidas";
export type FiltroSolicitudes = "todas" | Solicitud["tipo"];
export type FiltroDirectorio = "todos" | "aldia" | "pendiente" | "restringidos";

const CUMPLE_RESERVA: Record<FiltroReservas, (e: Estadia) => boolean> = {
  todas: () => true,
  hoy: (e) => e.estado === "confirmada" && e.entrada === HOY,
  semana: llegaEstaSemana,
  resort: (e) => e.estado === "checkin",
  invitados: (e) => Boolean(e.invitado),
  salidas: (e) => e.estado === "checkout",
};

const NOMBRES_RESERVA: [FiltroReservas, string][] = [
  ["todas", "Todas"],
  ["hoy", "Llegan hoy"],
  ["semana", "Próximos 7 días"],
  ["resort", "En resort"],
  ["invitados", "Invitados"],
  ["salidas", "Check-out"],
];

type PropsBandeja = { club: Club; despachar: (accion: Accion) => void; avisar: (mensaje: string) => void };

export function Reservas({
  club,
  despachar,
  avisar,
  filtro,
  onFiltro,
  onPase,
}: PropsBandeja & { filtro: FiltroReservas; onFiltro: (f: FiltroReservas) => void; onPase: (id: string) => void }) {
  const visibles = club.estadias
    .filter(CUMPLE_RESERVA[filtro])
    .sort((a, b) => Number(a.estado === "checkout") - Number(b.estado === "checkout") || a.entrada.localeCompare(b.entrada));

  return (
    <>
      <div className="border-b border-[var(--linea)] px-4 py-3 sm:px-5">
        <Pildoras
          etiqueta="Filtrar reservas"
          activa={filtro}
          onElegir={onFiltro}
          opciones={NOMBRES_RESERVA.map(([id, texto]) => ({
            id,
            texto: `${texto} (${club.estadias.filter(CUMPLE_RESERVA[id]).length})`,
          }))}
        />
      </div>
      {visibles.length === 0 ? (
        <p className="c-suave p-8 text-center text-[0.88rem]">No hay reservas en este filtro.</p>
      ) : (
        <ul className="divide-y divide-[var(--linea)] xl:max-h-[46rem] xl:overflow-y-auto">
          {visibles.map((e) => (
            <FilaReserva
              key={e.id}
              club={club}
              estadia={e}
              onPase={() => onPase(e.id)}
              onEstado={(estado) => {
                despachar({ tipo: "cambiarEstado", estadiaId: e.id, estado });
                const mensajes: Record<EstadoEstadia, string> = {
                  confirmada: "Reserva devuelta a Confirmada.",
                  checkin: `Check-in registrado en ${e.villa}.`,
                  checkout: `Check-out registrado. ${e.villa} quedó libre.`,
                };
                avisar(mensajes[estado]);
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function FilaReserva({
  club,
  estadia,
  onEstado,
  onPase,
}: {
  club: Club;
  estadia: Estadia;
  onEstado: (estado: EstadoEstadia) => void;
  onPase: () => void;
}) {
  const socio = club.socios.find((s) => s.id === estadia.socioId)!;
  const resort = resortDe(estadia.resortId);
  const { estado } = estadia;
  const antesDeLlegada = estadia.entrada > HOY;

  return (
    <li className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-3 px-4 py-4 sm:px-5 md:grid-cols-[3.5rem_minmax(0,1.15fr)_minmax(0,1fr)_17.5rem]">
      <img src={resort.foto} alt={resort.nombre} loading="lazy" className="h-14 w-14 rounded-xl object-cover" />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-1.5">
          <span className="c-suave text-[0.72rem] font-bold">{estadia.id}</span>
          <span className={`c-insignia ${estadia.invitado ? "c-ambar" : "c-gris"}`}>{estadia.invitado ? "Invitado" : "Socio"}</span>
        </p>
        <p className="truncate text-[0.9rem] font-bold">{estadia.invitado?.nombre ?? socio.familia}</p>
        <p className="c-suave truncate text-[0.74rem]">
          {contratoCorto(socio)}
          {estadia.invitado && ` · ${socio.familia}`}
        </p>
      </div>
      <div className="col-span-2 min-w-0 md:col-span-1">
        <p className="truncate text-[0.84rem] font-bold">{estadia.villa}</p>
        <p className="c-suave text-[0.76rem]">{rangoFechas(estadia.entrada, estadia.salida)}</p>
        {(estadia.horaSalida || estadia.traslado) && (
          <p className="c-suave text-[0.72rem]">
            {[estadia.horaSalida && `Sale ${estadia.horaSalida}`, estadia.traslado].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>
      <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 md:col-span-1">
        <select
          className="c-campo !text-[0.8rem]"
          aria-label={`Estado de la reserva ${estadia.id}`}
          value={estado}
          disabled={estado === "checkout"}
          onChange={(e) => onEstado(e.target.value as EstadoEstadia)}
        >
          <option value="confirmada">Confirmada</option>
          <option value="checkin" disabled={estado === "confirmada" && antesDeLlegada}>
            Check-in realizado
          </option>
          <option value="checkout" disabled={estado === "confirmada"}>
            Check-out
          </option>
        </select>
        <button type="button" className="c-btn c-btn-borde" onClick={onPase} aria-label={`Abrir pase de acceso ${estadia.id}`}>
          <QrCode size={15} /> Pase
        </button>
        {estado === "confirmada" && antesDeLlegada && (
          <p className="c-suave col-span-2 text-[0.7rem]">Check-in desde el {fechaCorta(estadia.entrada)}</p>
        )}
      </div>
    </li>
  );
}

const ICONO_SOLICITUD = { pase: UserPlus, cambio: CalendarClock, pago: Receipt };

export function Solicitudes({
  club,
  despachar,
  avisar,
  filtro,
  onFiltro,
}: PropsBandeja & { filtro: FiltroSolicitudes; onFiltro: (f: FiltroSolicitudes) => void }) {
  const pendientes = club.solicitudes.filter((s) => s.estado === "pendiente");
  const delFiltro = (s: Solicitud) => filtro === "todas" || s.tipo === filtro;
  const abiertas = pendientes.filter(delFiltro);
  const resueltas = club.solicitudes.filter((s) => s.estado !== "pendiente" && delFiltro(s)).reverse();
  const opciones: [FiltroSolicitudes, string][] = [
    ["todas", "Todas"],
    ["pase", "Pases de invitado"],
    ["cambio", "Cambios y traslados"],
    ["pago", "Pagos"],
  ];

  function resolver(solicitud: Solicitud, aprobar: boolean) {
    despachar({ tipo: "resolver", solicitudId: solicitud.id, aprobar });
    avisar(`${describirSolicitud(club, solicitud).titulo}: ${aprobar ? "aprobada" : "rechazada"}.`);
  }

  return (
    <>
      <div className="border-b border-[var(--linea)] px-4 py-3 sm:px-5">
        <Pildoras
          etiqueta="Filtrar solicitudes"
          activa={filtro}
          onElegir={onFiltro}
          opciones={opciones.map(([id, texto]) => ({
            id,
            texto: `${texto} (${pendientes.filter((s) => id === "todas" || s.tipo === id).length})`,
          }))}
        />
      </div>
      {abiertas.length === 0 && (
        <p className="c-suave p-8 text-center text-[0.88rem]">No hay solicitudes por aprobar en este filtro.</p>
      )}
      <ul className="divide-y divide-[var(--linea)]">
        {abiertas.map((s) => {
          const socio = club.socios.find((x) => x.id === s.socioId)!;
          const { titulo, detalle } = describirSolicitud(club, s);
          const bloqueo = impedimento(club, s);
          const Icono = ICONO_SOLICITUD[s.tipo];
          return (
            <li key={s.id} className="grid gap-3 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="flex min-w-0 gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fef3c7] text-[#92400e]">
                  <Icono size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-[0.9rem] font-bold">{titulo}</p>
                  <p className="text-[0.78rem] font-semibold">
                    {socio.familia} · {contratoCorto(socio)}
                  </p>
                  <p className="c-suave break-words text-[0.76rem]">
                    {detalle} · Enviada el {fechaCorta(s.creada)}
                  </p>
                  {bloqueo && <p className="mt-1 text-[0.76rem] font-bold text-[#991b1b]">{bloqueo}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className="c-btn c-btn-turquesa" disabled={Boolean(bloqueo)} onClick={() => resolver(s, true)}>
                  <Check size={15} /> Aprobar
                </button>
                <button type="button" className="c-btn c-btn-borde" onClick={() => resolver(s, false)}>
                  <X size={15} /> Rechazar
                </button>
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
                  <span className="c-suave font-medium"> · {club.socios.find((x) => x.id === s.socioId)!.familia}</span>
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

export function Directorio({
  club,
  despachar,
  avisar,
  filtro,
  onFiltro,
}: PropsBandeja & { filtro: FiltroDirectorio; onFiltro: (f: FiltroDirectorio) => void }) {
  const cumple: Record<FiltroDirectorio, (s: Club["socios"][number]) => boolean> = {
    todos: () => true,
    aldia: (s) => !enMora(s),
    pendiente: enMora,
    restringidos: (s) => s.restringido,
  };
  const opciones: [FiltroDirectorio, string][] = [
    ["todos", "Todos"],
    ["aldia", "Al día"],
    ["pendiente", "Cuota pendiente"],
    ["restringidos", "Restringidos"],
  ];
  const visibles = club.socios.filter(cumple[filtro]);

  return (
    <>
      <div className="border-b border-[var(--linea)] px-4 py-3 sm:px-5">
        <Pildoras
          etiqueta="Filtrar socios"
          activa={filtro}
          onElegir={onFiltro}
          opciones={opciones.map(([id, texto]) => ({ id, texto: `${texto} (${club.socios.filter(cumple[id]).length})` }))}
        />
      </div>
      {visibles.length === 0 ? (
        <p className="c-suave p-8 text-center text-[0.88rem]">No hay contratos en este filtro.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-[0.82rem]">
            <thead>
              <tr className="c-suave border-b border-[var(--linea)] text-[0.72rem]">
                <th className="py-3 pl-5 pr-3 font-bold">Contrato y socio</th>
                <th className="py-3 pr-3 font-bold">Nivel</th>
                <th className="py-3 pr-3 text-right font-bold">Puntos disponibles</th>
                <th className="py-3 pr-3 font-bold">Pago</th>
                <th className="py-3 pr-5 font-bold">Reservas</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((s) => {
                const puntos = puntosDe(club, s);
                const mora = enMora(s);
                return (
                  <tr key={s.id} className="border-b border-[var(--linea)] last:border-0">
                    <td className="py-3 pl-5 pr-3">
                      <p className="font-bold">{contratoCorto(s)}</p>
                      <p className="c-suave text-[0.76rem]">{s.familia}</p>
                    </td>
                    <td className="py-3 pr-3 font-semibold">{s.nivel}</td>
                    <td className="py-3 pr-3 text-right">
                      <p className="font-bold">{numero(puntos.disponibles)}</p>
                      <p className="c-suave text-[0.72rem]">de {numero(puntos.anuales)}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`c-insignia whitespace-nowrap ${mora ? "c-rojo" : "c-verde"}`}>
                        {mora ? "Cuota pendiente" : "Al día"}
                      </span>
                      {s.cuota.estado === "verificacion" && (
                        <p className="mt-1 whitespace-nowrap text-[0.7rem] font-bold text-[#92400e]">Boleta en verificación</p>
                      )}
                    </td>
                    <td className="py-3 pr-5">
                      {s.restringido || mora ? (
                        <button
                          type="button"
                          className={`c-btn whitespace-nowrap ${s.restringido ? "c-btn-turquesa" : "c-btn-borde"}`}
                          onClick={() => {
                            despachar({ tipo: "restringir", socioId: s.id, restringido: !s.restringido });
                            avisar(`Reservas ${s.restringido ? "activadas" : "restringidas"} para ${s.familia}.`);
                          }}
                        >
                          {s.restringido ? "Activar reservas" : "Restringir reservas"}
                        </button>
                      ) : (
                        <span className="c-suave font-semibold">Activas</span>
                      )}
                      {s.restringido && <p className="mt-1 text-[0.7rem] font-bold text-[#991b1b]">Restringidas por mora</p>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
