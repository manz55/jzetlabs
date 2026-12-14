import { useState } from "react";
import { CalendarClock, MapPin, MessageCircle } from "lucide-react";
import { Pildoras, SelloEstado } from "./Comunes";
import { FILTROS_SOLICITUD, TECNICOS, buscarServicio, etiquetaDia, momentoDe, nombreTecnico, q, type FiltroSolicitud } from "./datos";
import type { Controles, Solicitud } from "./estado";

const coincide = (s: Solicitud, f: FiltroSolicitud) => {
  if (f === "Todas") return true;
  if (f === "Terminadas") return s.estado === "Terminada";
  if (f === "Por aprobar") return s.estado === "Cotizada";
  return s.estado !== "Terminada" && s.estado !== "Cotizada";
};

function Acciones({ s, b }: { s: Solicitud; b: Controles }) {
  const servicio = buscarServicio(s.servicioId);
  const [tecnico, setTecnico] = useState(TECNICOS[0].id);
  const [monto, setMonto] = useState(servicio.desde * 4);

  if (s.estado === "Nueva") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <select value={tecnico} onChange={(e) => setTecnico(e.target.value)} aria-label="Técnico" className="min-h-10 rounded-full border border-[var(--linea)] bg-white px-3 text-sm font-bold text-[var(--tinta)]">
          {TECNICOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </select>
        <button type="button" onClick={() => b.agendar(s.codigo, tecnico)} className="tc-boton tc-boton-chico">Agendar visita</button>
      </div>
    );
  }
  if (s.estado === "Agendada") return <button type="button" onClick={() => b.enCamino(s.codigo)} className="tc-boton tc-boton-chico">Marcar en camino</button>;
  if (s.estado === "En camino" && servicio.fijo) return <button type="button" onClick={() => b.terminar(s.codigo)} className="tc-boton tc-boton-chico">Terminar y cobrar {q(servicio.desde)}</button>;
  if (s.estado === "En camino") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-2 text-sm font-bold text-[var(--tinta)]">
          Q
          <input type="number" min={servicio.desde} step={10} value={monto} onChange={(e) => setMonto(Number(e.target.value))} aria-label="Monto de la reparación" className="min-h-10 w-24 rounded-full border border-[var(--linea)] bg-white px-3 text-sm" />
        </label>
        <button type="button" onClick={() => b.cotizar(s.codigo, Math.max(servicio.desde, monto))} className="tc-boton tc-boton-chico">Enviar cotización</button>
      </div>
    );
  }
  if (s.estado === "Cotizada") return <button type="button" onClick={() => b.aprobar(s.codigo)} className="tc-boton tc-boton-chico tc-boton-linea">Cliente aprobó por teléfono</button>;
  if (s.estado === "Aprobada") return <button type="button" onClick={() => b.terminar(s.codigo)} className="tc-boton tc-boton-chico">Terminar y cobrar {q(s.cotizacion ?? 0)}</button>;
  return null;
}

function Tarjeta({ s, b }: { s: Solicitud; b: Controles }) {
  const servicio = buscarServicio(s.servicioId);
  return (
    <article className="tc-tarjeta grid min-w-0 gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold">{s.codigo}, {momentoDe(s.creada)}</p>
          <h3 className="tc-h3 mt-1">{s.cliente}</h3>
        </div>
        <SelloEstado estado={s.estado} />
      </div>
      <div className="grid gap-1 border-y border-[var(--linea)] py-3 text-sm">
        <b className="text-[var(--tinta)]">{servicio.nombre}</b>
        <span>{s.equipo}</span>
        <span>{s.falla}</span>
      </div>
      <dl className="grid gap-1.5 text-sm">
        <div className="flex items-start gap-2"><CalendarClock size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><dd>{etiquetaDia(s.fecha)}, {s.franja}{s.tecnicoId ? `, ${nombreTecnico(s.tecnicoId)}` : ", sin técnico"}</dd></div>
        <div className="flex items-start gap-2"><MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><dd>{s.zona}</dd></div>
        <div className="flex items-start gap-2"><MessageCircle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><dd>{s.whatsapp}</dd></div>
      </dl>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          {s.estado === "Terminada" ? <>Cobrado con {s.metodo}: <b className="tc-precio !text-base">{q(s.total ?? 0)}</b></> : s.cotizacion ? <>Cotizado: <b className="tc-precio !text-base">{q(s.cotizacion)}</b></> : <>Pagará con {s.metodo}</>}
        </p>
        <Acciones s={s} b={b} />
      </div>
    </article>
  );
}

export default function Solicitudes({ b, filtro, alFiltrar }: { b: Controles; filtro: FiltroSolicitud; alFiltrar: (f: FiltroSolicitud) => void }) {
  const lista = b.solicitudes.filter((s) => coincide(s, filtro));
  return (
    <section className="grid min-w-0 content-start gap-4">
      <Pildoras nombre="Filtrar solicitudes" opciones={FILTROS_SOLICITUD} actual={filtro} alElegir={alFiltrar} />
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {lista.map((s) => <Tarjeta key={s.codigo} s={s} b={b} />)}
      </div>
      {!lista.length && <p className="tc-vacio">No hay solicitudes en esta vista.</p>}
    </section>
  );
}
