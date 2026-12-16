import { CircleCheck, Eye, FileSignature, Wrench } from "lucide-react";
import { hora, momentoDe, q } from "./modelos";
import { COSTO_TALLER, encargoAtrasado, minutosAtraso, proximoAServicio, requiereDueno, restantes, type Almacen } from "./store";
import { Sello } from "./Comunes";

export default function Tablero({ a, alVerOperacion }: { a: Almacen; alVerOperacion: () => void }) {
  const escalados = a.encargos.filter((x) => encargoAtrasado(x, a.ahora));
  const excepcionesFlota = a.vehiculos.flatMap((v) => {
    const filas: { clave: string; vehiculo: string; motivo: string; costo: number; orden: string; vehiculoId: string }[] = [];
    const nombre = `${v.nombre} ${v.placa}`;
    const servicio = `Servicio de ${v.proximo.toLocaleString("en-US")} km`;
    if (proximoAServicio(v) && !a.ordenes.some((o) => o.vehiculoId === v.id && o.motivo === servicio)) {
      filas.push({ clave: `s-${v.id}`, vehiculoId: v.id, vehiculo: nombre, motivo: restantes(v) < 0 ? `Pasado ${(-restantes(v)).toLocaleString("en-US")} km del servicio` : `Faltan ${restantes(v).toLocaleString("en-US")} km para el servicio`, costo: COSTO_TALLER.Servicio, orden: servicio });
    }
    a.incidentes.filter((i) => i.vehiculoId === v.id && i.estado !== "Resuelto" && i.tipo !== "Multa EMETRA").forEach((i) => {
      const orden = `${i.tipo}: ${i.descripcion}`;
      if (!a.ordenes.some((o) => o.vehiculoId === v.id && o.motivo === orden)) filas.push({ clave: i.id, vehiculoId: v.id, vehiculo: nombre, motivo: `${i.tipo}, ${i.descripcion}`, costo: COSTO_TALLER[i.tipo] ?? 0, orden });
    });
    return filas;
  });
  const solicitudes = a.solicitudes.filter((s) => s.estado === "Pendiente" && requiereDueno(s));
  const cotizaciones = a.cotizaciones.filter((c) => c.estado === "Pendiente de firma");
  const total = escalados.length + excepcionesFlota.length + solicitudes.length + cotizaciones.length;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="cl-h1">Tablero por excepciones</h2><p className="text-sm">{total ? <><span className="cl-cifra font-semibold text-[var(--tinta)]">{total}</span> asuntos requieren su atención. Todo lo demás está en orden.</> : "Todo está en orden, no hay nada que requiera su atención."}</p></div>
        <button type="button" onClick={alVerOperacion} className="cl-boton cl-boton-linea cl-boton-chico"><Eye size={14} strokeWidth={1.5} aria-hidden /> Ver operación completa</button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="grid min-w-0 content-start gap-6 xl:col-span-7">
          <section className="cl-tarjeta" aria-label="Alertas escaladas">
            <div className="cl-titulo"><h2 className="cl-h2">Alertas escaladas</h2><Sello tono={escalados.length ? "rojo" : "verde"}>{escalados.length}</Sello></div>
            <ul className="cl-cuerpo grid gap-3">
              {escalados.map((x) => (
                <li key={x.id} className="grid gap-2 rounded-md border border-[var(--borde)] bg-white p-3">
                  <p className="text-[var(--tinta)]"><strong>{x.descripcion}</strong>, {x.estado === "pendiente" ? "sin confirmar" : "en ruta sin entregar"}. Responsable {a.nombreDe(x.responsableId)}, límite <span className="cl-cifra">{hora(x.limite)}</span>.</p>
                  <p className="text-xs font-semibold text-[var(--rojo)]">Escalado hace <span className="cl-cifra">{minutosAtraso(x, a.ahora)}</span> min, el supervisor no lo resolvió.</p>
                  <div><button type="button" disabled={!!x.exigidoTs} onClick={() => a.exigirReporte(x.id)} className="cl-boton cl-boton-chico">{x.exigidoTs ? `Reporte exigido a las ${hora(x.exigidoTs)}` : "Exigir reporte al Supervisor"}</button></div>
                </li>
              ))}
              {!escalados.length && <li className="flex items-center gap-2 text-sm"><CircleCheck size={16} strokeWidth={1.5} aria-hidden /> Ningún encargo atrasado.</li>}
            </ul>
          </section>

          <section className="cl-tarjeta" aria-label="Excepciones de flota y costos">
            <div className="cl-titulo"><h2 className="cl-h2">Excepciones de flota y costos</h2><Sello tono={excepcionesFlota.length ? "ambar" : "verde"}>{excepcionesFlota.length}</Sello></div>
            <ul className="cl-cuerpo grid gap-3">
              {excepcionesFlota.map((f) => (
                <li key={f.clave} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--borde)] bg-white p-3">
                  <div className="min-w-0"><strong className="text-[var(--tinta)]">{f.vehiculo}</strong><span className="cl-sub text-xs">{f.motivo}</span><span className="cl-sub text-xs">Costo estimado <span className="cl-cifra font-semibold">{q(f.costo)}</span></span></div>
                  <button type="button" onClick={() => a.aprobarOrdenTaller(f.vehiculoId, f.orden)} className="cl-boton cl-boton-chico"><Wrench size={14} strokeWidth={1.5} aria-hidden /> Aprobar orden de taller</button>
                </li>
              ))}
              {!excepcionesFlota.length && <li className="flex items-center gap-2 text-sm"><CircleCheck size={16} strokeWidth={1.5} aria-hidden /> Flota al día, sin gastos por aprobar.</li>}
            </ul>
          </section>
        </div>

        <section className="cl-tarjeta min-w-0 self-start xl:col-span-5" aria-label="Aprobaciones pendientes">
          <div className="cl-titulo"><h2 className="cl-h2">Aprobaciones pendientes</h2><Sello tono={solicitudes.length + cotizaciones.length ? "ambar" : "verde"}>{solicitudes.length + cotizaciones.length}</Sello></div>
          <ul className="cl-cuerpo grid gap-3">
            {cotizaciones.map((c) => (
              <li key={c.id} className="grid gap-2 rounded-md border border-[var(--borde)] bg-white p-3">
                <p className="flex items-start gap-2 text-[var(--tinta)]"><FileSignature size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><span><strong>{c.numero}, {c.cliente}</strong><span className="cl-sub text-xs">Cotización por <span className="cl-cifra font-semibold">{q(c.subtotal)}</span> más IVA, <span className="cl-cifra">{momentoDe(c.ts)}</span></span></span></p>
                <div className="flex gap-2"><button type="button" onClick={() => a.resolverCotizacion(c.id, true)} className="cl-boton cl-boton-chico">Aprobar</button><button type="button" onClick={() => a.resolverCotizacion(c.id, false)} className="cl-boton cl-boton-linea cl-boton-chico">Rechazar</button></div>
              </li>
            ))}
            {solicitudes.map((s) => (
              <li key={s.id} className="grid gap-2 rounded-md border border-[var(--borde)] bg-white p-3">
                <p className="text-[var(--tinta)]"><strong>{a.nombreDe(s.empleadoId)}, {s.tipo}</strong><span className="cl-sub text-xs">{s.detalle}, <span className="cl-cifra font-semibold">{q(s.monto ?? 0)}</span></span></p>
                <div className="flex gap-2"><button type="button" onClick={() => a.resolverSolicitud(s.id, true, "Dueño")} className="cl-boton cl-boton-chico">Aprobar</button><button type="button" onClick={() => a.resolverSolicitud(s.id, false, "Dueño")} className="cl-boton cl-boton-linea cl-boton-chico">Rechazar</button></div>
              </li>
            ))}
            {!solicitudes.length && !cotizaciones.length && <li className="flex items-center gap-2 text-sm"><CircleCheck size={16} strokeWidth={1.5} aria-hidden /> No hay firmas pendientes.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
