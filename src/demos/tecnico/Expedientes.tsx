import { useState } from "react";
import { Download, Minus, Plus, X } from "lucide-react";
import { fechaDe, momentoDe, q, type TipoMovimiento } from "./modelos";
import { buscarProyecto, type Almacen } from "./store";
import { exportarPlanilla } from "./Reporte";
import { Campo, Dialogo, Sello } from "./Comunes";

const MOTIVOS: Record<TipoMovimiento, string[]> = {
  bono: ["Bono por instalación extra", "Bono instalación rápida", "Bono por rack certificado sin observaciones"],
  descuento: ["Descuento por tardanza / apagado de GPS", "Descuento por herramienta extraviada", "Descuento por falta injustificada"],
};

export default function Expedientes({ a }: { a: Almacen }) {
  const [id, setId] = useState(a.activos[0]?.id);
  const [modal, setModal] = useState<TipoMovimiento | null>(null);
  const [monto, setMonto] = useState("");
  const [motivo, setMotivo] = useState("");
  const abrir = (t: TipoMovimiento) => { setMonto(""); setMotivo(MOTIVOS[t][0]); setModal(t); };
  const p = a.pagos.find((x) => x.e.id === id) ?? a.pagos[0];
  const movimientos = p ? a.movimientos.filter((m) => m.empleadoId === p.e.id) : [];
  const total = a.pagos.reduce((s, x) => s + x.total, 0);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="cl-tarjeta min-w-0 xl:col-span-5">
        <div className="cl-titulo"><h2 className="cl-h2">Planilla del período</h2><span className="text-xs">Total {q(total)}</span></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Empleado</th><th className="cl-num">Total neto</th></tr></thead>
            <tbody>
              {a.pagos.map((x) => (
                <tr key={x.e.id} data-activa={x.e.id === p?.e.id ? "" : undefined} className="cl-seleccion">
                  <td><button type="button" onClick={() => setId(x.e.id)} aria-pressed={x.e.id === p?.e.id} className="cl-fila-boton"><strong>{x.e.nombre}</strong><span className="cl-sub">{x.e.puesto}</span></button></td>
                  <td className="cl-num font-semibold">{q(x.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="cl-cuerpo border-t border-[var(--borde)]"><button type="button" onClick={() => exportarPlanilla(a)} className="cl-boton"><Download size={16} strokeWidth={1.5} aria-hidden /> Exportar Planilla y Tiempos (CSV)</button></div>
      </section>

      {p && (
        <div className="grid min-w-0 content-start gap-6 xl:col-span-7">
          <section className="cl-tarjeta">
            <div className="cl-titulo"><h2 className="cl-h2">Expediente de {p.e.nombre}</h2><Sello tono="marino">{buscarProyecto(p.e.proyectoId).codigo}</Sello></div>
            <dl className="cl-cuerpo grid gap-4 sm:grid-cols-2">
              {[
                ["Nombre completo", p.e.nombre], ["DPI", p.e.dpi], ["Teléfono", p.e.telefono], ["Contacto de emergencia", p.e.emergencia],
                ["Puesto", p.e.puesto], ["Fecha de ingreso", fechaDe(p.e.ingreso)], ["Salario base mensual", q(p.e.salario)], ["Proyecto", buscarProyecto(p.e.proyectoId).cliente],
              ].map(([k, v]) => <div key={k}><dt className="text-xs">{k}</dt><dd className="font-semibold text-[var(--marino)]">{v}</dd></div>)}
            </dl>
          </section>

          <section className="cl-tarjeta">
            <div className="cl-titulo">
              <div><h2 className="cl-h2">Desglose de pago</h2><p className="text-xs">Salario base + Bonos - Descuentos = Total neto</p></div>
              <div className="flex gap-2">
                <button type="button" disabled={!a.puede.bonos} onClick={() => abrir("bono")} className="cl-boton cl-boton-verde cl-boton-chico"><Plus size={14} strokeWidth={1.5} aria-hidden /> Aplicar Bono</button>
                <button type="button" disabled={!a.puede.bonos} onClick={() => abrir("descuento")} className="cl-boton cl-boton-linea cl-boton-chico"><Minus size={14} strokeWidth={1.5} aria-hidden /> Aplicar Descuento</button>
              </div>
            </div>
            <table className="cl-tabla">
              <tbody>
                <tr><td>Salario base</td><td className="cl-num">{q(p.e.salario)}</td></tr>
                <tr><td>Bono de puntualidad por GPS<span className="cl-sub">Solo con llegada automática a tiempo</span></td><td className="cl-num">{q(p.puntualidad)}</td></tr>
                <tr><td>Bonos por evidencias<span className="cl-sub">{p.propias} {p.propias === 1 ? "evidencia" : "evidencias"} publicadas</span></td><td className="cl-num">{q(p.porEvidencia)}</td></tr>
                <tr><td>Bonos manuales</td><td className="cl-num">{q(p.bonosManuales)}</td></tr>
                <tr><td>Descuento por tardanza</td><td className="cl-num">{p.descuentoTardanza ? `-${q(p.descuentoTardanza)}` : q(0)}</td></tr>
                <tr><td>Descuentos manuales</td><td className="cl-num">{p.descuentosManuales ? `-${q(p.descuentosManuales)}` : q(0)}</td></tr>
              </tbody>
              <tfoot><tr><td className="font-semibold">Total neto a pagar</td><td className="cl-num font-semibold">{q(p.total)}</td></tr></tfoot>
            </table>
          </section>

          <section className="cl-tarjeta">
            <div className="cl-titulo"><h2 className="cl-h2">Bitácora de movimientos</h2></div>
            <table className="cl-tabla">
              <thead><tr><th>Fecha</th><th>Motivo</th><th>Autorizó</th><th className="cl-num">Monto</th></tr></thead>
              <tbody>
                {movimientos.map((m) => (
                  <tr key={m.id}><td>{momentoDe(m.ts)}</td><td>{m.motivo}</td><td>{m.autor}</td><td className="cl-num">{m.tipo === "bono" ? `+${q(m.monto)}` : `-${q(m.monto)}`}</td></tr>
                ))}
                {!movimientos.length && <tr><td colSpan={4}>Sin movimientos manuales en el período.</td></tr>}
              </tbody>
            </table>
          </section>
        </div>
      )}

      <Dialogo abierto={!!modal} alCerrar={() => setModal(null)} titulo="Bono o descuento">
        {modal && p && (
          <form className="grid gap-4 p-5" onSubmit={(ev) => { ev.preventDefault(); const n = Number(monto); if (n <= 0 || !motivo.trim()) return; a.aplicarMovimiento(p.e.id, modal, n, motivo.trim()); setModal(null); }}>
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="cl-h2">{modal === "bono" ? "Aplicar bono" : "Aplicar descuento"}</h2><p className="text-xs">{p.e.nombre}</p></div>
              <button type="button" onClick={() => setModal(null)} className="cl-boton cl-boton-linea cl-boton-chico"><X size={14} strokeWidth={1.5} aria-hidden /> Cerrar</button>
            </div>
            <Campo rotulo="Monto Q"><input type="number" min={1} inputMode="numeric" value={monto} onChange={(x) => setMonto(x.target.value)} placeholder="150" required /></Campo>
            <Campo rotulo="Motivo">
              <input list="motivos-climatec" value={motivo} onChange={(x) => setMotivo(x.target.value)} required />
              <datalist id="motivos-climatec">{MOTIVOS[modal].map((m) => <option key={m} value={m} />)}</datalist>
            </Campo>
            <div className="flex gap-3"><button type="submit" className="cl-boton">Guardar</button><button type="button" onClick={() => setModal(null)} className="cl-boton cl-boton-linea">Cancelar</button></div>
          </form>
        )}
      </Dialogo>
    </div>
  );
}
