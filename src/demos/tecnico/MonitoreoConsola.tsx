import { useState } from "react";
import { BellRing, Images, Trash2, UserCheck } from "lucide-react";
import { LUGARES_TRANSITO } from "./datos";
import { EQUIPO_OBLIGATORIO, coordenadas, hora, momentoDe, q, stockTotal, type Empleado, type MarcajeTiempo } from "./modelos";
import { PROYECTOS, avanceObra, buscarProyecto, posicionEmpleado, telemetriaDe, type Almacen } from "./store";
import { Campo, Sello } from "./Comunes";
import { Hilo } from "./Chat";
import { EnlaceEmpleado, EnlaceFinanzas, EnlaceMaterial, EnlaceProyecto, EnlaceVehiculo } from "./Enlaces";

const SUGERENCIAS = ["Favor subir foto del rack terminado.", "Revisar nivel de aceite del Hilux antes de salir."];

interface Entrada {
  id?: string;
  hora: number;
  texto: string;
  alerta?: boolean;
}

export function ConsolaEmpleado({ a, e, m, alEvidencia }: { a: Almacen; e: Empleado; m: MarcajeTiempo | undefined; alEvidencia: () => void }) {
  const [texto, setTexto] = useState("");
  const [nota, setNota] = useState("");
  const [aviso, setAviso] = useState("");
  const pos = posicionEmpleado(e, m);
  const proyecto = buscarProyecto(e.proyectoId);
  const avance = avanceObra(a.tareas, e.proyectoId);
  const tel = telemetriaDe(e, m, a.ahora);
  const vehiculo = a.vehiculoDe(e);
  const pago = a.pagos.find((x) => x.e.id === e.id);
  const indiceRuta = LUGARES_TRANSITO.findIndex((l) => l.direccion === e.ubicacion.direccion);

  const base = m?.entrada ?? a.ahora;
  const entradas: Entrada[] = [
    { hora: base - 70 * 60_000, texto: "Salida de Bodega Central, Zona 12" },
    { hora: base - 55 * 60_000, texto: `En tránsito por ${e.ubicacion.direccion.split(",")[0]}` },
    { hora: base - 38 * 60_000, texto: `Parada de ${e.ubicacion.paradaMin} min en ${e.ubicacion.paradaLugar}` },
    m ? { hora: m.entrada, texto: `Llegada a ${proyecto.cliente}, ${m.origen}` } : { hora: a.ahora, texto: pos.estado === "parada" ? pos.parada : `En tránsito a ${pos.velocidad} km/h, ${pos.trafico}` },
    ...(m?.salida ? [{ hora: m.salida, texto: "Salida de obra" }] : []),
    ...(e.intentoBloqueado ? [{ hora: e.intentoBloqueado, texto: "Intento de marcaje bloqueado desde otro dispositivo", alerta: true }] : []),
    ...(!e.gps ? [{ hora: a.ahora, texto: "Ubicación GPS desactivada en el teléfono", alerta: true }] : []),
    ...a.bitacora.filter((n) => n.empleadoId === e.id).map((n) => ({ id: n.id, hora: n.ts, texto: `Nota de ${n.autor}: ${n.texto}` })),
  ].sort((x, y) => x.hora - y.hora);

  const marcarPorEl = () => {
    if (!m) { a.marcarEntrada(e.id, "Marcado desde oficina"); setAviso(`Entrada de ${e.nombre} registrada desde oficina.`); }
    else if (!m.salida) { a.marcarSalida(e.id); setAviso(`Salida de ${e.nombre} registrada desde oficina.`); }
  };

  return (
    <aside className="cl-tarjeta min-w-0 self-start xl:sticky xl:top-36 xl:col-span-4" aria-label={`Consola de ${e.nombre}`}>
      <div className="cl-titulo">
        <div><h2 className="cl-h2">{e.nombre}</h2><p className="text-xs">{e.puesto}, <span className="cl-cifra">{e.telefono}</span></p></div>
        <Sello tono={pos.estado === "sitio" ? "verde" : pos.estado === "parada" ? "ambar" : "cobalto"}>{pos.estado === "sitio" ? "En sitio" : pos.estado === "parada" ? "Parada" : "En tránsito"}</Sello>
      </div>
      <div className="cl-cuerpo grid gap-5">
        {aviso && <p className="cl-aviso" role="status">{aviso}</p>}
        <dl className="grid gap-3">
          <div><dt className="text-xs">Proyecto</dt><dd className="font-semibold text-[var(--tinta)]"><EnlaceProyecto id={e.proyectoId}>{proyecto.codigo}</EnlaceProyecto>, {proyecto.cliente}</dd></div>
          <div><dt className="text-xs">Vehículo</dt><dd className="font-semibold text-[var(--tinta)]">{vehiculo ? <><EnlaceVehiculo id={vehiculo.id}>{vehiculo.placa}</EnlaceVehiculo>, {vehiculo.nombre}</> : "Sin vehículo asignado"}</dd></div>
          <div><dt className="text-xs">Indumentaria de hoy</dt><dd className="font-semibold text-[var(--tinta)]">{EQUIPO_OBLIGATORIO.every((x) => a.indumentaria.find((r) => r.empleadoId === e.id)?.items.includes(x)) ? "Completa" : "Incompleta o sin registro"}</dd></div>
          <div><dt className="text-xs">Estado financiero</dt><dd className="font-semibold text-[var(--tinta)]">{a.puede.finanzas && pago ? <EnlaceFinanzas id={e.id}>Neto del período <span className="cl-cifra">{q(pago.total)}</span></EnlaceFinanzas> : "Restringido por permisos"}</dd></div>
          <div><dt className="text-xs">Ubicación exacta</dt><dd className="font-semibold text-[var(--tinta)]">{a.puede.ubicaciones ? pos.direccion : "Sin permiso para ver ubicaciones"}</dd>{a.puede.ubicaciones && <dd className="cl-cifra text-xs">{coordenadas(pos.lat, pos.lon)}</dd>}</div>
        </dl>

        <div className="grid gap-3 border-t border-[var(--borde)] pt-4 sm:grid-cols-2 xl:grid-cols-1">
          <Campo rotulo="Reasignar proyecto"><select value={e.proyectoId} disabled={!a.puede.ubicaciones} onChange={(x) => { a.reasignarProyecto(e.id, x.target.value); setAviso(`${e.nombre} reasignado a ${buscarProyecto(x.target.value).codigo}.`); }}>{PROYECTOS.map((p) => <option key={p.id} value={p.id}>{p.codigo}, {p.cliente}</option>)}</select></Campo>
          <Campo rotulo="Ruta indicada"><select value={indiceRuta >= 0 ? indiceRuta : ""} disabled={!a.puede.ubicaciones} onChange={(x) => { a.cambiarRuta(e.id, Number(x.target.value)); setAviso(`Nueva ruta enviada al móvil de ${e.nombre}.`); }}>{indiceRuta < 0 && <option value="">Ruta actual</option>}{LUGARES_TRANSITO.map((l, i) => <option key={l.direccion} value={i}>{l.direccion}</option>)}</select></Campo>
        </div>

        <div className="border-t border-[var(--borde)] pt-4">
          <h3 className="mb-2 flex items-center justify-between text-sm"><span>Tareas de campo, {proyecto.codigo}</span><span className="cl-cifra text-xs">{avance.hechas} de {avance.total}, {avance.porcentaje}%</span></h3>
          <ul className="grid gap-2">
            {avance.propias.map((t) => (
              <li key={t.id}>
                <label className="cl-interruptor">
                  <input type="checkbox" checked={!!t.hechaTs} disabled={!a.puede.marcar} onChange={(x) => a.completarTarea(t.id, e.id, x.target.checked)} />
                  <span>{t.titulo}</span>
                </label>
              </li>
            ))}
            {!avance.propias.length && <li className="text-xs">Este proyecto no tiene tareas de instalación.</li>}
          </ul>
        </div>

        <div className="border-t border-[var(--borde)] pt-4">
          <h3 className="mb-2 text-sm">Telemetría del dispositivo</h3>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-xs">Modelo</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{tel.modelo}</dd></div>
            <div><dt className="text-xs">Precisión</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{tel.precision === null ? "Sin señal GPS" : `±${tel.precision} m`}</dd></div>
            <div><dt className="text-xs">Batería</dt><dd className={`cl-cifra font-semibold ${tel.bateria < 20 ? "text-[var(--rojo)]" : "text-[var(--tinta)]"}`}>{tel.bateria}%</dd></div>
            <div><dt className="text-xs">Señal móvil</dt><dd className="font-semibold text-[var(--tinta)]">{tel.senal}</dd></div>
            <div><dt className="text-xs">En movimiento</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{tel.movimiento} min</dd></div>
            <div><dt className="text-xs">Detenido</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{tel.detenido} min</dd></div>
          </dl>
        </div>

        <div className="border-t border-[var(--borde)] pt-4">
          <h3 className="mb-2 text-sm">Línea de tiempo y bitácora del día</h3>
          <ol className="cl-linea">
            {entradas.map((l, i) => (
              <li key={l.id ?? i} className={l.alerta ? "text-[var(--rojo)]" : undefined}>
                <span className="cl-cifra">{hora(l.hora)}</span> {l.texto}
                {l.id && <button type="button" onClick={() => a.quitarNota(l.id!)} className="cl-vinculo ml-2 text-xs" aria-label="Quitar nota"><Trash2 size={12} strokeWidth={1.5} className="inline" aria-hidden /></button>}
              </li>
            ))}
          </ol>
          <form className="mt-3 flex items-end gap-2" onSubmit={(ev) => { ev.preventDefault(); if (!nota.trim()) return; a.agregarNota(e.id, nota.trim()); setNota(""); }}>
            <label className="cl-campo min-w-0 flex-1"><span className="sr-only">Nota de supervisión</span><input value={nota} onChange={(x) => setNota(x.target.value)} placeholder="Agregar nota de supervisión" /></label>
            <button type="submit" disabled={!nota.trim()} className="cl-boton cl-boton-chico">Agregar</button>
          </form>
        </div>

        {a.evidencias.some((x) => x.empleadoId === e.id) && <button type="button" onClick={alEvidencia} className="cl-boton cl-boton-linea cl-boton-chico justify-self-start"><Images size={14} strokeWidth={1.5} aria-hidden /> Ver evidencia</button>}

        <div className="grid gap-2 border-t border-[var(--borde)] pt-4">
          <div className="flex flex-wrap gap-2">{SUGERENCIAS.map((s) => <button key={s} type="button" onClick={() => setTexto(s)} className="cl-boton cl-boton-linea cl-boton-chico">{s}</button>)}</div>
          <Campo rotulo="Mensaje al móvil"><textarea value={texto} onChange={(x) => setTexto(x.target.value)} /></Campo>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={!a.puede.ubicaciones || !texto.trim()} onClick={() => { a.enviarAlerta(e.id, texto.trim()); setTexto(""); setAviso(`Alerta enviada al móvil de ${e.nombre}.`); }} className="cl-boton"><BellRing size={16} strokeWidth={1.5} aria-hidden /> Enviar alerta al móvil</button>
            <button type="button" disabled={!a.puede.marcar || !!m?.salida} onClick={marcarPorEl} className="cl-boton cl-boton-linea"><UserCheck size={16} strokeWidth={1.5} aria-hidden /> {m ? "Marcar salida por él" : "Marcar entrada por él"}</button>
          </div>
        </div>

        <div className="grid gap-2 border-t border-[var(--borde)] pt-4">
          <h3 className="text-sm">Chat con {e.nombre.split(" ")[0]}</h3>
          <Hilo mensajes={a.mensajes.filter((x) => x.empleadoId === e.id)} propio="oficina" alEnviar={(t) => a.enviarMensaje(e.id, "oficina", t)} marcador="Responder al técnico" />
        </div>
      </div>
    </aside>
  );
}

