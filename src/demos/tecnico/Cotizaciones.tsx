import { useState, type FormEvent } from "react";
import { Sello } from "./Comunes";
import { fechaDe, hoyIso, momentoDe, q, type EstadoCotizacion, type EstadoProveedor } from "./modelos";
import type { Almacen } from "./store";

const TONO_COTIZACION: Record<EstadoCotizacion, "verde" | "ambar" | "marino"> = { Aprobada: "verde", "En revisión": "ambar", Enviada: "marino" };
const TONO_PROVEEDOR: Record<EstadoProveedor, "verde" | "ambar" | "marino"> = { Entregado: "verde", "Por confirmar": "ambar", "A tiempo": "marino" };

function Clientes({ a }: { a: Almacen }) {
  const [cliente, setCliente] = useState("");
  const [proyecto, setProyecto] = useState("");
  const [monto, setMonto] = useState("");
  const [creada, setCreada] = useState<string | null>(null);
  const valor = Number(monto);
  const valido = cliente.trim().length > 2 && proyecto.trim().length > 2 && Number.isFinite(valor) && valor > 0;

  const crear = (e: FormEvent) => {
    e.preventDefault();
    if (!valido) return;
    setCreada(a.crearCotizacion(cliente.trim(), proyecto.trim(), Math.round(valor)));
    setCliente("");
    setProyecto("");
    setMonto("");
  };

  return (
    <section className="cl-tarjeta min-w-0">
      <div className="cl-titulo">
        <h2 className="cl-h2">Cotizaciones a clientes</h2>
        <p className="text-xs">{a.resumen.cotizacionesActivas} activas por {q(a.resumen.montoActivas)}, {q(a.resumen.montoAprobado)} aprobadas</p>
      </div>
      <form onSubmit={crear} className="grid grid-cols-1 items-end gap-3 border-b border-[var(--borde)] p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_9rem_auto]">
        <label className="cl-campo"><span>Cliente</span><input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Colegio San Ignacio" /></label>
        <label className="cl-campo"><span>Proyecto o servicio</span><input value={proyecto} onChange={(e) => setProyecto(e.target.value)} placeholder="Aire acondicionado para 12 aulas" /></label>
        <label className="cl-campo"><span>Monto en Q</span><input type="number" min={1} inputMode="numeric" value={monto} onChange={(e) => setMonto(e.target.value)} /></label>
        <button type="submit" disabled={!valido} className="cl-boton">+ Crear cotización</button>
      </form>
      {creada && <p className="cl-aviso m-4 mb-0" role="status">{creada} creada y enviada. Ya cuenta en las cotizaciones activas.</p>}
      <div className="overflow-x-auto">
        <table className="cl-tabla">
          <thead>
            <tr><th>Código</th><th>Cliente</th><th>Proyecto</th><th className="cl-num">Monto</th><th>Estado</th><th /></tr>
          </thead>
          <tbody>
            {a.cotizaciones.map((c) => (
              <tr key={c.codigo}>
                <td><b>{c.codigo}</b><span className="cl-sub">{momentoDe(c.creada)}</span></td>
                <td>{c.cliente}</td>
                <td>{c.proyecto}</td>
                <td className="cl-num"><b>{q(c.monto)}</b></td>
                <td><Sello tono={TONO_COTIZACION[c.estado]}>{c.estado}</Sello></td>
                <td>
                  <div className="cl-acciones">
                    {c.estado !== "Aprobada" && <button type="button" onClick={() => a.aprobarCotizacion(c.codigo)} className="cl-boton cl-boton-verde cl-boton-chico">Aprobar</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Proveedores({ a }: { a: Almacen }) {
  return (
    <section className="cl-tarjeta min-w-0">
      <div className="cl-titulo">
        <h2 className="cl-h2">Seguimiento a proveedores</h2>
        <p className="text-xs">{a.resumen.ordenesPendientes} órdenes pendientes de recibir</p>
      </div>
      <div className="overflow-x-auto">
        <table className="cl-tabla">
          <thead>
            <tr><th>Proveedor</th><th>Material solicitado</th><th>Fecha comprometida</th><th>Estado</th><th /></tr>
          </thead>
          <tbody>
            {a.proveedores.map((p) => (
              <tr key={p.id}>
                <td><b>{p.proveedor}</b></td>
                <td>{p.material}</td>
                <td>{p.fecha === hoyIso() ? "Hoy" : fechaDe(p.fecha)}{p.recibida ? <span className="cl-sub">Recibido {momentoDe(p.recibida)}</span> : null}</td>
                <td><Sello tono={TONO_PROVEEDOR[p.estado]}>{p.estado}</Sello></td>
                <td>
                  <div className="cl-acciones">
                    {p.estado !== "Entregado" && <button type="button" onClick={() => a.marcarRecibido(p.id)} className="cl-boton cl-boton-linea cl-boton-chico">Marcar recibido</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function Cotizaciones({ a }: { a: Almacen }) {
  return (
    <div className="grid gap-6">
      <Clientes a={a} />
      <Proveedores a={a} />
    </div>
  );
}
