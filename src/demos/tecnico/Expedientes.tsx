import { useEffect, useState } from "react";
import { Download, Plus, Save } from "lucide-react";
import { fechaDe, momentoDe, q, type Empleado, type TipoMovimiento } from "./modelos";
import { BANCOS, PROYECTOS, buscarProyecto, type Almacen } from "./store";
import { exportarPlanilla } from "./Reporte";
import { Campo, Sello } from "./Comunes";

type Borrador = Pick<Empleado, "nombre" | "dpi" | "nit" | "telefono" | "direccion" | "emergencia" | "puesto" | "ingreso" | "proyectoId" | "banco" | "cuenta" | "tipoCuenta" | "igssAfiliacion"> & { salario: string };

const aBorrador = (e: Empleado): Borrador => ({ nombre: e.nombre, dpi: e.dpi, nit: e.nit, telefono: e.telefono, direccion: e.direccion, emergencia: e.emergencia, puesto: e.puesto, ingreso: e.ingreso, proyectoId: e.proyectoId, banco: e.banco, cuenta: e.cuenta, tipoCuenta: e.tipoCuenta, igssAfiliacion: e.igssAfiliacion, salario: String(e.salario) });

const MOTIVOS: Record<TipoMovimiento, string> = { bono: "Bono por desempeño / evidencia", extra: "Horas extra", descuento: "Descuento por tardanza / apagado de GPS" };