export function PanelProyecto({ a, id }: { a: Almacen; id: string }) {
  const p = buscarProyecto(id);
  const avance = avanceObra(a.tareas, id);
  const equipo = a.activos.filter((x) => x.proyectoId === id);
  const consumo = new Map<string, number>();
  a.usos.filter((u) => u.proyectoId === id).forEach((u) => consumo.set(u.materialId, (consumo.get(u.materialId) ?? 0) + u.cantidad));
  return (
    <aside className="cl-tarjeta min-w-0 self-start xl:sticky xl:top-36 xl:col-span-4" aria-label={`Proyecto ${p.codigo}`}>
      <div className="cl-titulo"><div><h2 className="cl-h2">{p.codigo}, {p.cliente}</h2><p className="text-xs">{p.direccion}</p></div><Sello tono={avance.porcentaje === 100 ? "verde" : "cobalto"}>{avance.porcentaje}%</Sello></div>
      <div className="cl-cuerpo grid gap-5">
        <div>
          <h3 className="mb-2 text-sm">Avance de obra</h3>
          <p className="cl-cifra text-sm font-semibold text-[var(--tinta)]">{avance.hechas} de {avance.total} tareas completadas</p>
          <ul className="mt-2 grid gap-1 text-sm">{avance.propias.map((t) => <li key={t.id} className={t.hechaTs ? "text-[var(--tinta)]" : undefined}>{t.hechaTs ? "Listo" : "Pendiente"}: {t.titulo}</li>)}</ul>
        </div>
        <div>
          <h3 className="mb-2 text-sm">Personal asignado</h3>
          <ul className="grid gap-1 text-sm">{equipo.map((x) => <li key={x.id}><EnlaceEmpleado id={x.id}>{x.nombre}</EnlaceEmpleado>, {x.puesto}</li>)}{!equipo.length && <li>Nadie asignado hoy.</li>}</ul>
        </div>
        <div>
          <h3 className="mb-2 text-sm">Materiales retirados en obra</h3>
          <ul className="grid gap-1 text-sm">
            {[...consumo].map(([mid, n]) => { const mat = a.inventario.find((x) => x.id === mid)!; return <li key={mid}><EnlaceMaterial id={mid}>{mat.nombre}</EnlaceMaterial>, <span className="cl-cifra">{n}</span> {mat.unidad}, en bodega <span className="cl-cifra">{stockTotal(mat)}</span></li>; })}
            {!consumo.size && <li>Sin retiros registrados.</li>}
          </ul>
        </div>
        <p className="text-sm">Cierre de seguridad: {a.cierres.find((c) => c.proyectoId === id) ? "firmado" : avance.porcentaje === 100 ? "falta la firma" : "se habilita al terminar la obra"}.</p>
        <p className="cl-cifra text-xs">{coordenadas(p.lat, p.lon)}, {momentoDe(a.ahora)}</p>
      </div>
    </aside>
  );
}
