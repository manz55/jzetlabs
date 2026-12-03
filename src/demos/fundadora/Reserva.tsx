import { useState, type FormEvent } from "react";
import { cuposLibres, diaMes, diaSemana, diasHabiles, disponible, fechaTaller, horaFecha, horaOcupada, horasLibres, quetzales, type Agenda, type Pago, type Reserva as DatosReserva } from "./agenda";
import { HORAS, SERVICIOS, servicio, type Modalidad, type ServicioId } from "./datos";
import type { Pedido } from "./estado";
import Pase from "./Pase";

type Props = {
  agenda: Agenda;
  elegido: ServicioId;
  alElegir: (id: ServicioId) => void;
  alReservar: (pedido: Pedido) => DatosReserva | null;
  alVerPanel: () => void;
};

const PAGOS: { id: Pago; nombre: string }[] = [
  { id: "Transferencia BI", nombre: "Transferencia, Banco Industrial" },
  { id: "Transferencia BAC", nombre: "Transferencia, BAC" },
  { id: "VisaCuotas 3", nombre: "VisaCuotas, 3 cuotas" },
  { id: "VisaCuotas 6", nombre: "VisaCuotas, 6 cuotas" },
];

export default function Reserva({ agenda, elegido, alElegir, alReservar, alVerPanel }: Props) {
  const actual = servicio(elegido);
  const esTaller = actual.tipo === "taller";
  const dias = diasHabiles(agenda.sembrada, 12);
  const [dia, setDia] = useState("");
  const [horaElegida, setHora] = useState("");
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [pago, setPago] = useState<Pago>("Transferencia BI");
  const [modalidad, setModalidad] = useState<Modalidad>("Videollamada");
  const [error, setError] = useState("");
  const [lista, setLista] = useState<string | null>(null);

  const taller = esTaller ? fechaTaller(agenda, elegido) : null;
  const fecha = taller?.fecha ?? (dias.includes(dia) && horasLibres(agenda, dia).length ? dia : (dias.find((d) => horasLibres(agenda, d).length) ?? ""));
  const hora = taller?.hora ?? (horasLibres(agenda, fecha).includes(horaElegida) ? horaElegida : "");
  const abierto = taller ? disponible(agenda, elegido, taller.fecha, taller.hora) : fecha !== "";
  const emitida = agenda.reservas.find((r) => r.codigo === lista);

  if (emitida)
    return (
      <Pase
        reserva={emitida}
        alVerPanel={alVerPanel}
        alReservarOtra={() => {
          setLista(null);
          setHora("");
          setNombre("");
          setWhatsapp("");
        }}
      />
    );

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const digitos = whatsapp.replace(/\D/g, "").replace(/^502(?=\d{8}$)/, "");
    if (!hora) return setError("Elige un horario.");
    if (nombre.trim().split(/\s+/).length < 2) return setError("Escribe tu nombre y apellido.");
    if (digitos.length !== 8) return setError("Tu WhatsApp debe tener 8 dígitos.");
    const reserva = alReservar({ servicioId: elegido, fecha, hora, nombre: nombre.trim(), whatsapp: `${digitos.slice(0, 4)} ${digitos.slice(4)}`, pago, modalidad: esTaller ? null : modalidad });
    if (!reserva) return setError("Ese espacio acaba de ocuparse. Elige otro.");
    setError("");
    setLista(reserva.codigo);
    window.scrollTo(0, 0);
  };

  const cuotas = pago.startsWith("VisaCuotas") ? Number(pago.slice(-1)) : 0;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="vm-h2">Reserva tu sesión o tu cupo</h1>
      <form className="mt-8 grid gap-6 xl:grid-cols-12" onSubmit={enviar} noValidate>
        <div className="grid min-w-0 gap-6 xl:col-span-8">
          <fieldset className="vm-tarjeta">
            <legend>Qué quieres reservar</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {SERVICIOS.map((s) => (
                <button key={s.id} type="button" className="vm-opcion" aria-pressed={s.id === elegido} onClick={() => { alElegir(s.id); setError(""); }}>
                  <span>{s.nombre}</span>
                  <small>{quetzales(s.precio)}, {s.tipo === "taller" ? `${cuposLibres(agenda, s.id)} cupos libres` : s.duracion}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="vm-tarjeta">
            <legend>{esTaller ? "Fecha del taller" : "Fecha y horario"}</legend>
            {taller ? (
              <p>{abierto ? `${diaSemana(taller.fecha)} ${horaFecha(taller.hora, taller.fecha)}, ${actual.lugar}.` : "Este taller ya no recibe inscripciones. Elige otro servicio."}</p>
            ) : fecha ? (
              <>
                <div className="vm-dias">
                  {dias.map((d) => (
                    <button key={d} type="button" className="vm-opcion vm-dia" aria-pressed={d === fecha} disabled={!horasLibres(agenda, d).length} onClick={() => { setDia(d); setHora(""); }}>
                      <small>{diaSemana(d)}</small>
                      <span>{diaMes(d)}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {HORAS.map((h) => {
                    const ocupada = horaOcupada(agenda, fecha, h);
                    return (
                      <button key={h} type="button" className="vm-opcion vm-hora" aria-pressed={h === hora} disabled={ocupada} onClick={() => { setHora(h); setError(""); }}>
                        <span>{h}</span>
                        {ocupada && <small>Ocupado</small>}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <p>No quedan horarios libres en las próximas dos semanas.</p>
            )}
          </fieldset>

          <fieldset className="vm-tarjeta">
            <legend>Tus datos</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="vm-campo">Nombre y apellido<input value={nombre} onChange={(e) => { setNombre(e.target.value); setError(""); }} autoComplete="name" /></label>
              <label className="vm-campo">WhatsApp<input value={whatsapp} onChange={(e) => { setWhatsapp(e.target.value); setError(""); }} inputMode="tel" autoComplete="tel" placeholder="5555 5555" /></label>
              {!esTaller && (
                <label className="vm-campo">Modalidad
                  <select value={modalidad} onChange={(e) => setModalidad(e.target.value as Modalidad)}>
                    <option>Videollamada</option>
                    <option>Presencial en zona 10</option>
                  </select>
                </label>
              )}
              <label className="vm-campo">Forma de pago
                <select value={pago} onChange={(e) => setPago(e.target.value as Pago)}>
                  {PAGOS.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </label>
            </div>
          </fieldset>
        </div>

        <aside className="min-w-0 xl:col-span-4">
          <div className="vm-tarjeta vm-resumen">
            <h2>Tu reserva</h2>
            <p>{actual.nombre}</p>
            <p className="vm-menor">{hora && fecha ? horaFecha(hora, fecha) : "Falta elegir horario"}</p>
            <strong className="vm-monto">{quetzales(actual.precio)}</strong>
            <p className="vm-menor">{cuotas ? `${cuotas} cuotas de ${quetzales(Math.round((actual.precio / cuotas) * 100) / 100)} con link de Visanet por WhatsApp.` : "Recibes los datos de la cuenta por WhatsApp."}</p>
            {error && <p className="vm-error" role="alert">{error}</p>}
            <button type="submit" className="vm-boton vm-boton-grande w-full" disabled={!abierto}>Confirmar reserva</button>
          </div>
        </aside>
      </form>
    </main>
  );
}
