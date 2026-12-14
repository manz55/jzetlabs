import { EXISTENCIA_BAJA, q } from "./datos";
import type { Controles } from "./estado";

export default function Repuestos({ b }: { b: Controles }) {
  return (
    <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {b.repuestos.map((r) => {
        const bajo = r.existencia < EXISTENCIA_BAJA;
        return (
          <article key={r.id} className="tc-tarjeta grid min-w-0 gap-3 p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="tc-h3">{r.nombre}</h3>
              <span className={`tc-sello ${bajo ? "tc-sello-aviso" : "tc-sello-bien"}`}>{bajo ? "Por reponer" : "Suficiente"}</span>
            </div>
            <p className="text-sm">Costo por unidad: <b className="text-[var(--tinta)]">{q(r.costo)}</b></p>
            <div className="flex items-center justify-between gap-3">
              <p><b className="tc-precio">{r.existencia}</b> <span className="text-sm">{r.unidad}</span></p>
              <button type="button" onClick={() => b.reponer(r.id)} className="tc-boton tc-boton-chico tc-boton-linea">+ 10 {r.unidad}</button>
            </div>
          </article>
        );
      })}
    </section>
  );
}
