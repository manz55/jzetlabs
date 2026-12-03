import { useState } from "react";
import { BrushCleaning, ConciergeBell, ShowerHead, UtensilsCrossed } from "lucide-react";
import { hoyIso, horaFecha, momento, sumarDias } from "./cuentas";
import { NOMBRE_SOLICITUD, PASOS_SOLICITUD, type Reserva, type Solicitud, type TipoSolicitud } from "./datos";
import type { Controles } from "./estado";

const SERVICIOS: { tipo: TipoSolicitud; boton: string; pregunta: string; opciones: string[]; Icono: typeof ConciergeBell }[] = [
  {
    tipo: "room-service",
    boton: "Room Service",
    pregunta: "¿Qué le llevamos?",
    opciones: ["Desayuno chapín, Q95", "Pepián de pollo, Q125", "Tabla de quesos, Q140", "Café antigüeño y champurradas, Q55"],
    Icono: ConciergeBell,
  },
  { tipo: "limpieza", boton: "Limpieza de habitación", pregunta: "¿Cuándo pasamos?", opciones: ["Ahora mismo", "En una hora", "Mientras salgo a caminar"], Icono: BrushCleaning },
  { tipo: "toallas", boton: "Toallas extra", pregunta: "¿Cuántas necesita?", opciones: ["1 juego de toallas", "2 juegos de toallas", "3 juegos de toallas"], Icono: ShowerHead },
  { tipo: "restaurante", boton: "Reservar mesa", pregunta: "¿A qué hora?", opciones: ["13:00", "19:00", "20:00", "21:00"], Icono: UtensilsCrossed },
];

export function Avance({ solicitud }: { solicitud: Solicitud }) {
  const actual = PASOS_SOLICITUD.findIndex((p) => p.id === solicitud.estado);
  return (
    <ol className="ca-avance" aria-label="Estado de la solicitud">
      {PASOS_SOLICITUD.map((p, i) => (
        <li key={p.id} data-listo={i <= actual} aria-current={i === actual ? "step" : undefined}>
          {p.nombre}
        </li>
      ))}
    </ol>
  );
}

export default function Concierge({ controles, reserva }: { controles: Controles; reserva: Reserva }) {
  const [abierto, setAbierto] = useState<TipoSolicitud | null>(null);
  const [opcion, setOpcion] = useState("");
  const [nota, setNota] = useState("");
  const hoy = hoyIso();
  const diaMesa = reserva.entrada > hoy ? reserva.entrada : hoy;
  const [dia, setDia] = useState(diaMesa);
  const mias = controles.hotel.solicitudes.filter((s) => s.reserva === reserva.codigo);
  const servicio = SERVICIOS.find((s) => s.tipo === abierto);
  const dias = [diaMesa, sumarDias(diaMesa, 1)].filter((d) => d <= reserva.salida);

  const abrir = (tipo: TipoSolicitud) => {
    setAbierto(abierto === tipo ? null : tipo);
    setOpcion(SERVICIOS.find((s) => s.tipo === tipo)!.opciones[0]);
    setNota("");
    setDia(diaMesa);
  };

  const enviar = () => {
    if (!abierto) return;
    const base = abierto === "restaurante" ? `Mesa para ${reserva.huespedes}, ${horaFecha(opcion, dia)}` : opcion;
    controles.pedir(reserva.codigo, abierto, nota.trim() ? `${base}. ${nota.trim()}` : base);
    setAbierto(null);
  };

  return (
    <section className="ca-ficha p-6" aria-label="Solicitudes a recepción">
      <h2 className="ca-h2-chico">Recepción y concierge</h2>
      <p className="ca-suave mt-1">{reserva.estado === "hospedada" ? "Pida lo que necesite y siga el avance desde aquí." : "Puede dejar pedidos desde ahora y los tenemos listos para su llegada."}</p>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {SERVICIOS.map(({ tipo, boton, Icono }) => {
          const enCurso = mias.find((s) => s.tipo === tipo && s.estado !== "atendido");
          return (
            <button key={tipo} type="button" className="ca-servicio" aria-expanded={abierto === tipo} disabled={Boolean(enCurso)} onClick={() => abrir(tipo)}>
              <Icono size={22} aria-hidden />
              <span>{boton}</span>
              {enCurso && (
                <span className="ca-estado" data-estado={enCurso.estado}>
                  {PASOS_SOLICITUD.find((p) => p.id === enCurso.estado)!.nombre}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {servicio && (
        <div className="ca-pedido mt-4 p-5">
          {abierto === "restaurante" && (
            <fieldset className="mb-4">
              <legend className="font-semibold">¿Qué día?</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {dias.map((d) => (
                  <button key={d} type="button" className="ca-pildora tabular-nums" aria-pressed={dia === d} onClick={() => setDia(d)}>
                    {d === hoy ? "Hoy" : d.split("-").reverse().join("/")}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend className="font-semibold">{servicio.pregunta}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {servicio.opciones.map((o) => (
                <button key={o} type="button" className="ca-pildora tabular-nums" aria-pressed={opcion === o} onClick={() => setOpcion(o)}>
                  {o}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="ca-campo mt-4">
            Nota para recepción (opcional)
            <input value={nota} maxLength={140} onChange={(e) => setNota(e.target.value)} />
          </label>
          <button type="button" className="ca-boton ca-boton-grande mt-4" onClick={enviar}>
            Enviar solicitud
          </button>
        </div>
      )}

      <div className="mt-6" aria-live="polite">
        <h3 className="ca-h3-chico">Sus solicitudes</h3>
        {mias.length === 0 ? (
          <p className="ca-suave mt-2">Todavía no ha pedido nada.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {mias.map((s) => (
              <li key={s.id} className="ca-linea-lista">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">{NOMBRE_SOLICITUD[s.tipo]}</p>
                  <p className="ca-suave text-[0.82rem] tabular-nums">{momento(s.creada)}</p>
                </div>
                <p className="ca-suave text-[0.92rem] tabular-nums">{s.detalle}</p>
                <Avance solicitud={s} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
