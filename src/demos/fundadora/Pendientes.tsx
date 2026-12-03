import { useState, type FormEvent } from "react";
import { horaFecha, hoyIso, sumarDias } from "./agenda";
import type { Controles } from "./estado";

const FILTROS = ["Abiertos", "Completados"] as const;

export default function Pendientes({ oficina, agregarPendiente, alternarPendiente }: Controles) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>("Abiertos");
  const [texto, setTexto] = useState("");
  const [fecha, setFecha] = useState(() => sumarDias(hoyIso(), 1));
  const [hora, setHora] = useState("17:00");
  const [error, setError] = useState("");
  const ahora = `${hoyIso()}${new Date().toTimeString().slice(0, 5)}`;
  const lista = oficina.pendientes.filter((p) => p.hecho === (filtro === "Completados")).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));

  const agregar = (e: FormEvent) => {
    e.preventDefault();
    if (!texto.trim() || !fecha || !hora) return setError("Escriba el recordatorio con fecha y hora.");
    agregarPendiente({ texto: texto.trim(), fecha, hora });
    setTexto("");
    setError("");
    setFiltro("Abiertos");
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <section className="of-caja min-w-0 xl:col-span-8">
        <div className="flex gap-2" role="group" aria-label="Filtrar pendientes">
          {FILTROS.map((f) => (
            <button key={f} type="button" className="of-pildora" aria-pressed={f === filtro} onClick={() => setFiltro(f)}>
              {f} <span>{oficina.pendientes.filter((p) => p.hecho === (f === "Completados")).length}</span>
            </button>
          ))}
        </div>
        <ul className="mt-4">
          {lista.map((p) => (
            <li key={p.id}>
              <label className={`of-tarea ${p.hecho ? "of-hecha" : ""}`}>
                <input type="checkbox" checked={p.hecho} onChange={() => alternarPendiente(p.id)} />
                <span className="min-w-0">
                  <strong>{p.texto}</strong>
                  <span>Antes de las {horaFecha(p.hora, p.fecha)}{!p.hecho && p.fecha + p.hora < ahora ? ", vencido" : ""}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {!lista.length && <p className="of-nota mt-4">Nada en esta lista.</p>}
      </section>
      <form className="of-caja grid content-start gap-4 xl:col-span-4 xl:self-start" onSubmit={agregar} noValidate>
        <h2>Nuevo recordatorio</h2>
        <label className="cv-campo">Qué hay que hacer<input value={texto} onChange={(e) => { setTexto(e.target.value); setError(""); }} placeholder="Enviar presentación keynote" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="cv-campo">Fecha<input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} /></label>
          <label className="cv-campo">Hora<input type="time" value={hora} onChange={(e) => setHora(e.target.value)} /></label>
        </div>
        {error && <p className="cv-error" role="alert">{error}</p>}
        <button type="submit" className="cv-boton">Agregar recordatorio</button>
      </form>
    </div>
  );
}
