import { useState } from "react";
import { Download } from "lucide-react";
import { fechaDe, momentoDe, q } from "./modelos";
import { buscarProyecto, type Almacen } from "./store";
import { exportarPlanilla } from "./Reporte";
import { Sello } from "./Comunes";

export default function Expedientes({ a }: { a: Almacen }) {
  const [id, setId] = useState(a.activos[0]?.id);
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
            <div className="cl-titulo"><h2 className="cl-h2">Desglose de pago</h2><span className="text-xs">Salario base + Bonos - Descuentos = Total neto</span></div>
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
    </div>
  );
}
