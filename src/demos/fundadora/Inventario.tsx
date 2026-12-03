import { Minus, Plus, TriangleAlert } from "lucide-react";
import { kitsDisponibles, MATERIALES, MINIMO } from "./agenda";
import { oferta } from "./datos";
import type { Controles } from "./estado";

export default function Inventario({ oficina, ajustarStock }: Controles) {
  const kits = kitsDisponibles(oficina);
  const porDespachar = oficina.ordenes.filter((o) => oferta(o.ofertaId).tipo === "kit" && !o.cerrada).reduce((n, o) => n + o.cantidad, 0);
  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <section className="of-caja min-w-0 xl:col-span-8">
        <h2>Inventario físico</h2>
        <ul>
          {MATERIALES.map((m) => {
            const n = oficina.inventario[m.id];
            const bajo = n < MINIMO;
            return (
              <li key={m.id} className={`of-stock ${bajo ? "of-stock-bajo" : ""}`}>
                <div className="min-w-0">
                  <h3>{m.nombre}</h3>
                  <p className="of-nota">{m.uso}</p>
                  {bajo && <p className="of-alerta" role="alert"><TriangleAlert size={15} aria-hidden /> {n ? `Quedan menos de ${MINIMO}` : "Agotado"}</p>}
                </div>
                <div className="of-ajuste">
                  <button type="button" aria-label={`Quitar una unidad de ${m.nombre}`} disabled={!n} onClick={() => ajustarStock(m.id, -1)}><Minus size={16} /></button>
                  <output>{n}</output>
                  <button type="button" aria-label={`Sumar una unidad de ${m.nombre}`} onClick={() => ajustarStock(m.id, 1)}><Plus size={16} /></button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <dl className="grid content-start gap-4 xl:col-span-4">
        <div className="of-kpi">
          <dt>Kits que se pueden vender</dt>
          <dd className="tabular-nums">{kits}</dd>
          <dd className="of-nota">La tienda muestra este número en vivo</dd>
        </div>
        <div className="of-kpi">
          <dt>Kits apartados sin despachar</dt>
          <dd className="tabular-nums">{porDespachar}</dd>
          <dd className="of-nota">Ya descontados del inventario</dd>
        </div>
      </dl>
    </div>
  );
}
