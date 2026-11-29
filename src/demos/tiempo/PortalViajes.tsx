import { useState } from "react";
import { ArrowRight, CalendarDays, Clock, QrCode, Send, Ship, Users } from "lucide-react";
import { type DatosSolicitud, type Estadia } from "./datos";
import {
  composicion,
  describirSolicitud,
  enMoneda,
  enumerar,
  numero,
  pagoPendienteDe,
  pasesSinCostoLibres,
  planDe,
  plural,
  rangoFechas,
  resortDe,
  ventanaDe,
} from "./club";
import { Campo } from "./formulario";
import ModalGestion from "./ModalGestion";
import { ModalPago, ModalTraslado } from "./ModalesPortal";
import PaseDigital from "./PaseDigital";
import { InsigniaEstadia, InsigniaSolicitud } from "./piezas";
import { Billetera, CuotaAnual, Historial, Inscripcion, MisPagos } from "./PortalPagos";
import { errorDeDocumento, errorDeEdad, errorDeNombre } from "./validaciones";
import type { PropsPortal } from "./VistaPortal";

type Ventana = { tipo: "pase"; estadiaId: string } | { tipo: "gestion"; estadiaId: string } | { tipo: "traslado" } | { tipo: "pago" };

export default function PortalViajes({ onExplorar, ...props }: PropsPortal & { onExplorar: () => void }) {
  const { club, socio, despachar, avisar } = props;
  const [ventana, setVentana] = useState<Ventana | null>(null);
  const cerrar = () => setVentana(null);

  function solicitar(datos: DatosSolicitud, mensaje: string) {
    despachar({ tipo: "solicitar", socioId: socio.id, datos });
    cerrar();
    avisar(mensaje);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="grid min-w-0 gap-6 lg:col-span-7">
        <Reservas
          {...props}
          onExplorar={onExplorar}
          onPase={(estadiaId) => setVentana({ tipo: "pase", estadiaId })}
          onGestion={(estadiaId) => setVentana({ tipo: "gestion", estadiaId })}
        />
        <PaseDeInvitado {...props} onSolicitar={(datos) => solicitar(datos, "Pase solicitado. Queda pendiente de validación del Club.")} />
      </div>
      <div className="grid min-w-0 gap-6 lg:col-span-5">
        <Billetera {...props} onTrasladar={() => setVentana({ tipo: "traslado" })} />
        <MisPagos {...props} />
        <Historial {...props} />
        {socio.inscripcion && <Inscripcion {...props} />}
        <CuotaAnual {...props} onReportar={() => setVentana({ tipo: "pago" })} />
      </div>

      {ventana?.tipo === "pase" && <PaseDigital club={club} estadiaId={ventana.estadiaId} alCerrar={cerrar} />}
      {ventana?.tipo === "gestion" && (
        <ModalGestion
          club={club}
          socio={socio}
          estadia={club.estadias.find((e) => e.id === ventana.estadiaId)!}
          alCerrar={cerrar}
          alRecargar={() => {
            cerrar();
            props.onRecargar();
          }}
          alEnviar={(datos) => solicitar(datos, "Solicitud enviada. Queda pendiente de aprobación del Club.")}
        />
      )}
      {ventana?.tipo === "traslado" && (
        <ModalTraslado
          club={club}
          socio={socio}
          alCerrar={cerrar}
          alConfirmar={() => {
            despachar({ tipo: "trasladarPuntos", socioId: socio.id });
            cerrar();
            avisar("Puntos trasladados a 2027. Ya aparece en su historial.");
          }}
        />
      )}
      {ventana?.tipo === "pago" && (
        <ModalPago
          socio={socio}
          alCerrar={cerrar}
          alEnviar={(datos) => solicitar(datos, "Comprobante enviado. Queda en verificación por el Club.")}
        />
      )}
    </div>
  );
}

