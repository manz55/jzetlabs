import { CalendarClock, MapPin, UserRound } from "lucide-react";
import { SelloEstado } from "./Comunes";
import { buscarServicio, etiquetaDia, momentoDe, nombreTecnico, q } from "./datos";
import type { Controles, Estado, Solicitud } from "./estado";

const PASOS = ["Solicitada", "Agendada", "En camino", "Terminada"] as const;
const AVANCE: Record<Estado, number> = { Nueva: 0, Agendada: 1, "En camino": 2, Cotizada: 2, Aprobada: 2, Terminada: 3 };

const mensajeDe = (s: Solicitud) => {
  const tecnico = nombreTecnico(s.tecnicoId);
  switch (s.estado) {
    case "Nueva": return "Recibimos su solicitud. Le confirmamos el técnico por WhatsApp en unos minutos.";
    case "Agendada": return `${tecnico} llega el ${etiquetaDia(s.fecha).toLowerCase()}, ${s.franja}.`;
    case "En camino": return `${tecnico} va en camino con su herramienta.`;
    case "Cotizada": return `${tecnico} revisó el equipo y le deja la cotización. Sin su aprobación no se cambia ninguna pieza.`;
    case "Aprobada": return "Aprobó la reparación. El técnico la termina en esta misma visita.";
    case "Terminada": return `Servicio terminado${s.terminada ? `, ${momentoDe(s.terminada)}` : ""}.`;
  }
};

function Tarjeta({ s, b }: { s: Solicitud; b: Controles }) {
  const servicio = buscarServicio(s.servicioId);
  const avance = AVANCE[s.estado];
  return (
    <article className="tc-tarjeta grid min-w-0 gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold">{s.codigo}, {momentoDe(s.creada)}</p>
          <h3 className="tc-h3 mt-1">{servicio.nombre}</h3>
        </div>
        <SelloEstado estado={s.estado} />
      </div>
      <ol className="tc-pasos" aria-label="Avance del servicio">
        {PASOS.map((p, i) => <li key={p} data-hecho={i <= avance ? "" : undefined}>{p}</li>)}
      </ol>
      <p className="text-sm">{mensajeDe(s)}</p>
      <dl className="grid gap-1.5 text-sm">
        <div className="flex items-start gap-2"><CalendarClock size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><dd>{etiquetaDia(s.fecha)}, {s.franja}</dd></div>
        <div className="flex items-start gap-2"><MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><dd>{s.zona}</dd></div>
        {s.tecnicoId && <div className="flex items-start gap-2"><UserRound size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><dd>{nombreTecnico(s.tecnicoId)}</dd></div>}
      </dl>
      {s.estado === "Cotizada" && (
        <div className="grid gap-3 rounded-2xl bg-[var(--acento-suave)] p-4">
          <p className="text-sm">Reparación completa, diagnóstico incluido: <b className="tc-precio">{q(s.cotizacion ?? 0)}</b></p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => b.aprobar(s.codigo)} className="tc-boton tc-boton-acento tc-boton-chico">Aprobar reparación</button>
            <button type="button" onClick={() => b.soloDiagnostico(s.codigo)} className="tc-boton tc-boton-linea tc-boton-chico">Pagar solo el diagnóstico, {q(servicio.desde)}</button>
          </div>
        </div>
      )}
      {s.estado === "Terminada" && (
        <p className="border-t border-[var(--linea)] pt-3 text-sm">Pagado con {s.metodo}: <b className="tc-precio !text-base">{q(s.total ?? 0)}</b></p>
      )}
    </article>
  );
}

export default function MiServicio({ b, alPedir }: { b: Controles; alPedir: () => void }) {
  const { resumen } = b;
  return (
    <main className="mx-auto min-h-[80vh] max-w-4xl px-4 py-10 sm:px-6">
      <p className="tc-sobre">{b.mias[0] ? `${b.mias[0].cliente}, ${b.mias[0].zona}` : "Su cuenta"}</p>
      <h1 className="tc-h2 mt-1">Mi servicio</h1>
      <p className="mt-2">{resumen.misActivas ? `Tiene ${resumen.misActivas} ${resumen.misActivas === 1 ? "visita en curso" : "visitas en curso"}.` : "No tiene visitas en curso."}</p>
      <div className="mt-6 grid gap-4">
        {b.mias.map((s) => <Tarjeta key={s.codigo} s={s} b={b} />)}
      </div>
      <button type="button" onClick={alPedir} className="tc-boton tc-boton-linea mt-6">Pedir otra visita</button>
    </main>
  );
}
