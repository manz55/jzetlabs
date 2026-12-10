import { Plus } from "lucide-react";
import { NOMBRE_TIPO, PRESENTACIONES, esBajo, mililitros, q } from "./datos";
import type { Controles } from "./estado";

export default function Stock({ b, alSubir }: { b: Controles; alSubir: () => void }) {
  return (
    <section className="ae-tarjeta grid min-w-0 gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="ae-h3">Productos del catálogo</h2>
        <button type="button" onClick={alSubir} className="ae-boton ae-boton-ambar">
          <Plus size={16} aria-hidden /> Subir nueva esencia
        </button>
      </div>
      <div className="ae-tabla-caja hidden lg:block">
        <table className="ae-tabla">
          <thead>
            <tr><th>Foto</th><th>Nombre</th><th>Categoría</th><th>Precios</th><th>Stock disponible</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {b.productos.map((p) => (
              <tr key={p.id} className={p.oculto ? "opacity-60" : undefined}>
                <td><img src={p.foto} alt={p.nombre} className="h-14 w-11 rounded-lg object-cover" /></td>
                <td className="min-w-40"><b>{p.nombre}</b>{p.oculto && <span className="block text-xs">Oculto en la tienda</span>}</td>
                <td>{NOMBRE_TIPO[p.tipo]}<span className="block text-xs">{p.familia}</span></td>
                <td className="whitespace-nowrap text-xs">{p.precios.map((precio, i) => <span key={i} className="block">{PRESENTACIONES[p.tipo][i]} ml: {q(precio)}</span>)}</td>
                <td><span className="ae-stock" data-bajo={esBajo(p) ? "" : undefined}>{mililitros(p.stockMl)}</span></td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="ae-boton ae-boton-chico ae-boton-linea" onClick={() => b.reponer(p.id)}>+ 100 ml</button>
                    <button type="button" className="ae-boton ae-boton-chico ae-boton-linea" onClick={() => b.alternarPublicado(p.id)}>{p.oculto ? "Publicar" : "Dar de baja"}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {b.productos.map((p) => (
          <li key={p.id} className={`ae-ficha ${p.oculto ? "opacity-70" : ""}`}>
            <div className="flex gap-3">
              <img src={p.foto} alt={p.nombre} className="h-20 w-16 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0">
                <h3 className="ae-h3 leading-tight">{p.nombre}</h3>
                <p className="mt-1 text-sm">{NOMBRE_TIPO[p.tipo]}, {p.familia}</p>
                {p.oculto && <p className="text-xs font-bold">Oculto en la tienda</p>}
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-2 text-center text-xs">
              {p.precios.map((precio, i) => (
                <div key={i} className="rounded-lg bg-[var(--crema)] px-1 py-2"><dt>{PRESENTACIONES[p.tipo][i]} ml</dt><dd className="text-sm font-bold text-[var(--carbon)]">{q(precio)}</dd></div>
              ))}
            </dl>
            <p className="flex items-center justify-between text-sm">Stock disponible <span className="ae-stock" data-bajo={esBajo(p) ? "" : undefined}>{mililitros(p.stockMl)}</span></p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="ae-boton ae-boton-chico ae-boton-linea" onClick={() => b.reponer(p.id)}>+ 100 ml</button>
              <button type="button" className="ae-boton ae-boton-chico ae-boton-linea" onClick={() => b.alternarPublicado(p.id)}>{p.oculto ? "Publicar" : "Dar de baja"}</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
