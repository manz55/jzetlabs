import { useState } from "react";
import { diaMes, diaSemana, diasHabiles, horaFecha, horasLibres, quetzales, total, type Oficina, type Orden } from "./agenda";
import { oferta } from "./datos";
import type { Controles } from "./estado";

const FILTROS = {
  Todo: () => true,
  "Por validar": (o: Orden) => !o.pagadaEl,
  Sesiones: (o: Orden) => oferta(o.ofertaId).tipo === "sesion",
  Taller: (o: Orden) => oferta(o.ofertaId).tipo === "taller",
  "Envíos de kit": (o: Orden) => oferta(o.ofertaId).tipo === "kit",
};
type Filtro = keyof typeof FILTROS;
const PAGINA = 7;

function estado(o: Orden) {
  if (!o.pagadaEl) return "Por validar";
  if (!o.cerrada) return "Pagado";
  return oferta(o.ofertaId).tipo === "kit" ? "Despachado" : "Completada";
}

export default function Ventas({ oficina, confirmarPago, cerrar, reprogramar, alternarBloqueo }: Controles) {
  const [filtro, setFiltro] = useState<Filtro>("Todo");
  const [visibles, setVisibles] = useState(PAGINA);
  const [moviendo, setMoviendo] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const lista = oficina.ordenes.filter(FILTROS[filtro]);
  const dias = diasHabiles(oficina.sembrada, 12);

  const bloquear = (fecha: string) => {
    const estaba = oficina.bloqueadas.includes(fecha);
    alternarBloqueo(fecha);
    setAviso(estaba ? `El ${diaMes(fecha)} vuelve a estar disponible.` : `El ${diaMes(fecha)} quedó bloqueado en la agenda pública.`);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <section className="of-caja min-w-0 xl:col-span-9">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar ventas">
          {(Object.keys(FILTROS) as Filtro[]).map((f) => (
            <button key={f} type="button" className="of-pildora" aria-pressed={f === filtro} onClick={() => { setFiltro(f); setVisibles(PAGINA); }}>
              {f} <span>{oficina.ordenes.filter(FILTROS[f]).length}</span>
            </button>
          ))}
        </div>
        <p className="of-aviso" role="status">{aviso}</p>
        <ul>
          {lista.slice(0, visibles).map((o) => {
            const datos = oferta(o.ofertaId);
            return (
              <li key={o.codigo} className="of-orden">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3>{o.nombre}</h3>
                    <p>{datos.corto}{o.cantidad > 1 ? `, ${o.cantidad} unidades` : ""}, {o.empresa}</p>
                    <p className="of-nota">{o.fecha && o.hora ? `${horaFecha(o.hora, o.fecha)}, ${o.modalidad ?? "presencial"}` : o.envio}</p>
                    <p className="of-nota">{o.codigo}, WhatsApp {o.whatsapp}, {o.nit === "CF" ? "CF" : `NIT ${o.nit}`}, {o.pago}</p>
                  </div>
                  <div className="text-right">
                    <strong>{quetzales(total(o))}</strong>
                    <p><span className={`of-estado ${o.pagadaEl ? "" : "of-estado-pendiente"}`}>{estado(o)}</span></p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {!o.pagadaEl && <button type="button" className="cv-boton cv-boton-chico" onClick={() => { confirmarPago(o.codigo); setAviso(`Pago de ${o.nombre} confirmado.`); }}>Confirmar pago</button>}
                  {o.pagadaEl && !o.cerrada && datos.tipo === "sesion" && <button type="button" className="cv-boton cv-boton-chico" onClick={() => { cerrar(o.codigo); setAviso(`Sesión de ${o.nombre} marcada como completada.`); }}>Marcar sesión completada</button>}
                  {o.pagadaEl && !o.cerrada && datos.tipo === "kit" && <button type="button" className="cv-boton cv-boton-chico" onClick={() => { cerrar(o.codigo); setAviso(`Envío de ${o.nombre} despachado.`); }}>Despachar envío</button>}
                  {datos.tipo === "sesion" && !o.cerrada && (
                    <>
                      <button type="button" className="cv-boton cv-boton-claro cv-boton-chico" aria-expanded={moviendo === o.codigo} onClick={() => setMoviendo(moviendo === o.codigo ? null : o.codigo)}>Reprogramar</button>
                      <button type="button" className="cv-boton cv-boton-claro cv-boton-chico" onClick={() => bloquear(o.fecha!)}>{oficina.bloqueadas.includes(o.fecha!) ? "Liberar fecha" : "Bloquear fecha"}</button>
                    </>
                  )}
                </div>
                {moviendo === o.codigo && (
                  <Reprogramar oficina={oficina} alGuardar={(f, h) => { reprogramar(o.codigo, f, h); setMoviendo(null); setAviso(`${o.nombre} quedó para las ${horaFecha(h, f)}.`); }} />
                )}
              </li>
            );
          })}
        </ul>
        {!lista.length && <p className="of-nota">No hay registros en este filtro.</p>}
        {lista.length > visibles && <button type="button" className="cv-boton cv-boton-claro mt-4 w-full" onClick={() => setVisibles((v) => v + PAGINA)}>Ver más, faltan {lista.length - visibles}</button>}
      </section>

      <section className="of-caja content-start xl:col-span-3 xl:self-start">
        <h2>Agenda pública</h2>
        <ul>
          {dias.map((d) => {
            const bloqueada = oficina.bloqueadas.includes(d);
            const libres = horasLibres(oficina, d).length;
            return (
              <li key={d} className="of-dia">
                <div>
                  <strong>{diaSemana(d)} {diaMes(d)}</strong>
                  <span>{bloqueada ? "Bloqueado" : `${libres} ${libres === 1 ? "libre" : "libres"}`}</span>
                </div>
                <button type="button" className="cv-boton cv-boton-claro cv-boton-chico" onClick={() => bloquear(d)}>{bloqueada ? "Liberar" : "Bloquear"}</button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Reprogramar({ oficina, alGuardar }: { oficina: Oficina; alGuardar: (fecha: string, hora: string) => void }) {
  const dias = diasHabiles(oficina.sembrada, 12).filter((d) => horasLibres(oficina, d).length);
  const [dia, setDia] = useState(dias[0] ?? "");
  const [hora, setHora] = useState("");
  if (!dias.length) return <p className="of-nota mt-3">No hay otro horario libre.</p>;
  const libres = horasLibres(oficina, dia);
  const elegida = libres.includes(hora) ? hora : libres[0];
  return (
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <label className="cv-campo">Nueva fecha
        <select value={dia} onChange={(e) => setDia(e.target.value)}>
          {dias.map((d) => <option key={d} value={d}>{diaSemana(d)} {diaMes(d)}</option>)}
        </select>
      </label>
      <label className="cv-campo">Hora libre
        <select value={elegida} onChange={(e) => setHora(e.target.value)}>
          {libres.map((h) => <option key={h}>{h}</option>)}
        </select>
      </label>
      <button type="button" className="cv-boton cv-boton-chico" onClick={() => alGuardar(dia, elegida)}>Guardar cambio</button>
    </div>
  );
}
