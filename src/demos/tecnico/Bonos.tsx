import { Download } from "lucide-react";
import { hora, q } from "./modelos";
import { exportarReporte } from "./Reporte";
import type { Almacen } from "./store";

export default function Bonos({ a }: { a: Almacen }) {
  const { resumen: r } = a;
  const barras = [
    { nombre: "Ingresos por cotizaciones", valor: r.ingresos, clase: "cl-b-verde" },
    { nombre: "Nómina proyectada", valor: r.nomina, clase: "cl-b-marino" },
    { nombre: "Combustible", valor: r.combustible, clase: "cl-b-acero" },
    { nombre: "Mantenimiento de flota", valor: r.mantenimiento, clase: "cl-b-ambar" },
  ];
  const tope = Math.max(...barras.map((b) => b.valor));

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="cl-tarjeta min-w-0 xl:col-span-8">
        <div className="cl-titulo"><h2 className="cl-h2">Pago por colaborador</h2><span className="text-xs">Salario base + Bonos de cumplimiento - Descuentos = Total proyectado</span></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Colaborador</th><th>Marcaje</th><th className="cl-num">Base</th><th className="cl-num">Bonos</th><th className="cl-num">Horas extra</th><th className="cl-num">Descuentos</th><th className="cl-num">Total</th></tr></thead>
            <tbody>
              {a.pagos.map((p) => (
                <tr key={p.c.id}>
                  <td className="font-semibold">{p.c.nombre}<span className="cl-sub">{p.propias} {p.propias === 1 ? "evidencia" : "evidencias"}</span></td>
                  <td>{p.marcaje ? hora(p.marcaje.entrada) : "Sin marcaje"}<span className="cl-sub">{p.marcaje ? (p.marcaje.tarde ? "Tardía" : p.marcaje.origen === "Llegada manual" ? "Manual" : "Geocerca, puntual") : ""}</span></td>
                  <td className="cl-num">{q(p.c.salario)}</td>
                  <td className="cl-num">{q(p.bonos)}</td>
                  <td className="cl-num">{p.horasExtra} h, {q(p.extras)}</td>
                  <td className="cl-num">{p.descuento ? `-${q(p.descuento)}` : q(0)}</td>
                  <td className="cl-num font-semibold">{q(p.total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={6} className="font-semibold">Nómina proyectada</td><td className="cl-num font-semibold">{q(r.nomina)}</td></tr></tfoot>
          </table>
        </div>
      </section>

      <div className="grid min-w-0 content-start gap-6 xl:col-span-4">
        <section className="cl-tarjeta">
          <div className="cl-titulo"><h2 className="cl-h2">Proyección a 30 días</h2></div>
          <div className="cl-cuerpo grid gap-4">
            {barras.map((b) => (
              <div key={b.nombre} className="grid gap-1">
                <div className="flex justify-between gap-2 text-xs"><span>{b.nombre}</span><strong className="text-[var(--marino)]">{q(b.valor)}</strong></div>
                <div className="cl-barra"><i className={b.clase} style={{ width: `${Math.max(2, (b.valor / tope) * 100)}%` }} /></div>
              </div>
            ))}
            <p className="border-t border-[var(--borde)] pt-3 text-sm">Gasto operativo {q(r.gasto)}. Margen proyectado <strong className="text-[var(--marino)]">{q(r.ingresos - r.gasto)}</strong>.</p>
            <button type="button" onClick={() => exportarReporte(a)} className="cl-boton"><Download size={16} strokeWidth={1.5} aria-hidden /> Exportar Reporte Excel (CSV)</button>
          </div>
        </section>
      </div>
    </div>
  );
}
