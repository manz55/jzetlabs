import { useState } from "react";
import { BellRing, CheckCheck, FileSignature, Plus, Repeat2 } from "lucide-react";
import { LUGARES_ENCARGO } from "./datos";
import { hora, momentoDe, q, type Encargo } from "./modelos";
import { encargoAtrasado, estadoEncargoTexto, minutosAtraso, requiereDueno, type Almacen } from "./store";
import { Campo, Sello } from "./Comunes";
import { EnlaceEmpleado } from "./Enlaces";

const tonoEncargo = (x: Encargo, ahora: number) => (encargoAtrasado(x, ahora) ? "rojo" : x.estado === "completado" ? (x.validado ? "verde" : "cobalto") : x.estado === "en_ruta" ? "cobalto" : "ambar");

const limiteHoy = (texto: string) => {
  const [h, m] = texto.split(":").map(Number);
  return new Date().setHours(h, m, 0, 0);
};

export function Encargos({ a }: { a: Almacen }) {
  const campo = (id: string) => a.empleados.find((e) => e.id === id)!;
  const [descripcion, setDescripcion] = useState("");
  const [responsable, setResponsable] = useState(a.activos[0].id);
  const [origen, setOrigen] = useState(LUGARES_ENCARGO[1]);
  const [destino, setDestino] = useState(LUGARES_ENCARGO[2]);
  const [limite, setLimite] = useState(() => hora(Date.now() + 60 * 60_000));
  const [reasignando, setReasignando] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const orden = [...a.encargos].sort((x, y) => Number(encargoAtrasado(y, a.ahora)) - Number(encargoAtrasado(x, a.ahora)) || x.limite - y.limite);

  return (
    <section className="cl-tarjeta" aria-label="Encargos y traslados">
      <div className="cl-titulo"><div><h2 className="cl-h2">Encargos y traslados</h2><p className="text-xs">El responsable debe confirmar de recibido. Si no lo hace a tiempo, se escala al supervisor y al dueño.</p></div><Sello tono="ambar">{a.encargos.filter((x) => x.estado !== "completado").length} activos</Sello></div>
      <div className="cl-cuerpo grid gap-4">
        <form
          className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1.2fr))_7rem_auto]"
          onSubmit={(ev) => { ev.preventDefault(); if (!descripcion.trim() || origen === destino) return; a.crearEncargo(descripcion.trim(), responsable, origen, destino, limiteHoy(limite)); setDescripcion(""); setAviso(`Encargo asignado a ${campo(responsable).nombre}. Le llegó la alerta al móvil.`); }}
        >
          <div className="sm:col-span-2 xl:col-span-1"><Campo rotulo="Descripción del encargo o traslado"><input value={descripcion} onChange={(x) => setDescripcion(x.target.value)} placeholder="Ejemplo: 2 bobinas Cat6 para la Torre" /></Campo></div>
          <div><Campo rotulo="Responsable"><select value={responsable} onChange={(x) => setResponsable(x.target.value)}>{a.activos.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></Campo></div>
          <div><Campo rotulo="Origen"><select value={origen} onChange={(x) => setOrigen(x.target.value)}>{LUGARES_ENCARGO.map((l) => <option key={l}>{l}</option>)}</select></Campo></div>
          <div><Campo rotulo="Destino"><select value={destino} onChange={(x) => setDestino(x.target.value)}>{LUGARES_ENCARGO.map((l) => <option key={l}>{l}</option>)}</select></Campo></div>
          <div><Campo rotulo="Hora límite"><input type="time" className="cl-cifra" value={limite} onChange={(x) => setLimite(x.target.value)} /></Campo></div>
          <button type="submit" disabled={!descripcion.trim() || origen === destino} className="cl-boton sm:col-span-2 xl:col-span-1"><Plus size={16} strokeWidth={1.5} aria-hidden /> Asignar encargo</button>
        </form>
        {aviso && <p className="cl-aviso" role="status">{aviso}</p>}
        <ul className="grid gap-3">
          {orden.map((x) => {
            const atrasado = encargoAtrasado(x, a.ahora);
            return (
              <li key={x.id} className="grid gap-3 rounded-md border border-[var(--borde)] bg-white p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <strong className="text-[var(--tinta)]">{x.descripcion}</strong>
                    <span className="cl-sub text-xs"><EnlaceEmpleado id={x.responsableId}>{campo(x.responsableId).nombre}</EnlaceEmpleado>, de {x.origen} a {x.destino}, límite <span className="cl-cifra">{hora(x.limite)}</span></span>
                    {atrasado && <span className="cl-sub text-xs text-[var(--rojo)]">Escalado hace <span className="cl-cifra">{minutosAtraso(x, a.ahora)}</span> min{x.exigidoTs ? `, el dueño exigió reporte a las ${hora(x.exigidoTs)}` : ""}</span>}
                  </div>
                  <Sello tono={tonoEncargo(x, a.ahora)}>{estadoEncargoTexto(x, a.ahora)}</Sello>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" disabled={x.estado === "completado"} onClick={() => { a.insistirEncargo(x.id); setAviso(`Alerta urgente enviada a ${campo(x.responsableId).nombre}.`); }} className="cl-boton cl-boton-linea cl-boton-chico"><BellRing size={14} strokeWidth={1.5} aria-hidden /> Insistir (enviar alerta)</button>
                  <button type="button" disabled={x.estado === "completado"} onClick={() => setReasignando(reasignando === x.id ? null : x.id)} className="cl-boton cl-boton-linea cl-boton-chico"><Repeat2 size={14} strokeWidth={1.5} aria-hidden /> Reasignar</button>
                  <button type="button" disabled={x.estado !== "completado" || x.validado} onClick={() => { a.validarEncargo(x.id); setAviso("Entrega validada."); }} className="cl-boton cl-boton-chico"><CheckCheck size={14} strokeWidth={1.5} aria-hidden /> Validar entrega</button>
                  {reasignando === x.id && (
                    <label className="cl-campo min-w-0 flex-1 sm:max-w-56">
                      <span className="sr-only">Nuevo responsable</span>
                      <select defaultValue="" onChange={(ev) => { if (!ev.target.value) return; a.reasignarEncargo(x.id, ev.target.value); setReasignando(null); setAviso(`Encargo reasignado a ${campo(ev.target.value).nombre}.`); }}>
                        <option value="">Elegir técnico</option>
                        {a.activos.filter((e) => e.id !== x.responsableId).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                      </select>
                    </label>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Solicitudes({ a }: { a: Almacen }) {
  const lista = [...a.solicitudes].sort((x, y) => Number(y.estado === "Pendiente") - Number(x.estado === "Pendiente") || y.ts - x.ts).slice(0, 8);
  return (
    <section className="cl-tarjeta" aria-label="Solicitudes y aprobaciones">
      <div className="cl-titulo"><h2 className="cl-h2">Solicitudes y aprobaciones</h2><Sello tono="ambar">{a.solicitudes.filter((s) => s.estado === "Pendiente").length} pendientes</Sello></div>
      <ul className="cl-cuerpo grid gap-3">
        {a.rol === "dueno" && a.cotizaciones.filter((c) => c.estado === "Pendiente de firma").map((c) => (
          <li key={c.id} className="grid gap-2 rounded-md border border-[var(--borde)] bg-white p-3">
            <p className="flex items-start gap-2 text-[var(--tinta)]"><FileSignature size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><span><strong>{c.numero}, {c.cliente}</strong><span className="cl-sub text-xs">Cotización por <span className="cl-cifra font-semibold">{q(c.subtotal)}</span> más IVA, <span className="cl-cifra">{momentoDe(c.ts)}</span></span></span></p>
            <div className="flex gap-2"><button type="button" onClick={() => a.resolverCotizacion(c.id, true)} className="cl-boton cl-boton-chico">Aprobar</button><button type="button" onClick={() => a.resolverCotizacion(c.id, false)} className="cl-boton cl-boton-linea cl-boton-chico">Rechazar</button></div>
          </li>
        ))}
        {lista.map((s) => (
          <li key={s.id} className="grid gap-2 rounded-md border border-[var(--borde)] bg-white p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0"><strong className="text-[var(--tinta)]"><EnlaceEmpleado id={s.empleadoId}>{a.nombreDe(s.empleadoId)}</EnlaceEmpleado>, {s.tipo}</strong><span className="cl-sub text-xs">{s.detalle}{s.monto ? `, ${q(s.monto)}` : ""}</span><span className="cl-sub cl-cifra text-xs">{momentoDe(s.ts)}</span></div>
              <Sello tono={s.estado === "Aprobada" ? "verde" : s.estado === "Rechazada" ? "rojo" : "ambar"}>{s.estado}</Sello>
            </div>
            {s.estado === "Pendiente" && (requiereDueno(s) && a.rol !== "dueno" ? <p className="text-xs font-semibold text-[var(--ambar)]">Requiere firma del dueño, ya está en su bandeja.</p> : (
              <div className="flex gap-2">
                <button type="button" onClick={() => a.resolverSolicitud(s.id, true, a.autor)} className="cl-boton cl-boton-chico">Aprobar</button>
                <button type="button" onClick={() => a.resolverSolicitud(s.id, false, a.autor)} className="cl-boton cl-boton-linea cl-boton-chico">Rechazar</button>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}
