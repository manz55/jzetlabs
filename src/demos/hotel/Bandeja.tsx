import { useState } from "react";
import { cuentaDe, fecha, hoyIso, momento, quetzalesExactos, textoHuespedes, textoNoches } from "./cuentas";
import { EXTRAS, NOMBRE_ESTADO_RESERVA, NOMBRE_SOLICITUD, PASOS_SOLICITUD, tipoDeCuarto, type Reserva, type Solicitud } from "./datos";
import { impedimentoDeEntrada, type Controles } from "./estado";

const FILTROS_SOLICITUD = [
  { id: "abiertas", nombre: "Abiertas", pasa: (s: Solicitud) => s.estado !== "atendido" },
  { id: "atendidas", nombre: "Atendidas", pasa: (s: Solicitud) => s.estado === "atendido" },
] as const;

const FILTROS_RESERVA = [
  { id: "nuevas", nombre: "Nuevas", pasa: (r: Reserva) => r.estado === "nueva" },
  { id: "llegadas", nombre: "Llegan hoy", pasa: (r: Reserva) => r.entrada === hoyIso() && (r.estado === "nueva" || r.estado === "confirmada") },
  { id: "casa", nombre: "En casa", pasa: (r: Reserva) => r.estado === "hospedada" },
  { id: "todas", nombre: "Todas", pasa: () => true },
] as const;

function TarjetaSolicitud({ controles, solicitud }: { controles: Controles; solicitud: Solicitud }) {
  const reserva = controles.hotel.reservas.find((r) => r.codigo === solicitud.reserva);
  return (
    <li className="ca-linea-lista">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold tabular-nums">
          {NOMBRE_SOLICITUD[solicitud.tipo]}, habitación {reserva?.cuarto}
        </p>
        <span className="ca-estado" data-estado={solicitud.estado}>
          {PASOS_SOLICITUD.find((p) => p.id === solicitud.estado)!.nombre}
        </span>
      </div>
      <p className="mt-1 text-[0.92rem] tabular-nums">{solicitud.detalle}</p>
      <p className="ca-suave text-[0.82rem] tabular-nums">
        {reserva?.nombre}, pedido {momento(solicitud.creada)}
      </p>
      {solicitud.estado !== "atendido" && (
        <div className="mt-3 flex flex-wrap gap-2">
          {solicitud.estado === "solicitado" && (
            <button type="button" className="ca-boton ca-boton-chico" onClick={() => controles.avanzarSolicitud(solicitud.id, "en-camino")}>
              Marcar en camino
            </button>
          )}
          <button type="button" className="ca-boton ca-boton-linea ca-boton-chico" onClick={() => controles.avanzarSolicitud(solicitud.id, "atendido")}>
            Marcar atendida
          </button>
        </div>
      )}
    </li>
  );
}

