import { Download } from "lucide-react";
import { Barra } from "./Comunes";
import { MES_ANTERIOR, q } from "./datos";
import { gastoCombustible, gastoMantenimiento, MOTIVO_DESCUENTO, type Controles } from "./estado";
import { descargarReporte } from "./Reporte";

function Gasto({ b }: { b: Controles }) {
  const filas = b.vehiculos.map((v) => ({ v, comb: gastoCombustible(v), mant: gastoMantenimiento(v) }));
  const mayor = Math.max(...filas.map((f) => f.comb + f.mant));
  const total = filas.reduce((s, f) => s + f.comb + f.mant, 0);
  return (
    <section className="co-tarjeta grid gap-4 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="co-h2">Gasto de flota, próximos 30 días</h2>
        <p className="text-xl font-bold text-[var(--tinta)]">{q(total)}</p>
      </div>
      <ul className="grid gap-3">
        {filas.map(({ v, comb, mant }) => (
          <li key={v.id} className="grid gap-1">
            <div className="flex justify-between gap-3 text-xs font-semibold"><span>{v.nombre}</span><span className="text-[var(--tinta)]">{q(comb + mant)}</span></div>
            <div className="flex h-3 overflow-hidden rounded-full bg-[#e8edf2]" role="img" aria-label={`${v.nombre}: combustible ${q(comb)}, mantenimiento ${q(mant)}`}>
              <i style={{ width: `${(comb / mayor) * 100}%`, background: "var(--tinta)" }} />
              <i style={{ width: `${(mant / mayor) * 100}%`, background: "var(--ambar)" }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="flex gap-4 text-xs font-semibold"><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[var(--tinta)]" />Combustible</span><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[var(--ambar)]" />Servicio por kilometraje</span></p>
    </section>
  );
}

function Cumplimiento({ b }: { b: Controles }) {
  const filas = [
    { nombre: "Puntualidad", ahora: b.resumen.puntualidad, antes: MES_ANTERIOR.puntualidad },
    { nombre: "Marcajes dentro de geocerca", ahora: b.resumen.geocerca, antes: MES_ANTERIOR.geocerca },
    { nombre: "Colaboradores con evidencia", ahora: b.resumen.conEvidencia, antes: MES_ANTERIOR.evidencias },
  ];
  return (
    <section className="co-tarjeta grid gap-4 p-5">
      <h2 className="co-h2">Eficiencia y cumplimiento, este mes contra el anterior</h2>
      <ul className="grid gap-4">
        {filas.map((f) => (
          <li key={f.nombre} className="grid gap-1.5">
            <div className="flex justify-between gap-3 text-xs font-semibold"><span>{f.nombre}</span><span className="text-[var(--tinta)]">{f.ahora}% contra {f.antes}%</span></div>
            <Barra valor={f.ahora} tono="azul" />
            <Barra valor={f.antes} tono="gris" />
          </li>
        ))}
      </ul>
      <p className="flex gap-4 text-xs font-semibold"><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[var(--tinta)]" />Este mes</span><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-full bg-[#cbd5e1]" />Mes anterior</span></p>
    </section>
  );
}

export default function Bonos({ b }: { b: Controles }) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="co-tarjeta min-w-0 xl:col-span-7">
        <div className="co-tarjeta-titulo">
          <h2 className="co-h2">Bonos y descuentos por colaborador</h2>
          <p className="text-sm">Neto del equipo: <b className="text-[var(--tinta)]">{q(b.resumen.bonos - b.resumen.descuentos)}</b></p>
        </div>
        <div className="overflow-x-auto">
          <table className="co-tabla">
            <thead>
              <tr><th>Colaborador</th><th className="co-num">Puntualidad</th><th className="co-num">Ruta</th><th className="co-num">Evidencias</th><th className="co-num">Descuento</th><th className="co-num">Neto</th></tr>
            </thead>
            <tbody>
              {b.personas.map((p) => (
                <tr key={p.c.id}>
                  <td><b>{p.c.nombre}</b><br /><span className="text-xs text-[var(--texto)]">{MOTIVO_DESCUENTO(p.c, p.propias) || `${p.propias} ${p.propias === 1 ? "evidencia" : "evidencias"}`}</span></td>
                  <td className="co-num">{p.puntualidad ? `+${q(p.puntualidad)}` : q(0)}</td>
                  <td className="co-num">{p.ruta ? `+${q(p.ruta)}` : q(0)}</td>
                  <td className="co-num">{p.porEvidencia ? `+${q(p.porEvidencia)}` : q(0)}</td>
                  <td className="co-num" style={{ color: p.descuento ? "var(--rojo)" : undefined }}>{p.descuento ? q(-p.descuento) : q(0)}</td>
                  <td className="co-num font-bold">{q(p.neto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-[var(--borde)] p-4 text-xs">Puntualidad: +Q350 con 100% de marcajes en geocerca. Ruta: +Q200 con 2 evidencias en el día. Evidencia: +Q50 cada una. Descuento: -Q75 por llegada tardía o evidencia pendiente.</p>
      </section>
      <div className="grid min-w-0 content-start gap-6 xl:col-span-5">
        <Gasto b={b} />
        <Cumplimiento b={b} />
        <button type="button" onClick={() => descargarReporte(b)} className="co-boton co-boton-grande">
          <Download size={18} strokeWidth={1.5} aria-hidden /> Exportar reporte ejecutivo (CSV)
        </button>
      </div>
    </div>
  );
}
