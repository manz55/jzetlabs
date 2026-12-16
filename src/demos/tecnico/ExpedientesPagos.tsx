import { useState } from "react";
import { Download, Plus } from "lucide-react";
import { IGSS_PATRONAL, INCENTIVO_LEY, PROVISION_MENSUAL, momentoDe, q, type ConceptoViatico, type Empleado, type Viatico } from "./modelos";
import { proyeccionEmpleado, type Almacen } from "./store";
import { exportarProyecciones } from "./Reporte";
import { Campo, Sello } from "./Comunes";
import { EnlaceEmpleado } from "./Enlaces";

const CONCEPTOS: ConceptoViatico[] = ["Combustible", "Alimentación", "Hospedaje"];

export function Viaticos({ a, e }: { a: Almacen; e: Empleado }) {
  const [concepto, setConcepto] = useState<ConceptoViatico>("Combustible");
  const [destino, setDestino] = useState("");
  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState<Viatico["tipo"]>("Reembolsable");
  const propios = a.viaticos.filter((v) => v.empleadoId === e.id);
  const pendiente = propios.filter((v) => v.estado === "Pendiente").reduce((s, v) => s + v.monto, 0);
  const global = a.viaticos.filter((v) => v.estado === "Pendiente");

  return (
    <div className="grid gap-6">
      <section className="cl-tarjeta">
        <div className="cl-titulo"><div><h2 className="cl-h2">Viáticos de {e.nombre}</h2><p className="text-xs">Por liquidar <span className="cl-cifra font-semibold">{q(pendiente)}</span>. En toda la empresa hay <span className="cl-cifra">{global.length}</span> viáticos abiertos por <span className="cl-cifra">{q(global.reduce((s, v) => s + v.monto, 0))}</span>.</p></div></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Fecha</th><th>Concepto</th><th>Destino</th><th>Tipo</th><th>Estado</th><th className="cl-num">Monto</th><th>Acción</th></tr></thead>
            <tbody>
              {propios.map((v) => (
                <tr key={v.id}>
                  <td className="cl-cifra">{momentoDe(v.ts)}</td>
                  <td>{v.concepto}</td>
                  <td>{v.destino}</td>
                  <td>{v.tipo === "Reembolsable" ? "Reembolsable" : "Anticipo"}</td>
                  <td><Sello tono={v.estado === "Liquidado" ? "verde" : "ambar"}>{v.estado}</Sello></td>
                  <td className="cl-num cl-cifra">{q(v.monto)}</td>
                  <td><button type="button" disabled={v.estado === "Liquidado"} onClick={() => a.liquidarViatico(v.id)} className="cl-boton cl-boton-linea cl-boton-chico">Liquidar</button></td>
                </tr>
              ))}
              {!propios.length && <tr><td colSpan={7}>Sin viáticos registrados para este colaborador.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <form className="cl-tarjeta" onSubmit={(ev) => { ev.preventDefault(); const n = Number(monto); if (n <= 0 || !destino.trim()) return; a.registrarViatico(e.id, concepto, destino.trim(), n, tipo); setDestino(""); setMonto(""); }}>
        <div className="cl-titulo"><h2 className="cl-h2">Registrar viático</h2></div>
        <div className="cl-cuerpo grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_2fr_1fr_1fr_auto]">
          <Campo rotulo="Concepto"><select value={concepto} onChange={(x) => setConcepto(x.target.value as ConceptoViatico)}>{CONCEPTOS.map((c) => <option key={c}>{c}</option>)}</select></Campo>
          <Campo rotulo="Destino o comisión"><input value={destino} onChange={(x) => setDestino(x.target.value)} placeholder="Antigua Guatemala, instalación de cámaras" required /></Campo>
          <Campo rotulo="Monto Q"><input type="number" min={1} inputMode="decimal" className="cl-cifra" value={monto} onChange={(x) => setMonto(x.target.value)} required /></Campo>
          <Campo rotulo="Tipo"><select value={tipo} onChange={(x) => setTipo(x.target.value as Viatico["tipo"])}><option>Reembolsable</option><option>Anticipo</option></select></Campo>
          <button type="submit" className="cl-boton"><Plus size={14} strokeWidth={1.5} aria-hidden /> Registrar</button>
        </div>
      </form>
    </div>
  );
}

export function Prestamos({ a, e }: { a: Almacen; e: Empleado }) {
  const [motivo, setMotivo] = useState("");
  const [monto, setMonto] = useState("");
  const [cuota, setCuota] = useState("");
  const [concepto, setConcepto] = useState("");
  const [pago, setPago] = useState("");
  const propios = a.prestamos.filter((x) => x.empleadoId === e.id);
  const pendientes = a.pendientes.filter((x) => x.empleadoId === e.id);

  return (
    <div className="grid gap-6">
      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Préstamos y anticipos de {e.nombre}</h2><span className="cl-cifra text-xs">Saldo {q(propios.reduce((s, x) => s + x.saldo, 0))}</span></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Fecha</th><th>Motivo</th><th className="cl-num">Monto total</th><th className="cl-num">Saldo</th><th className="cl-num">Cuota por período</th><th>Acción</th></tr></thead>
            <tbody>
              {propios.map((x) => (
                <tr key={x.id}>
                  <td className="cl-cifra">{momentoDe(x.ts)}</td>
                  <td>{x.motivo}</td>
                  <td className="cl-num cl-cifra">{q(x.monto)}</td>
                  <td className="cl-num cl-cifra">{q(x.saldo)}</td>
                  <td className="cl-num"><input aria-label="Cuota por período" type="number" min={0} inputMode="decimal" className="cl-cifra cl-chico" value={x.cuota} onChange={(ev) => a.editarPrestamo(x.id, { cuota: Math.max(0, Number(ev.target.value)) })} /></td>
                  <td><button type="button" disabled={x.saldo <= 0} onClick={() => a.abonarPrestamo(x.id, x.cuota)} className="cl-boton cl-boton-linea cl-boton-chico">Abonar cuota</button></td>
                </tr>
              ))}
              {!propios.length && <tr><td colSpan={6}>Sin préstamos ni anticipos activos.</td></tr>}
            </tbody>
          </table>
        </div>
        <form className="cl-cuerpo grid items-end gap-3 border-t border-[var(--borde)] sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto]" onSubmit={(ev) => { ev.preventDefault(); const n = Number(monto); const c = Number(cuota); if (n <= 0 || c <= 0 || !motivo.trim()) return; a.registrarPrestamo(e.id, motivo.trim(), n, c); setMotivo(""); setMonto(""); setCuota(""); }}>
          <Campo rotulo="Motivo del préstamo"><input value={motivo} onChange={(x) => setMotivo(x.target.value)} required /></Campo>
          <Campo rotulo="Monto total Q"><input type="number" min={1} inputMode="decimal" className="cl-cifra" value={monto} onChange={(x) => setMonto(x.target.value)} required /></Campo>
          <Campo rotulo="Cuota por período Q"><input type="number" min={1} inputMode="decimal" className="cl-cifra" value={cuota} onChange={(x) => setCuota(x.target.value)} required /></Campo>
          <button type="submit" className="cl-boton"><Plus size={14} strokeWidth={1.5} aria-hidden /> Registrar préstamo</button>
        </form>
      </section>

      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Pagos pendientes</h2><span className="cl-cifra text-xs">{q(pendientes.filter((x) => !x.pagado).reduce((s, x) => s + x.monto, 0))}</span></div>
        <ul className="cl-cuerpo grid gap-2">
          {pendientes.map((x) => (
            <li key={x.id} className="cl-fila">
              <span><strong className="text-[var(--tinta)]">{x.concepto}</strong><span className="cl-sub cl-cifra text-xs">{momentoDe(x.ts)}, {q(x.monto)}</span></span>
              {x.pagado ? <Sello tono="verde">Pagado</Sello> : <button type="button" onClick={() => a.pagarPendiente(x.id)} className="cl-boton cl-boton-chico">Marcar pagado</button>}
            </li>
          ))}
          {!pendientes.length && <li className="text-sm">Sin pagos pendientes.</li>}
        </ul>
        <form className="cl-cuerpo grid items-end gap-3 border-t border-[var(--borde)] sm:grid-cols-[2fr_1fr_auto]" onSubmit={(ev) => { ev.preventDefault(); const n = Number(pago); if (n <= 0 || !concepto.trim()) return; a.registrarPendiente(e.id, concepto.trim(), n); setConcepto(""); setPago(""); }}>
          <Campo rotulo="Concepto"><input value={concepto} onChange={(x) => setConcepto(x.target.value)} required /></Campo>
          <Campo rotulo="Monto Q"><input type="number" min={1} inputMode="decimal" className="cl-cifra" value={pago} onChange={(x) => setPago(x.target.value)} required /></Campo>
          <button type="submit" className="cl-boton"><Plus size={14} strokeWidth={1.5} aria-hidden /> Agregar</button>
        </form>
      </section>
    </div>
  );
}

export function Proyecciones({ a, e }: { a: Almacen; e: Empleado }) {
  const r = proyeccionEmpleado(e);
  const filas: [string, number][] = [
    ["Salario base", e.salario],
    [`Bonificación Incentivo, Decreto 37-2001`, INCENTIVO_LEY],
    [`IGSS patronal ${IGSS_PATRONAL}%`, r.igssPatronal],
    [`Provisión mensual de Bono 14, ${PROVISION_MENSUAL}%`, r.bono14],
    [`Provisión mensual de Aguinaldo, ${PROVISION_MENSUAL}%`, r.aguinaldo],
  ];
  const todos = a.activos.map((x) => ({ x, r: proyeccionEmpleado(x) }));
  const suma = (k: "mensual" | "trimestre" | "anual") => todos.reduce((s, y) => s + y.r[k], 0);
  const pasivo = a.pendientes.filter((x) => !x.pagado).reduce((s, x) => s + x.monto, 0) + todos.reduce((s, y) => s + y.r.bono14 + y.r.aguinaldo, 0);

  return (
    <div className="grid gap-6">
      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Proyección de {e.nombre}</h2></div>
        <div className="overflow-x-auto">
        <table className="cl-tabla">
          <thead><tr><th>Concepto</th><th className="cl-num">1 mes</th><th className="cl-num">3 meses</th><th className="cl-num">1 año</th></tr></thead>
          <tbody>{filas.map(([n, v]) => <tr key={n}><td>{n}</td><td className="cl-num cl-cifra">{q(v)}</td><td className="cl-num cl-cifra">{q(Math.round(v * 3 * 100) / 100)}</td><td className="cl-num cl-cifra">{q(Math.round(v * 12 * 100) / 100)}</td></tr>)}</tbody>
          <tfoot><tr><td className="font-semibold">Costo total para la empresa</td><td className="cl-num cl-cifra font-semibold">{q(r.mensual)}</td><td className="cl-num cl-cifra font-semibold">{q(r.trimestre)}</td><td className="cl-num cl-cifra font-semibold">{q(r.anual)}</td></tr></tfoot>
        </table>
        </div>
      </section>

      <section className="cl-tarjeta">
        <div className="cl-titulo"><div><h2 className="cl-h2">Proyección de la planilla completa</h2><p className="text-xs">Pasivo laboral acumulado entre provisiones y pagos pendientes <span className="cl-cifra font-semibold">{q(Math.round(pasivo * 100) / 100)}</span></p></div><button type="button" onClick={() => exportarProyecciones(a)} className="cl-boton cl-boton-linea cl-boton-chico"><Download size={14} strokeWidth={1.5} aria-hidden /> Exportar (Excel, CSV)</button></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Colaborador</th><th className="cl-num">1 mes</th><th className="cl-num">3 meses</th><th className="cl-num">1 año</th></tr></thead>
            <tbody>{todos.map(({ x, r: y }) => <tr key={x.id}><td><EnlaceEmpleado id={x.id}>{x.nombre}</EnlaceEmpleado></td><td className="cl-num cl-cifra">{q(y.mensual)}</td><td className="cl-num cl-cifra">{q(y.trimestre)}</td><td className="cl-num cl-cifra">{q(y.anual)}</td></tr>)}</tbody>
            <tfoot><tr><td className="font-semibold">Total planilla</td><td className="cl-num cl-cifra font-semibold">{q(Math.round(suma("mensual") * 100) / 100)}</td><td className="cl-num cl-cifra font-semibold">{q(Math.round(suma("trimestre") * 100) / 100)}</td><td className="cl-num cl-cifra font-semibold">{q(Math.round(suma("anual") * 100) / 100)}</td></tr></tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