function TarjetaReserva({ controles, reserva }: { controles: Controles; reserva: Reserva }) {
  const c = cuentaDe(reserva);
  const impedimento = impedimentoDeEntrada(controles.hotel, reserva);
  const pre = reserva.preCheckin;
  return (
    <li className="ca-linea-lista tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          {reserva.codigo}, {reserva.nombre}
        </p>
        <span className="ca-estado" data-estado={reserva.estado}>
          {NOMBRE_ESTADO_RESERVA[reserva.estado]}
        </span>
      </div>
      <p className="mt-1 text-[0.92rem]">
        {reserva.cuarto}, {tipoDeCuarto(reserva.cuarto).nombre}
      </p>
      <p className="ca-suave text-[0.85rem]">
        Del {fecha(reserva.entrada)} al {fecha(reserva.salida)}, {textoNoches(c.noches)}, {textoHuespedes(reserva.huespedes)}
      </p>
      <p className="ca-suave text-[0.85rem]">
        {quetzalesExactos(c.total)}, {reserva.pago}
      </p>
      {reserva.extras.length > 0 && <p className="ca-suave text-[0.85rem]">Extras: {EXTRAS.filter((x) => reserva.extras.includes(x.id)).map((x) => x.nombre).join(", ")}</p>}
      <p className="ca-suave text-[0.85rem]">
        Tel. {reserva.telefono}, creada {momento(reserva.creada)}
      </p>
      {pre && (
        <div className="ca-nota mt-2 text-[0.85rem]">
          <p className="font-semibold">Pre check-in recibido</p>
          <p>
            Llega {pre.llegada.toLowerCase()}, {pre.documento} {pre.numero}
          </p>
          <p>
            Almohada {pre.almohada.toLowerCase()}. {pre.alergias || "Sin alergias anotadas"}
          </p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {reserva.estado === "nueva" && (
          <button type="button" className="ca-boton ca-boton-chico" onClick={() => controles.confirmar(reserva.codigo)}>
            Confirmar reserva
          </button>
        )}
        {reserva.estado === "confirmada" && (
          <button type="button" className="ca-boton ca-boton-chico" disabled={Boolean(impedimento)} onClick={() => controles.registrarEntrada(reserva)}>
            Registrar entrada y cobro
          </button>
        )}
        {reserva.estado === "hospedada" && (
          <button type="button" className="ca-boton ca-boton-chico" onClick={() => controles.registrarSalida(reserva)}>
            Registrar salida
          </button>
        )}
        {(reserva.estado === "nueva" || reserva.estado === "confirmada") && (
          <button type="button" className="ca-boton ca-boton-linea ca-boton-chico" onClick={() => controles.cancelar(reserva.codigo)}>
            Cancelar
          </button>
        )}
        {reserva.estado === "confirmada" && impedimento && <p className="ca-alerta w-full text-[0.82rem]">{impedimento}</p>}
      </div>
    </li>
  );
}

export default function Bandeja({ controles }: { controles: Controles }) {
  const { solicitudes, reservas } = controles.hotel;
  const [parte, setParte] = useState<"solicitudes" | "reservas">("reservas");
  const [filtroSolicitud, setFiltroSolicitud] = useState<(typeof FILTROS_SOLICITUD)[number]["id"]>("abiertas");
  const [filtroReserva, setFiltroReserva] = useState<(typeof FILTROS_RESERVA)[number]["id"]>(() => (reservas.some((r) => r.estado === "nueva") ? "nuevas" : "llegadas"));
  const abiertas = solicitudes.filter(FILTROS_SOLICITUD[0].pasa).length;
  const nuevas = reservas.filter(FILTROS_RESERVA[0].pasa).length;
  const listaSolicitudes = solicitudes.filter(FILTROS_SOLICITUD.find((f) => f.id === filtroSolicitud)!.pasa);
  const listaReservas = reservas.filter(FILTROS_RESERVA.find((f) => f.id === filtroReserva)!.pasa).sort((a, b) => b.creada.localeCompare(a.creada));

  return (
    <section id="ca-bandeja" className="ca-ficha p-5 sm:p-6" aria-label="Bandeja de reservas y solicitudes">
      <h2 className="ca-h2-chico">Bandeja del turno</h2>
      <div className="ca-pestanas mt-4 tabular-nums" role="group" aria-label="Qué ver">
        <button type="button" aria-pressed={parte === "reservas"} onClick={() => setParte("reservas")}>
          Reservas, {nuevas} {nuevas === 1 ? "nueva" : "nuevas"}
        </button>
        <button type="button" aria-pressed={parte === "solicitudes"} onClick={() => setParte("solicitudes")}>
          Solicitudes, {abiertas} {abiertas === 1 ? "abierta" : "abiertas"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtro">
        {parte === "solicitudes"
          ? FILTROS_SOLICITUD.map((f) => (
              <button key={f.id} type="button" className="ca-pildora tabular-nums" aria-pressed={filtroSolicitud === f.id} onClick={() => setFiltroSolicitud(f.id)}>
                {f.nombre} {solicitudes.filter(f.pasa).length}
              </button>
            ))
          : FILTROS_RESERVA.map((f) => (
              <button key={f.id} type="button" className="ca-pildora tabular-nums" aria-pressed={filtroReserva === f.id} onClick={() => setFiltroReserva(f.id)}>
                {f.nombre} {reservas.filter(f.pasa).length}
              </button>
            ))}
      </div>
      <ul className="ca-bandeja mt-4 grid gap-3" aria-live="polite">
        {parte === "solicitudes" ? listaSolicitudes.map((s) => <TarjetaSolicitud key={s.id} controles={controles} solicitud={s} />) : listaReservas.map((r) => <TarjetaReserva key={r.codigo} controles={controles} reserva={r} />)}
      </ul>
      {(parte === "solicitudes" ? listaSolicitudes : listaReservas).length === 0 && <p className="ca-suave mt-2">Nada pendiente en este filtro.</p>}
    </section>
  );
}