export default function Expedientes({ a }: { a: Almacen }) {
  const [id, setId] = useState(a.activos[0]?.id);
  const p = a.pagos.find((x) => x.e.id === id) ?? a.pagos[0];
  const [f, setF] = useState<Borrador | null>(p ? aBorrador(p.e) : null);
  const [guardado, setGuardado] = useState(false);
  const [tipo, setTipo] = useState<TipoMovimiento>("bono");
  const [monto, setMonto] = useState("");
  const [motivo, setMotivo] = useState(MOTIVOS.bono);
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10));
  const empleadoId = p?.e.id;

  useEffect(() => {
    const e = a.empleados.find((x) => x.id === empleadoId);
    if (e) { setF(aBorrador(e)); setGuardado(false); }
  }, [empleadoId, a.empleados]);

  if (!p || !f) return null;
  const movimientos = a.movimientos.filter((m) => m.empleadoId === p.e.id);
  const total = a.pagos.reduce((s, x) => s + x.total, 0);
  const campo = (k: keyof Borrador) => ({ value: f[k] as string, onChange: (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); setGuardado(false); } });
  const cambiarTipo = (t: TipoMovimiento) => { setTipo(t); setMotivo(MOTIVOS[t]); setMonto(""); };
  const agregar = () => {
    const n = Number(monto);
    if (n <= 0 || !motivo.trim()) return;
    a.aplicarMovimiento(p.e.id, tipo, n, `${motivo.trim()}, ${fechaDe(fecha)}`, tipo === "extra" ? n : undefined);
    setMonto("");
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="cl-tarjeta min-w-0 self-start xl:col-span-4">
        <div className="cl-titulo"><h2 className="cl-h2">Colaboradores</h2><span className="cl-cifra text-xs">{q(total)}</span></div>
        <ul>
          {a.pagos.map((x) => (
            <li key={x.e.id} data-activa={x.e.id === p.e.id ? "" : undefined} className="cl-lista-fila">
              <button type="button" onClick={() => setId(x.e.id)} aria-pressed={x.e.id === p.e.id}>
                <span className="min-w-0"><strong>{x.e.nombre}</strong><span className="cl-sub">{x.e.puesto}, {buscarProyecto(x.e.proyectoId).codigo}</span></span>
                <span className="cl-cifra font-semibold">{q(x.total)}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="cl-cuerpo border-t border-[var(--borde)]"><button type="button" onClick={() => exportarPlanilla(a)} className="cl-boton cl-boton-linea"><Download size={16} strokeWidth={1.5} aria-hidden /> Exportar Planilla y Tiempos (CSV)</button></div>
      </section>

      <div className="grid min-w-0 content-start gap-6 xl:col-span-8">
        <form className="cl-tarjeta" onSubmit={(ev) => { ev.preventDefault(); a.editarEmpleado(p.e.id, { ...f, salario: Number(f.salario) || p.e.salario }); setGuardado(true); }}>
          <div className="cl-titulo">
            <h2 className="cl-h2">Datos personales y laborales</h2>
            <div className="flex items-center gap-3">{guardado && <span className="text-xs text-[var(--verde)]" role="status">Cambios guardados</span>}<button type="submit" className="cl-boton cl-boton-chico"><Save size={14} strokeWidth={1.5} aria-hidden /> Guardar cambios</button></div>
          </div>
          <div className="cl-cuerpo grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Campo rotulo="Nombre completo"><input {...campo("nombre")} required /></Campo>
            <Campo rotulo="DPI"><input className="cl-cifra" {...campo("dpi")} required /></Campo>
            <Campo rotulo="NIT"><input className="cl-cifra" {...campo("nit")} required /></Campo>
            <Campo rotulo="Teléfono"><input className="cl-cifra" {...campo("telefono")} required /></Campo>
            <Campo rotulo="Dirección"><input {...campo("direccion")} required /></Campo>
            <Campo rotulo="Contacto de emergencia"><input {...campo("emergencia")} required /></Campo>
            <Campo rotulo="Puesto"><input {...campo("puesto")} required /></Campo>
            <Campo rotulo="Fecha de ingreso"><input type="date" {...campo("ingreso")} required /></Campo>
            <Campo rotulo="Proyecto asignado"><select {...campo("proyectoId")}>{PROYECTOS.map((x) => <option key={x.id} value={x.id}>{x.codigo}, {x.cliente}</option>)}</select></Campo>
            <Campo rotulo="Salario base mensual Q"><input type="number" min={1} inputMode="numeric" className="cl-cifra" {...campo("salario")} required /></Campo>
            <Campo rotulo="Banco"><select {...campo("banco")}>{BANCOS.map((b) => <option key={b}>{b}</option>)}</select></Campo>
            <Campo rotulo="Número de cuenta"><input className="cl-cifra" {...campo("cuenta")} required /></Campo>
            <Campo rotulo="Tipo de cuenta"><select {...campo("tipoCuenta")}><option>Monetaria</option><option>Ahorro</option></select></Campo>
            <Campo rotulo="Afiliación IGSS"><input className="cl-cifra" {...campo("igssAfiliacion")} required /></Campo>
          </div>
        </form>

        <section className="cl-tarjeta">
          <div className="cl-titulo">
            <div><h2 className="cl-h2">Nómina, IGSS, bonos y descuentos</h2><p className="text-xs">Salario base + Incentivo + Bonos + Horas extra - IGSS - Descuentos = Total neto</p></div>
            <Sello tono={p.cumple ? "verde" : "ambar"}>{p.cumple ? "Marcajes cumplidos" : "Marcajes pendientes"}</Sello>
          </div>
          <table className="cl-tabla">
            <tbody>
              <tr><td>Salario base pactado<span className="cl-sub">Intacto cuando cumple entrada y salida a tiempo</span></td><td className="cl-num cl-cifra">{q(p.e.salario)}</td></tr>
              <tr><td>Bonificación Incentivo de Ley</td><td className="cl-num cl-cifra">{q(p.incentivo)}</td></tr>
              <tr><td>Bonos por puntualidad GPS</td><td className="cl-num cl-cifra">{q(p.puntualidad)}</td></tr>
              <tr><td>Bonos por evidencias<span className="cl-sub">{p.propias} {p.propias === 1 ? "evidencia" : "evidencias"} publicadas</span></td><td className="cl-num cl-cifra">{q(p.porEvidencia)}</td></tr>
              <tr><td>Bonos manuales</td><td className="cl-num cl-cifra">{q(p.bonosManuales)}</td></tr>
              <tr><td>Horas extra</td><td className="cl-num cl-cifra">{q(p.extras)}</td></tr>
              <tr>
                <td>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="cl-interruptor"><input type="checkbox" role="switch" checked={p.e.igssActivo} onChange={(x) => a.editarEmpleado(p.e.id, { igssActivo: x.target.checked })} /><span>Descuento IGSS laboral</span></label>
                    <label className="flex items-center gap-1 text-xs">Porcentaje <input type="number" step="0.01" min={0} max={20} value={p.e.igssPct} onChange={(x) => a.editarEmpleado(p.e.id, { igssPct: Number(x.target.value) })} className="cl-cifra cl-chico" disabled={!p.e.igssActivo} /> %</label>
                  </div>
                </td>
                <td className="cl-num cl-cifra">{p.igss ? `-${q(p.igss)}` : q(0)}</td>
              </tr>
              <tr><td>Descuento por tardanza</td><td className="cl-num cl-cifra">{p.descuentoTardanza ? `-${q(p.descuentoTardanza)}` : q(0)}</td></tr>
              <tr><td>Descuentos y anticipos</td><td className="cl-num cl-cifra">{p.descuentosManuales ? `-${q(p.descuentosManuales)}` : q(0)}</td></tr>
            </tbody>
            <tfoot><tr><td className="font-semibold">Total neto a depositar, {p.e.banco} {p.e.tipoCuenta}</td><td className="cl-num cl-cifra font-semibold">{q(p.total)}</td></tr></tfoot>
          </table>

          <div className="cl-cuerpo grid gap-3 border-t border-[var(--borde)]">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de movimiento">
              <button type="button" aria-pressed={tipo === "bono"} onClick={() => cambiarTipo("bono")} className="cl-vista">Bono por desempeño</button>
              <button type="button" aria-pressed={tipo === "extra"} onClick={() => cambiarTipo("extra")} className="cl-vista">Horas extra</button>
              <button type="button" aria-pressed={tipo === "descuento"} onClick={() => cambiarTipo("descuento")} className="cl-vista">Descuento / Anticipo</button>
            </div>
            <div className="grid items-end gap-3 md:grid-cols-[8rem_1fr_9rem_auto]">
              <Campo rotulo={tipo === "extra" ? "Horas" : "Monto Q"}><input type="number" min={1} step={tipo === "extra" ? "0.5" : "1"} inputMode="decimal" className="cl-cifra" value={monto} onChange={(x) => setMonto(x.target.value)} /></Campo>
              <Campo rotulo="Motivo"><input value={motivo} onChange={(x) => setMotivo(x.target.value)} /></Campo>
              <Campo rotulo="Fecha"><input type="date" value={fecha} onChange={(x) => setFecha(x.target.value)} /></Campo>
              <button type="button" disabled={!a.puede.bonos || !Number(monto)} onClick={agregar} className="cl-boton"><Plus size={14} strokeWidth={1.5} aria-hidden /> Agregar</button>
            </div>
            {!a.puede.bonos && <p className="text-xs">Su usuario no tiene permiso para aplicar movimientos de nómina.</p>}
          </div>
        </section>

        <section className="cl-tarjeta">
          <div className="cl-titulo"><h2 className="cl-h2">Bitácora de movimientos</h2></div>
          <div className="overflow-x-auto">
            <table className="cl-tabla">
              <thead><tr><th>Fecha</th><th>Tipo</th><th>Motivo</th><th>Autorizó</th><th className="cl-num">Monto</th></tr></thead>
              <tbody>
                {movimientos.map((m) => (
                  <tr key={m.id}><td className="cl-cifra">{momentoDe(m.ts)}</td><td>{m.tipo === "bono" ? "Bono" : m.tipo === "extra" ? `Horas extra, ${m.horas ?? 0} h` : "Descuento"}</td><td>{m.motivo}</td><td>{m.autor}</td><td className="cl-num cl-cifra">{m.tipo === "descuento" ? `-${q(m.monto)}` : `+${q(m.monto)}`}</td></tr>
                ))}
                {!movimientos.length && <tr><td colSpan={5}>Sin movimientos manuales en el período.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