function Reservas({
  club,
  socio,
  onPase,
  onGestion,
  onExplorar,
}: PropsPortal & { onPase: (id: string) => void; onGestion: (id: string) => void; onExplorar: () => void }) {
  const propias = club.estadias.filter((e) => e.socioId === socio.id).sort((a, b) => a.entrada.localeCompare(b.entrada));
  const activas = propias.filter((e) => e.estado !== "checkout");
  const anteriores = propias.filter((e) => e.estado === "checkout");

  return (
    <section className="grid gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="c-serif text-[1.35rem]">Mis reservas activas</h2>
        <span className="c-suave text-[0.8rem] font-semibold">{plural(activas.length, "activa")}</span>
      </div>
      {activas.length === 0 && (
        <div className="c-tarjeta grid justify-items-center gap-3 p-8 text-center">
          <CalendarDays size={28} className="c-suave" />
          <p className="c-suave text-[0.88rem]">Todavía no tiene viajes reservados.</p>
          <button type="button" className="c-btn c-btn-turquesa" onClick={onExplorar}>
            Explorar fechas <ArrowRight size={15} />
          </button>
        </div>
      )}
      {activas.map((estadia) => (
        <TarjetaReserva
          key={estadia.id}
          club={club}
          estadia={estadia}
          onPase={() => onPase(estadia.id)}
          onGestion={() => onGestion(estadia.id)}
        />
      ))}
      {anteriores.length > 0 && (
        <div className="c-tarjeta px-5 py-4">
          <h3 className="text-[0.82rem] font-bold">Viajes anteriores</h3>
          <ul className="mt-1 divide-y divide-[var(--linea)]">
            {anteriores.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[0.8rem]">
                <span className="font-semibold">
                  {e.villa} <span className="c-suave font-medium">· {rangoFechas(e.entrada, e.salida)}</span>
                </span>
                <InsigniaEstadia estado={e.estado} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function TarjetaReserva({
  club,
  estadia,
  onPase,
  onGestion,
}: Pick<PropsPortal, "club"> & { estadia: Estadia; onPase: () => void; onGestion: () => void }) {
  const resort = resortDe(estadia.resortId);
  const solicitudes = club.solicitudes.filter((s) => "estadiaId" in s && s.estadiaId === estadia.id);
  const porPagar = pagoPendienteDe(club, estadia.id);
  const ventana = ventanaDe(estadia);

  return (
    <article className="c-tarjeta overflow-hidden">
      <div className="grid sm:grid-cols-[11rem_minmax(0,1fr)]">
        <img src={resort.foto} alt={resort.nombre} loading="lazy" className="h-40 w-full object-cover sm:h-full sm:min-h-full" />
        <div className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="c-serif text-[1.2rem] leading-tight">{estadia.villa}</h3>
              <p className="c-suave text-[0.8rem]">
                {resort.nombre} · {estadia.id}
              </p>
            </div>
            <InsigniaEstadia estado={estadia.estado} />
          </div>
          <ul className="mt-3 grid gap-1.5 text-[0.82rem]">
            <li className="flex items-start gap-2 font-bold">
              <CalendarDays size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
              {rangoFechas(estadia.entrada, estadia.salida)} ·{" "}
              {estadia.puntos > 0 ? `${numero(estadia.puntos)} pts` : "pagada con dinero"}
            </li>
            <li className="flex items-start gap-2">
              <Users size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
              <span>
                {composicion(estadia.huespedes)}
                <span className="c-suave block">
                  {estadia.esInvitado && "Invitado: "}
                  {enumerar(estadia.huespedes.map((p) => p.nombre.split(" ")[0]))}
                </span>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Clock size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
              <span>
                Llegada {ventana.llegada}
                <span className="block">
                  Salida {ventana.regreso}
                  {estadia.horaSalida && " (late check-out)"}
                </span>
              </span>
            </li>
            {estadia.traslado && (
              <li className="flex items-start gap-2">
                <Ship size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
                {estadia.traslado}
              </li>
            )}
          </ul>
        </div>
      </div>
      {solicitudes.length > 0 && (
        <ul className="grid gap-2 border-t border-[var(--linea)] px-4 py-3 sm:px-5">
          {solicitudes.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 text-[0.8rem]">
              <span className="font-semibold">{describirSolicitud(club, s).titulo}</span>
              <InsigniaSolicitud solicitud={s} />
            </li>
          ))}
        </ul>
      )}
      {porPagar && (
        <p className="border-t border-[var(--linea)] bg-[#fffbeb] px-4 py-3 text-[0.8rem] font-bold text-[#92400e] sm:px-5">
          Falta pagar {enMoneda(porPagar, porPagar.moneda)} · {porPagar.metodo}
        </p>
      )}
      <div className="grid gap-2 border-t border-[var(--linea)] bg-[var(--arena)] p-3 sm:grid-cols-2 sm:px-5">
        <button type="button" className="c-btn c-btn-carbon" onClick={onPase}>
          <QrCode size={15} /> Ver Pase QR
        </button>
        <button type="button" className="c-btn c-btn-borde" onClick={onGestion} disabled={estadia.estado === "transito"}>
          <Send size={15} /> Gestionar reserva
        </button>
      </div>
    </article>
  );
}

function PaseDeInvitado({ club, socio, onSolicitar }: PropsPortal & { onSolicitar: (datos: DatosSolicitud) => void }) {
  const pases = club.solicitudes.flatMap((s) => (s.tipo === "pase" && s.socioId === socio.id ? [s] : []));
  const cedibles = club.estadias.filter(
    (e) =>
      e.socioId === socio.id &&
      e.estado === "confirmada" &&
      !e.esInvitado &&
      !pases.some((p) => p.estadiaId === e.id && p.estado === "pendiente"),
  );
  const [nombre, setNombre] = useState("");
  const [documento, setDocumento] = useState("");
  const [edad, setEdad] = useState("");
  const [elegida, setElegida] = useState("");
  const estadiaId = cedibles.some((e) => e.id === elegida) ? elegida : (cedibles[0]?.id ?? "");
  const completo =
    !errorDeNombre(nombre) && !errorDeDocumento(documento) && !errorDeEdad(edad, 18) && estadiaId !== "" && !socio.restringido;
  const incluidos = planDe(socio).pasesSinCosto;
  const libres = pasesSinCostoLibres(club, socio);

  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <form
        className="grid gap-3"
        onSubmit={(evento) => {
          evento.preventDefault();
          if (!completo) return;
          onSolicitar({ tipo: "pase", estadiaId, invitado: nombre.trim(), documento: documento.trim(), edad: Number(edad) });
          setNombre("");
          setDocumento("");
          setEdad("");
        }}
      >
        <div>
          <h2 className="c-serif text-[1.35rem]">Pase de invitado</h2>
          <p className="c-suave text-[0.8rem]">
            Para ceder una reserva a alguien que viajará sin usted.{" "}
            <b>
              {incluidos === 0
                ? "Su nivel no incluye pases sin costo."
                : `${libres} de ${incluidos} pases sin costo disponibles.`}
            </b>
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[2fr_2fr_1fr]">
          <Campo etiqueta="Nombre del invitado">
            <input className="c-campo" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="off" />
          </Campo>
          <Campo etiqueta="DPI o pasaporte">
            <input className="c-campo" value={documento} onChange={(e) => setDocumento(e.target.value)} autoComplete="off" />
          </Campo>
          <Campo etiqueta="Edad">
            <input className="c-campo" inputMode="numeric" value={edad} onChange={(e) => setEdad(e.target.value)} />
          </Campo>
        </div>
        <Campo etiqueta="Reserva a ceder">
          <select className="c-campo" value={estadiaId} onChange={(e) => setElegida(e.target.value)} disabled={cedibles.length === 0}>
            {cedibles.length === 0 && <option value="">Sin reservas disponibles para ceder</option>}
            {cedibles.map((e) => (
              <option key={e.id} value={e.id}>
                {e.villa} · {rangoFechas(e.entrada, e.salida)}
              </option>
            ))}
          </select>
        </Campo>
        {socio.restringido && (
          <p className="text-[0.8rem] font-semibold text-[#991b1b]">
            Las reservas del contrato están restringidas hasta regularizar la cuota.
          </p>
        )}
        {incluidos > 0 && libres === 0 && (
          <p className="c-suave text-[0.8rem]">Ya usó sus pases sin costo. El Club le confirmará el cargo al validar.</p>
        )}
        <p className="c-suave text-[0.76rem]">El invitado responsable debe ser mayor de edad.</p>
        <button type="submit" className="c-btn c-btn-turquesa" disabled={!completo}>
          <Send size={15} /> Solicitar pase de invitado
        </button>
      </form>

      {pases.length > 0 && (
        <ul className="mt-5 divide-y divide-[var(--linea)] border-t border-[var(--linea)]">
          {pases.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="min-w-0">
                <p className="text-[0.84rem] font-bold">{p.invitado}</p>
                <p className="c-suave text-[0.76rem]">{describirSolicitud(club, p).detalle}</p>
              </div>
              <InsigniaSolicitud solicitud={p} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

