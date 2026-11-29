import { CalendarClock, Check, Receipt, UserPlus, X } from "lucide-react";
import { type Solicitud } from "./datos";
import {
  describirSolicitud,
  enMora,
  fechaCorta,
  impedimento,
  numero,
  plural,
  puntosDe,
  socioDe,
  titularDe,
  type Accion,
  type Club,
} from "./club";
import { InsigniaSolicitud, Pildoras } from "./piezas";

export type FiltroSolicitudes = "todas" | Solicitud["tipo"];
export type FiltroDirectorio = "todos" | "aldia" | "pendiente" | "restringidos" | "enlinea";

type PropsBandeja = { club: Club; despachar: (accion: Accion) => void; avisar: (mensaje: string) => void };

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
          const socio = socioDe(club, s.socioId);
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
                    {socio.familia} · #{socio.contrato}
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
    enlinea: (s) => Boolean(s.inscripcion),
  };
  const opciones: [FiltroDirectorio, string][] = [
    ["todos", "Todos"],
    ["aldia", "Al día"],
    ["pendiente", "Cuota pendiente"],
    ["restringidos", "Restringidos"],
    ["enlinea", "Altas en línea"],
  ];
  const visibles = club.socios.filter(cumple[filtro]).sort((a, b) => Number(Boolean(b.inscripcion)) - Number(Boolean(a.inscripcion)));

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
                      <p className="whitespace-nowrap font-bold">#{s.contrato}</p>
                      <p className="c-suave text-[0.76rem]">{s.familia}</p>
                      <p className="c-suave text-[0.72rem]">
                        {titularDe(s).nombre} · {s.telefono} · {plural(s.grupo.length, "autorizado")}
                      </p>
                      {s.inscripcion && <span className="c-insignia c-azul mt-1">Alta en línea</span>}
                    </td>
                    <td className="py-3 pr-3 font-semibold">{s.nivel}</td>
                    <td className="py-3 pr-3 text-right">
                      <p className="font-bold">{numero(puntos.disponibles)}</p>
                      <p className="c-suave text-[0.72rem]">de {numero(puntos.asignados)}</p>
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
