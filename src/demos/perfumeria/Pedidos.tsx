import { MapPin, MessageCircle } from "lucide-react";
import { Pildoras, Sello } from "./Comunes";
import { esBajo, mililitros, momentoDe, q } from "./datos";
import type { Controles, EstadoPedido, Pedido } from "./estado";

export const FILTROS_PEDIDO = ["Por entregar", "Entregados", "Todos"] as const;
type Filtro = (typeof FILTROS_PEDIDO)[number];

const TONO: Record<EstadoPedido, "aviso" | "ruta" | "bien"> = { "Por preparar": "aviso", "En ruta": "ruta", Entregado: "bien" };

function TarjetaPedido({ p, b }: { p: Pedido; b: Controles }) {
  return (
    <article className="ae-tarjeta grid min-w-0 gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold">{p.codigo}, {momentoDe(p.creado)}</p>
          <h3 className="ae-h3 mt-1">{p.cliente}</h3>
        </div>
        <Sello tono={TONO[p.estado]}>{p.estado}</Sello>
      </div>
      <dl className="grid gap-1.5 text-sm">
        <div className="flex items-start gap-2"><MessageCircle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><dd>{p.whatsapp}</dd></div>
        <div className="flex items-start gap-2"><MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><dd>{p.zona}</dd></div>
      </dl>
      <ul className="grid gap-2 border-y border-[var(--linea)] py-3 text-sm">
        {p.lineas.map((l, i) => (
          <li key={i} className="flex items-start justify-between gap-4">
            <span className="min-w-0"><b className="text-[var(--carbon)]">{l.cant > 1 ? `${l.cant} × ` : ""}{l.nombre}</b><br />{l.detalle}</span>
            <span className="shrink-0 font-bold text-[var(--carbon)]">{q(l.precio * l.cant)}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="ae-precio">{q(p.total)}</p>
          <p className="text-sm">{p.metodo}{p.entregado ? `, entregado ${momentoDe(p.entregado)}` : ""}</p>
        </div>
        {p.estado !== "Entregado" && (
          <div className="flex flex-wrap gap-2">
            {p.estado === "Por preparar" && <button type="button" onClick={() => b.marcarEnRuta(p.codigo)} className="ae-boton ae-boton-chico ae-boton-linea">Marcar en ruta</button>}
            <button type="button" onClick={() => b.marcarEntregado(p.codigo)} className="ae-boton ae-boton-chico">Marcar entregado</button>
          </div>
        )}
      </div>
    </article>
  );
}

export type { Filtro as FiltroPedido };
export default function Pedidos({ b, filtro, alFiltrar }: { b: Controles; filtro: Filtro; alFiltrar: (f: Filtro) => void }) {
  const lista = b.pedidos.filter((p) => (filtro === "Todos" ? true : filtro === "Entregados" ? p.estado === "Entregado" : p.estado !== "Entregado"));
  const bajas = b.productos.filter(esBajo);
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="grid min-w-0 content-start gap-4 xl:col-span-8">
        <Pildoras nombre="Filtrar pedidos" opciones={FILTROS_PEDIDO} actual={filtro} alElegir={alFiltrar} />
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          {lista.map((p) => <TarjetaPedido key={p.codigo} p={p} b={b} />)}
        </div>
        {!lista.length && <p className="ae-vacio">No hay pedidos en esta vista.</p>}
      </section>
      <aside className="ae-tarjeta grid min-w-0 content-start gap-4 p-5 sm:p-6 xl:col-span-4">
          <h2 className="ae-h3">Esencias por reponer</h2>
          {bajas.length ? (
            <ul className="grid gap-3">
              {bajas.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 text-sm"><b className="block text-[var(--carbon)]">{p.nombre}</b>Quedan {mililitros(p.stockMl)}</span>
                  <button type="button" onClick={() => b.reponer(p.id)} className="ae-boton ae-boton-chico ae-boton-linea shrink-0">+ 100 ml</button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm">Todas las esencias tienen más de 50 ml disponibles.</p>
          )}
      </aside>
    </div>
  );
}
