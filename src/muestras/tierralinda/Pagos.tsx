import { useState, type FormEvent } from "react";
import { METODOS, NOMBRE_ESTADO, anticipo, falta, fechaLarga, momento, pagado, quetzales, saldo, type Evento, type Jardin } from "./datos";

function Ficha({ evento, jardin }: { evento: Evento; jardin: Jardin }) {
  const [monto, setMonto] = useState("");
  const [metodo, setMetodo] = useState(METODOS[0]);
  const pendiente = saldo(evento);
  const sugerido = falta(evento) || pendiente;
  const estado = jardin.estadoDe(evento.fecha);
  const ultimo = evento.abonos[evento.abonos.length - 1];

  function registrar(e: FormEvent) {
    e.preventDefault();
    jardin.abonar(evento.id, Number(monto || sugerido), metodo);
    setMonto("");
  }

  return (
    <article className="tl-ficha">
      <span className="tl-sello" data-estado={estado}>{NOMBRE_ESTADO[estado]}</span>
      <div>
        <h3>{evento.cliente}</h3>
        <p>{evento.tipo}, {evento.invitados} invitados, {evento.horario.toLowerCase()}</p>
        <p>{fechaLarga(evento.fecha)}</p>
      </div>
      <dl className="tl-cifras">
        <div><dt>Total del evento</dt><dd>{quetzales(evento.total)}</dd></div>
        <div><dt>Anticipo del 50%</dt><dd>{quetzales(anticipo(evento))}</dd></div>
        <div><dt>Abonado</dt><dd>{quetzales(pagado(evento))}</dd></div>
        <div><dt>Saldo pendiente</dt><dd>{quetzales(pendiente)}</dd></div>
      </dl>
      <div className="tl-avance" role="img" aria-label={`Pagado ${Math.round((pagado(evento) / evento.total) * 100)}%`}>
        <span style={{ width: `${(pagado(evento) / evento.total) * 100}%` }} />
      </div>
      <small>
        {falta(evento) > 0 ? `Faltan ${quetzales(falta(evento))} de anticipo para reservar. ` : pendiente > 0 ? "Anticipo cubierto. " : "Evento pagado por completo. "}
        {ultimo ? `Último abono: ${quetzales(ultimo.monto)} por ${ultimo.metodo}, ${momento(ultimo.id)}.` : "Todavía sin abonos."}
      </small>
      {pendiente > 0 && (
        <form className="tl-abono" onSubmit={registrar}>
          <label className="tl-campo"><span>Monto (Q)</span><input type="number" inputMode="numeric" min={1} max={pendiente} value={monto} onChange={(e) => setMonto(e.target.value)} placeholder={String(sugerido)} /></label>
          <label className="tl-campo"><span>Forma de pago</span><select value={metodo} onChange={(e) => setMetodo(e.target.value)}>{METODOS.map((m) => <option key={m}>{m}</option>)}</select></label>
          <button type="submit" className="tl-boton">Registrar abono</button>
        </form>
      )}
    </article>
  );
}

export default function Pagos({ jardin }: { jardin: Jardin }) {
  const [filtro, setFiltro] = useState<"saldo" | "todos">("saldo");
  const conSaldo = jardin.eventos.filter((e) => saldo(e) > 0);
  const visibles = filtro === "saldo" ? conSaldo : jardin.eventos;

  return (
    <section className="grid gap-6">
      <div className="tl-opciones tl-filtros" role="group" aria-label="Filtrar eventos">
        <button type="button" aria-pressed={filtro === "saldo"} onClick={() => setFiltro("saldo")}>Con saldo ({conSaldo.length})</button>
        <button type="button" aria-pressed={filtro === "todos"} onClick={() => setFiltro("todos")}>Todos ({jardin.eventos.length})</button>
      </div>
      {visibles.length === 0 && <p className="tl-direccion">No hay saldos pendientes.</p>}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {visibles.map((e) => <Ficha key={e.id} evento={e} jardin={jardin} />)}
      </div>
    </section>
  );
}
