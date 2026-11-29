import { useState } from "react";
import { ArrowRight, CalendarDays, Check, Clock, QrCode, Receipt, Send, Ship, Users, Wallet } from "lucide-react";
import { HORA_ENTRADA, HORA_SALIDA, type DatosSolicitud, type Estadia, type Socio } from "./datos";
import {
  capacidadDe,
  contratoCorto,
  describirSolicitud,
  enMora,
  fechaCorta,
  numero,
  pasesSinCostoLibres,
  planDe,
  puntosDe,
  rangoFechas,
  resortDe,
  venceCuota,
  type Accion,
  type Club,
} from "./club";
import { ModalCambio, ModalPago, ModalTraslado } from "./ModalesPortal";
import PaseDigital from "./PaseDigital";
import { InsigniaEstadia, InsigniaSolicitud } from "./piezas";

type Ventana = { tipo: "pase"; estadiaId: string } | { tipo: "cambio"; estadiaId: string } | { tipo: "traslado" } | { tipo: "pago" };

type PropsSocio = { club: Club; socio: Socio };

export default function VistaPortal({
  club,
  socio,
  onElegirSocio,
  despachar,
  avisar,
}: PropsSocio & {
  onElegirSocio: (id: string) => void;
  despachar: (accion: Accion) => void;
  avisar: (mensaje: string) => void;
}) {
  const [ventana, setVentana] = useState<Ventana | null>(null);
  const cerrar = () => setVentana(null);

  function solicitar(datos: DatosSolicitud, mensaje: string) {
    despachar({ tipo: "solicitar", socioId: socio.id, datos });
    cerrar();
    avisar(mensaje);
  }

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <Encabezado club={club} socio={socio} onElegirSocio={onElegirSocio} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="grid min-w-0 gap-6 lg:col-span-5">
          <Billetera club={club} socio={socio} onTrasladar={() => setVentana({ tipo: "traslado" })} />
          <Historial socio={socio} />
          <CuotaAnual club={club} socio={socio} onReportar={() => setVentana({ tipo: "pago" })} />
        </div>
        <div className="grid min-w-0 gap-6 lg:col-span-7">
          <Estadias
            club={club}
            socio={socio}
            onPase={(estadiaId) => setVentana({ tipo: "pase", estadiaId })}
            onCambio={(estadiaId) => setVentana({ tipo: "cambio", estadiaId })}
          />
          <Invitados
            key={socio.id}
            club={club}
            socio={socio}
            onSolicitar={(datos) => solicitar(datos, "Pase solicitado. Queda pendiente de validación del Club.")}
          />
        </div>
      </div>

      {ventana?.tipo === "pase" && <PaseDigital club={club} estadiaId={ventana.estadiaId} alCerrar={cerrar} />}
      {ventana?.tipo === "cambio" && (
        <ModalCambio
          club={club}
          estadia={club.estadias.find((e) => e.id === ventana.estadiaId)!}
          restringido={socio.restringido}
          alCerrar={cerrar}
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
    </main>
  );
}

function Encabezado({ club, socio, onElegirSocio }: PropsSocio & { onElegirSocio: (id: string) => void }) {
  const plan = planDe(socio);
  const mora = enMora(socio);
  const beneficios = plan.beneficios.filter((b) => !b.includes("puntos anuales"));
  return (
    <header className="c-tarjeta overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0">
          <p className="c-suave text-[0.78rem] font-semibold">Portal del Socio · {socio.titular}</p>
          <h1 className="c-serif mt-1 text-[1.9rem] leading-tight sm:text-[2.4rem]">{socio.familia}</h1>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={`c-insignia ${mora ? "c-rojo" : "c-verde"}`}>
              Estado de cuenta: {mora ? "Cuota pendiente" : "Al día"}
            </span>
            {socio.restringido && <span className="c-insignia c-rojo">Reservas restringidas</span>}
          </div>
        </div>
        <label className="c-etiqueta w-full sm:w-72">
          Contrato en consulta
          <select className="c-campo" value={socio.id} onChange={(e) => onElegirSocio(e.target.value)}>
            {club.socios.map((s) => (
              <option key={s.id} value={s.id}>
                {contratoCorto(s)} · {s.familia}
              </option>
            ))}
          </select>
        </label>
      </div>

      <dl className="grid grid-cols-1 gap-px border-y border-[var(--linea)] bg-[var(--linea)] sm:grid-cols-3">
        {[
          ["No. de contrato", `#${socio.contrato}`],
          ["Nivel", `${socio.nivel} · ${numero(plan.pts)} pts anuales`],
          ["Vigencia", `${socio.desde} – ${socio.desde + 15}`],
        ].map(([etiqueta, valor]) => (
          <div key={etiqueta} className="bg-white px-5 py-3.5 sm:px-6">
            <dt className="c-suave text-[0.72rem] font-semibold">{etiqueta}</dt>
            <dd className="text-[0.98rem] font-bold">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="bg-[var(--crema)] px-5 py-4 sm:px-6">
        <h2 className="text-[0.8rem] font-bold">Beneficios incluidos</h2>
        <ul className="mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {beneficios.map((b) => (
            <li key={b} className="flex items-start gap-2 text-[0.82rem]">
              <Check size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
              {b}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

function Billetera({ club, socio, onTrasladar }: PropsSocio & { onTrasladar: () => void }) {
  const puntos = puntosDe(club, socio);
  const tramos = [
    { texto: "Utilizados", valor: puntos.utilizados, color: "#a8a29e" },
    { texto: "Reservados", valor: puntos.reservados, color: "var(--dorado)" },
    { texto: "Trasladados", valor: puntos.trasladados, color: "#5eead4" },
    { texto: "Disponibles", valor: puntos.disponibles, color: "rgba(255,255,255,0.18)" },
  ].filter((t) => t.valor > 0);
  const enUso = Math.round(((puntos.utilizados + puntos.reservados) / puntos.anuales) * 100);

  return (
    <section className="rounded-[1.125rem] bg-[var(--carbon)] p-5 text-white sm:p-6">
      <h2 className="flex items-center gap-2 text-[0.85rem] font-bold">
        <Wallet size={16} className="text-[#f59e0b]" /> Billetera de Puntos 2026
      </h2>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[0.74rem] text-white/60">Puntos disponibles</p>
          <p className="text-[2.1rem] font-extrabold leading-tight">{numero(puntos.disponibles)}</p>
        </div>
        <div>
          <p className="text-[0.74rem] text-white/60">Puntos reservados</p>
          <p className="text-[2.1rem] font-extrabold leading-tight text-[#f59e0b]">{numero(puntos.reservados)}</p>
        </div>
      </div>

      <div
        className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/10"
        role="img"
        aria-label={tramos.map((t) => `${t.texto}: ${numero(t.valor)} puntos`).join(", ")}
      >
        {tramos.map((t) => (
          <span key={t.texto} style={{ width: `${(t.valor / puntos.anuales) * 100}%`, background: t.color }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.74rem] text-white/70">
        {tramos.map((t) => (
          <li key={t.texto} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: t.color }} />
            {t.texto} {numero(t.valor)}
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-white/10 pt-3 text-[0.78rem] text-white/70">
        {enUso}% de {numero(puntos.anuales)} pts en uso · Vencen el <b className="text-white">31 dic 2026</b>
      </p>
      <button type="button" className="c-btn c-btn-dorado mt-4 w-full" onClick={onTrasladar} disabled={puntos.disponibles === 0}>
        {puntos.disponibles === 0 ? "Sin puntos por transferir" : "Transferir puntos a 2027"} <ArrowRight size={15} />
      </button>
    </section>
  );
}

function Historial({ socio }: { socio: Socio }) {
  const movimientos = [...socio.movimientos].reverse().sort((a, b) => b.fecha.localeCompare(a.fecha));
  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <h2 className="text-[1rem] font-bold">Historial de movimientos de puntos</h2>
      <table className="mt-3 w-full text-left text-[0.8rem]">
        <thead>
          <tr className="c-suave border-b border-[var(--linea)] text-[0.72rem]">
            <th className="py-2 pr-3 font-bold">Fecha</th>
            <th className="py-2 pr-3 font-bold">Concepto</th>
            <th className="py-2 text-right font-bold">Puntos</th>
          </tr>
        </thead>
        <tbody>
          {movimientos.map((m) => (
            <tr key={m.id} className="border-b border-[var(--linea)] last:border-0">
              <td className="c-suave whitespace-nowrap py-2.5 pr-3">{fechaCorta(m.fecha)}</td>
              <td className="py-2.5 pr-3 font-semibold">{m.concepto}</td>
              <td className={`whitespace-nowrap py-2.5 text-right font-bold ${m.puntos > 0 ? "text-[#166534]" : ""}`}>
                {m.puntos > 0 ? "+" : ""}
                {numero(m.puntos)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function CuotaAnual({ club, socio, onReportar }: PropsSocio & { onReportar: () => void }) {
  const plan = planDe(socio);
  const { anio, estado } = socio.cuota;
  const mora = enMora(socio);
  const reporte = club.solicitudes.filter((s) => s.socioId === socio.id && s.tipo === "pago").at(-1);
  const proximoCobro = venceCuota(estado === "pagada" ? anio + 1 : anio);

  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[1rem] font-bold">
          <Receipt size={17} className="text-[var(--dorado)]" /> Cuota anual de mantenimiento
        </h2>
        {reporte && reporte.estado !== "aprobada" ? (
          <InsigniaSolicitud solicitud={reporte} />
        ) : (
          <span className={`c-insignia ${estado === "pagada" ? "c-verde" : mora ? "c-rojo" : "c-gris"}`}>
            {estado === "pagada" ? `Cuota ${anio} pagada` : mora ? `Cuota ${anio} vencida` : `Cuota ${anio} por cobrar`}
          </span>
        )}
      </div>
      <p className="mt-3 text-[1.6rem] font-extrabold leading-tight">
        ${numero(plan.mantenimientoUSD)} USD · Q{numero(plan.mantenimientoQ)}
      </p>
      <p className="c-suave mt-1 text-[0.82rem]">
        {mora ? `Venció el ${fechaCorta(venceCuota(anio))}` : `Próximo cobro: ${fechaCorta(proximoCobro)}`}
      </p>
      {estado === "verificacion" && reporte && (
        <p className="mt-3 rounded-xl bg-[#fffbeb] p-3 text-[0.8rem] text-[#92400e]">
          {describirSolicitud(club, reporte).detalle}. El Club confirmará el pago.
        </p>
      )}
      {estado === "pendiente" && reporte?.estado === "rechazada" && (
        <p className="mt-3 rounded-xl bg-[#fef2f2] p-3 text-[0.8rem] text-[#991b1b]">
          El Club no validó el comprobante ({describirSolicitud(club, reporte).detalle}). Revise el número y repórtelo de nuevo.
        </p>
      )}
      {estado === "pendiente" && (
        <button type="button" className="c-btn c-btn-turquesa mt-4 w-full" onClick={onReportar}>
          Reportar comprobante de pago
        </button>
      )}
    </section>
  );
}

function Estadias({
  club,
  socio,
  onPase,
  onCambio,
}: PropsSocio & { onPase: (id: string) => void; onCambio: (id: string) => void }) {
  const propias = club.estadias.filter((e) => e.socioId === socio.id).sort((a, b) => a.entrada.localeCompare(b.entrada));
  const activas = propias.filter((e) => e.estado !== "checkout");
  const anteriores = propias.filter((e) => e.estado === "checkout");

  return (
    <section className="grid gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="c-serif text-[1.35rem]">Mis estadías reservadas</h2>
        <span className="c-suave text-[0.8rem] font-semibold">{activas.length} activas</span>
      </div>
      {activas.length === 0 && (
        <div className="c-tarjeta grid justify-items-center gap-2 p-8 text-center">
          <CalendarDays size={28} className="c-suave" />
          <p className="c-suave text-[0.88rem]">No tiene estadías activas en este contrato.</p>
        </div>
      )}
      {activas.map((estadia) => (
        <TarjetaEstadia
          key={estadia.id}
          club={club}
          estadia={estadia}
          onPase={() => onPase(estadia.id)}
          onCambio={() => onCambio(estadia.id)}
        />
      ))}
      {anteriores.length > 0 && (
        <div className="c-tarjeta px-5 py-4">
          <h3 className="text-[0.82rem] font-bold">Estadías anteriores</h3>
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

function TarjetaEstadia({
  club,
  estadia,
  onPase,
  onCambio,
}: {
  club: Club;
  estadia: Estadia;
  onPase: () => void;
  onCambio: () => void;
}) {
  const resort = resortDe(estadia.resortId);
  const solicitudes = club.solicitudes.filter((s) => s.tipo !== "pago" && s.estadiaId === estadia.id);

  return (
    <article className="c-tarjeta overflow-hidden">
      <div className="grid sm:grid-cols-[12rem_minmax(0,1fr)]">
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
              {rangoFechas(estadia.entrada, estadia.salida)} · {numero(estadia.puntos)} pts
            </li>
            <li className="flex items-start gap-2">
              <Users size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
              {capacidadDe(club, estadia)}
              {estadia.invitado && ` · Invitado: ${estadia.invitado.nombre}`}
            </li>
            <li className="flex items-start gap-2">
              <Clock size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
              Check-in {HORA_ENTRADA} · Check-out {estadia.horaSalida ?? HORA_SALIDA}
              {estadia.horaSalida && " (late check-out)"}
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
      <div className="grid gap-2 border-t border-[var(--linea)] bg-[var(--arena)] p-3 sm:grid-cols-2 sm:px-5">
        <button type="button" className="c-btn c-btn-carbon" onClick={onPase}>
          <QrCode size={15} /> Ver Pase Digital QR
        </button>
        <button type="button" className="c-btn c-btn-borde" onClick={onCambio}>
          <Send size={15} /> Solicitar cambio o traslado
        </button>
      </div>
    </article>
  );
}

function Invitados({ club, socio, onSolicitar }: PropsSocio & { onSolicitar: (datos: DatosSolicitud) => void }) {
  const pases = club.solicitudes.flatMap((s) => (s.tipo === "pase" && s.socioId === socio.id ? [s] : []));
  const cedibles = club.estadias.filter(
    (e) =>
      e.socioId === socio.id &&
      e.estado === "confirmada" &&
      !e.invitado &&
      !pases.some((p) => p.estadiaId === e.id && p.estado === "pendiente"),
  );
  const [nombre, setNombre] = useState("");
  const [documento, setDocumento] = useState("");
  const [elegida, setElegida] = useState("");
  const estadiaId = cedibles.some((e) => e.id === elegida) ? elegida : (cedibles[0]?.id ?? "");
  const completo = nombre.trim().length >= 5 && documento.replace(/\s/g, "").length >= 6 && estadiaId !== "" && !socio.restringido;
  const incluidos = planDe(socio).pasesSinCosto;
  const libres = pasesSinCostoLibres(club, socio);

  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <h2 className="c-serif text-[1.35rem]">Beneficiarios y pases de invitado</h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {socio.beneficiarios.map((b) => (
          <li key={b.nombre} className="rounded-xl bg-[var(--crema)] px-3.5 py-2.5">
            <p className="text-[0.84rem] font-bold">{b.nombre}</p>
            <p className="c-suave text-[0.74rem]">{b.parentesco} · Autorizado en el contrato</p>
          </li>
        ))}
      </ul>

      <form
        className="mt-5 grid gap-3 border-t border-[var(--linea)] pt-5"
        onSubmit={(evento) => {
          evento.preventDefault();
          if (!completo) return;
          onSolicitar({ tipo: "pase", estadiaId, invitado: nombre.trim(), documento: documento.trim() });
          setNombre("");
          setDocumento("");
        }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[0.95rem] font-bold">Solicitar Pase de Invitado</h3>
          <p className="c-suave text-[0.76rem] font-semibold">
            {incluidos === 0
              ? "Su nivel no incluye pases sin costo"
              : `${libres} de ${incluidos} pases sin costo disponibles`}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="c-etiqueta">
            Nombre del invitado
            <input className="c-campo" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="off" />
          </label>
          <label className="c-etiqueta">
            DPI o pasaporte
            <input className="c-campo" value={documento} onChange={(e) => setDocumento(e.target.value)} autoComplete="off" />
          </label>
        </div>
        <label className="c-etiqueta">
          Estadía a ceder
          <select className="c-campo" value={estadiaId} onChange={(e) => setElegida(e.target.value)} disabled={cedibles.length === 0}>
            {cedibles.length === 0 && <option value="">Sin estadías disponibles para ceder</option>}
            {cedibles.map((e) => (
              <option key={e.id} value={e.id}>
                {e.villa} · {rangoFechas(e.entrada, e.salida)}
              </option>
            ))}
          </select>
        </label>
        {socio.restringido && (
          <p className="text-[0.8rem] font-semibold text-[#991b1b]">
            Las reservas del contrato están restringidas hasta regularizar la cuota.
          </p>
        )}
        {incluidos > 0 && libres === 0 && (
          <p className="c-suave text-[0.8rem]">Ya usó sus pases sin costo. El Club le confirmará el cargo al validar.</p>
        )}
        <button type="submit" className="c-btn c-btn-turquesa" disabled={!completo}>
          <Send size={15} /> Solicitar Pase de Invitado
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
