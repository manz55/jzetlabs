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
      <div className="ae-tabla-caja">
        <table className="ae-tabla">
          <thead>
            <tr><th>Foto</th><th>Nombre</th><th>Categoría</th><th>Precios</th><th>Stock disponible</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {b.productos.map((p) => (
              <tr key={p.id} className={p.oculto ? "opacity-60" : undefined}>
                <td><img src={p.foto} alt={p.nombre} className="h-14 w-11 rounded-lg object-cover" style={{ objectPosition: p.encuadre }} /></td>
                <td className="min-w-48"><b>{p.nombre}</b>{p.oculto && <span className="block text-xs">Oculto en la tienda</span>}</td>
                <td className="min-w-36">{NOMBRE_TIPO[p.tipo]}<span className="block text-xs">{p.familia}</span></td>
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
    </section>
  );
}
