import { useState } from "react";
import { CheckCircle2, PackageCheck, Plus } from "lucide-react";
import { fechaDe, q } from "./modelos";
import { buscarProyecto, type Almacen } from "./store";
import { Campo, Sello } from "./Comunes";

const tonoOrden = { "A tiempo": "verde", "Por confirmar": "acero", Urgente: "ambar", Entregado: "verde" } as const;

export default function Cotizaciones({ a }: { a: Almacen }) {
  const [cliente, setCliente] = useState("");
  const [sistema, setSistema] = useState("");
  const [monto, setMonto] = useState("");
  const valido = cliente.trim() && sistema.trim() && Number(monto) > 0;
  const ordenadas = [...a.ordenes].sort((x, y) => Number(x.estado === "Entregado") - Number(y.estado === "Entregado") || y.creada - x.creada);

  return (
    <div className="grid gap-6">
      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Cotizaciones</h2><span className="text-xs">{a.resumen.enviadas} enviadas por {q(a.resumen.montoEnviadas)}</span></div>
        <form
          className="cl-cuerpo grid items-end gap-3 border-b border-[var(--borde)] md:grid-cols-[1.2fr_1.6fr_0.7fr_auto]"
          onSubmit={(e) => { e.preventDefault(); if (!valido) return; a.crearCotizacion(cliente.trim(), sistema.trim(), Number(monto)); setCliente(""); setSistema(""); setMonto(""); }}
        >
          <Campo rotulo="Cliente"><input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Hospital Herrera Llerandi" /></Campo>
          <Campo rotulo="Proyecto o sistema CCTV o red"><input value={sistema} onChange={(e) => setSistema(e.target.value)} placeholder="CCTV de 16 cámaras y red" /></Campo>
          <Campo rotulo="Monto Q"><input type="number" min={1} inputMode="numeric" value={monto} onChange={(e) => setMonto(e.target.value)} placeholder="35000" /></Campo>
          <button type="submit" disabled={!valido} className="cl-boton"><Plus size={16} strokeWidth={1.5} aria-hidden /> Crear cotización</button>
        </form>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Código</th><th>Cliente</th><th>Sistema</th><th className="cl-num">Monto</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {a.cotizaciones.map((c) => (
                <tr key={c.codigo}>
                  <td className="font-semibold">{c.codigo}</td>
                  <td>{c.cliente}</td>
                  <td>{c.sistema}</td>
                  <td className="cl-num">{q(c.monto)}</td>
                  <td><Sello tono={c.estado === "Aprobada" ? "verde" : "ambar"}>{c.estado}</Sello></td>
                  <td>{c.estado === "Enviada" && <div className="cl-acciones"><button type="button" onClick={() => a.aprobarCotizacion(c.codigo)} className="cl-boton cl-boton-verde cl-boton-chico"><CheckCircle2 size={14} strokeWidth={1.5} aria-hidden /> Aprobar</button></div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Órdenes a proveedores</h2><span className="text-xs">{a.resumen.ordenesPendientes} pendientes</span></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Proveedor</th><th>Material</th><th>Proyecto</th><th>Entrega</th><th className="cl-num">Costo</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {ordenadas.map((o) => (
                <tr key={o.id}>
                  <td>{o.proveedor}{o.solicitante && <span className="cl-sub">Pedido urgente de {o.solicitante}</span>}</td>
                  <td>{o.material}</td>
                  <td>{buscarProyecto(o.proyectoId).codigo}</td>
                  <td>{fechaDe(o.fecha)}</td>
                  <td className="cl-num">{q(o.costo)}</td>
                  <td><Sello tono={tonoOrden[o.estado]}>{o.estado}</Sello></td>
                  <td>{o.estado !== "Entregado" && <div className="cl-acciones"><button type="button" onClick={() => a.marcarEntregado(o.id)} className="cl-boton cl-boton-linea cl-boton-chico"><PackageCheck size={14} strokeWidth={1.5} aria-hidden /> Marcar entregado en obra</button></div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
