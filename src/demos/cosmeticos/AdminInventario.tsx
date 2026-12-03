import { useState } from "react";
import { Minus, Plus, Search } from "lucide-react";
import { PRODUCTOS, STOCK_BAJO, producto } from "./datos";
import { Pildoras } from "./Comunes";
import type { Controles } from "./estado";

const FILTROS = ["todos", "bajo", ...PRODUCTOS.map((p) => p.id)];
const sinTildes = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

export default function AdminInventario({ ambar }: { ambar: Controles }) {
  const [filtro, setFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const filas = PRODUCTOS.flatMap((p) => p.tonos.map((t) => ({ p, t, hay: ambar.existencias(p.id, t.id) }))).filter(
    (f) =>
      (filtro === "todos" || (filtro === "bajo" ? f.hay <= STOCK_BAJO : f.p.id === filtro)) &&
      sinTildes(`${f.p.nombre} ${f.t.nombre}`).includes(sinTildes(busqueda.trim())),
  );

  return (
    <section className="am-tarjeta p-5 sm:p-6" aria-label="Inventario por tono">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="am-h3">Inventario por tono</h2>
        <label className="am-buscador">
          <Search size={17} strokeWidth={1.5} aria-hidden />
          <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar tono o producto" aria-label="Buscar tono o producto" />
        </label>
      </div>
      <div className="mt-4">
        <Pildoras
          nombre="Filtrar inventario"
          opciones={FILTROS}
          actual={filtro}
          alElegir={setFiltro}
          rotulo={(f) => (f === "todos" ? "Todos" : f === "bajo" ? `Stock bajo (${ambar.resumen.stockBajo})` : producto(f).nombre)}
        />
      </div>
      <p className="mt-3 text-[0.82rem]">
        {filas.length} tonos. Stock mínimo: {STOCK_BAJO + 1} unidades.
      </p>
      <div className="am-tabla-caja mt-3">
        <table className="am-tabla">
          <thead>
            <tr>
              <th>Tono</th>
              <th className="hidden md:table-cell">Producto</th>
              <th className="hidden sm:table-cell">Alerta</th>
              <th className="!text-right">Existencia</th>
            </tr>
          </thead>
          <tbody>
            {filas.map(({ p, t, hay }) => (
              <tr key={p.id + t.id} className={hay <= STOCK_BAJO ? "am-fila-baja" : undefined}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="size-8 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: t.hex }} />
                    <span className="min-w-0">
                      <b className="block text-[#1C1917]">{t.nombre}</b>
                      <span className="block text-[0.78rem] md:hidden">{p.nombre}</span>
                      {hay <= STOCK_BAJO && <span className="am-stock am-stock-bajo block sm:hidden">{hay ? "Bajo el mínimo" : "Agotado"}</span>}
                    </span>
                  </div>
                </td>
                <td className="hidden md:table-cell">{p.nombre}</td>
                <td className="hidden sm:table-cell">
                  <span className={`am-estado ${hay === 0 ? "am-estado-nuevo" : hay <= STOCK_BAJO ? "am-estado-aviso" : "am-estado-listo"}`}>{hay === 0 ? "Agotado" : hay <= STOCK_BAJO ? "Bajo el mínimo" : "Suficiente"}</span>
                </td>
                <td>
                  <div className="flex items-center justify-end gap-1.5">
                    <button type="button" className="am-redondo" aria-label={`Restar ${p.nombre} ${t.nombre}`} disabled={!hay} onClick={() => ambar.ajustarStock(p.id, t.id, -1)}>
                      <Minus size={15} />
                    </button>
                    <span className="w-7 text-center font-extrabold text-[#1C1917]">{hay}</span>
                    <button type="button" className="am-redondo" aria-label={`Sumar ${p.nombre} ${t.nombre}`} onClick={() => ambar.ajustarStock(p.id, t.id, 1)}>
                      <Plus size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filas.length && (
              <tr>
                <td colSpan={4} className="!py-8 text-center">
                  Ningún tono coincide con la búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
