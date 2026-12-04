import { useState } from "react";
import { NOMBRE_ESTADO, fechaLarga, momento, quetzales, type Jardin, type Solicitud } from "./datos";

function Ficha({ solicitud: s, jardin, alApartar }: { solicitud: Solicitud; jardin: Jardin; alApartar: () => void }) {
  const [total, setTotal] = useState(String(s.monto));
  const estado = jardin.estadoDe(s.fecha);
  const ocupada = Boolean(jardin.eventoDe(s.fecha)) || estado === "reservada" || estado === "apartada";

  return (
    <article className="tl-ficha">
      <span className="tl-sello" data-estado={estado}>Fecha {NOMBRE_ESTADO[estado].toLowerCase()}</span>
      <div>
        <h3>{s.nombre}</h3>
        <p>{s.tipo}, {s.invitados} invitados, {s.horario.toLowerCase()}</p>
        <p><b>{fechaLarga(s.fecha)}</b></p>
      </div>
      <small>Recibida {momento(s.id)}. Monto estimado: {quetzales(s.monto)}.</small>
      {!s.atendida && !ocupada && (
        <label className="tl-campo"><span>Total a cotizar (Q)</span><input type="number" inputMode="numeric" min={1} value={total} onChange={(e) => setTotal(e.target.value)} /></label>
      )}
      <div className="tl-acciones">
        <button type="button" className="tl-boton" disabled={s.atendida || ocupada || Number(total) <= 0} onClick={() => { jardin.apartar(s, Number(total)); alApartar(); }}>Apartar fecha</button>
        <button type="button" className="tl-boton tl-boton-borde" disabled={s.atendida} onClick={() => jardin.atender(s.id)}>{s.atendida ? "Atendida" : "Marcar atendida"}</button>
      </div>
    </article>
  );
}

export default function Solicitudes({ jardin, alVerPagos }: { jardin: Jardin; alVerPagos: () => void }) {
  const [filtro, setFiltro] = useState<"pendientes" | "todas">("pendientes");
  const visibles = filtro === "pendientes" ? jardin.pendientes : jardin.solicitudes;

  return (
    <section className="grid gap-6">
      <div className="tl-opciones tl-filtros" role="group" aria-label="Filtrar solicitudes">
        <button type="button" aria-pressed={filtro === "pendientes"} onClick={() => setFiltro("pendientes")}>Sin responder ({jardin.pendientes.length})</button>
        <button type="button" aria-pressed={filtro === "todas"} onClick={() => setFiltro("todas")}>Todas ({jardin.solicitudes.length})</button>
      </div>
      {visibles.length === 0 && <p className="tl-direccion">No hay solicitudes por responder. Cuando alguien cotice desde la página, aparece aquí.</p>}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {visibles.map((s) => <Ficha key={s.id} solicitud={s} jardin={jardin} alApartar={alVerPagos} />)}
      </div>
    </section>
  );
}
