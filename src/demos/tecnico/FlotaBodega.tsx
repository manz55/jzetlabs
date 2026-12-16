import { useState } from "react";
import { ArrowRightLeft, PackagePlus } from "lucide-react";
import { BODEGA, momentoDe, stockTotal, q } from "./modelos";
import { CATALOGO, PROYECTOS_PROXIMOS } from "./datos";
import { buscarProyecto, lugaresMaterial, type Almacen } from "./store";
import { FOTO_MATERIAL } from "./fotos";
import { Barra, Campo, Foto, Sello } from "./Comunes";
import { EnlaceEmpleado, EnlaceMaterial, EnlaceProyecto } from "./Enlaces";
import { useSeleccion } from "./navegacion";

export function Materiales({ a }: { a: Almacen }) {
  const [id, setId] = useSeleccion("flota", "materiales", "domo");
  const m = a.inventario.find((x) => x.id === id) ?? a.inventario[0];
  const lugares = lugaresMaterial(a.vehiculos);
  const [desde, setDesde] = useState(BODEGA);
  const [hacia, setHacia] = useState(lugares[1]);
  const [cantidad, setCantidad] = useState("1");
  const [compra, setCompra] = useState("");
  const [aviso, setAviso] = useState("");
  const total = stockTotal(m);

  const elegir = (nuevo: string) => { setId(nuevo); setDesde(BODEGA); setAviso(""); };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="grid min-w-0 grid-cols-1 content-start gap-4 sm:grid-cols-2 xl:col-span-7 2xl:grid-cols-3">
        {a.pedidos.some((x) => !x.atendido) && (
          <section className="cl-tarjeta sm:col-span-2 2xl:col-span-3" aria-label="Pedidos urgentes de campo">
            <div className="cl-titulo"><h2 className="cl-h2">Pedidos urgentes de campo</h2><Sello tono="ambar">{a.pedidos.filter((x) => !x.atendido).length}</Sello></div>
            <ul className="cl-cuerpo grid gap-2">
              {a.pedidos.filter((x) => !x.atendido).map((x) => {
                const mat = a.inventario.find((m) => m.id === x.materialId)!;
                return (
                  <li key={x.id} className="cl-fila">
                    <span><strong className="text-[var(--tinta)]">{x.cantidad} {mat.unidad} de <EnlaceMaterial id={mat.id}>{mat.nombre}</EnlaceMaterial></strong><span className="cl-sub block text-xs"><EnlaceEmpleado id={x.empleadoId}>{a.nombreDe(x.empleadoId)}</EnlaceEmpleado>, <EnlaceProyecto id={x.proyectoId}>{buscarProyecto(x.proyectoId).codigo}</EnlaceProyecto>, <span className="cl-cifra">{momentoDe(x.ts)}</span></span></span>
                    <button type="button" onClick={() => setAviso(`${a.atenderPedido(x.id)} ${mat.unidad} enviadas desde bodega a ${buscarProyecto(x.proyectoId).codigo}.`)} className="cl-boton cl-boton-chico">Atender desde bodega</button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {a.inventario.map((x) => {
          const t = stockTotal(x);
          return (
            <button key={x.id} type="button" onClick={() => elegir(x.id)} aria-pressed={x.id === m.id} className="cl-tarjeta cl-card-boton cl-vehiculo">
              <Foto src={FOTO_MATERIAL[x.id]} titulo={x.nombre} detalle={x.nombre} clase="cl-foto-chica" />
              <strong className="text-[var(--tinta)]">{x.nombre}</strong>
              <span className="cl-cifra text-xl font-bold text-[var(--tinta)]">{t}<span className="ml-1 text-xs font-normal">{x.unidad}</span></span>
              <Barra valor={Math.min(100, (t / (x.minimo * 5)) * 100)} tono={t <= x.minimo ? "ambar" : "verde"} />
              <span className="text-xs">{t <= x.minimo ? "Stock bajo" : `Mínimo ${x.minimo}`}</span>
            </button>
          );
        })}
      </div>

      <section className="cl-tarjeta min-w-0 self-start xl:sticky xl:top-36 xl:col-span-5" aria-label={`Gestión de ${m.nombre}`}>
        <Foto src={FOTO_MATERIAL[m.id]} titulo={m.nombre} detalle={m.nombre} clase="cl-foto-grande" />
        <div className="cl-titulo"><div><h2 className="cl-h2">{m.nombre}</h2><p className="text-xs">Total <span className="cl-cifra">{total}</span> {m.unidad}</p></div></div>
        <div className="cl-cuerpo grid gap-4">
          {aviso && <p className="cl-aviso" role="status">{aviso}</p>}
          <div>
            <h3 className="mb-2 text-sm">Dónde está almacenado o asignado</h3>
            <ul className="grid gap-2">{m.ubicaciones.map((u) => <li key={u.lugar} className="cl-fila"><span className="min-w-0">{u.lugar}</span><input aria-label={`Cantidad en ${u.lugar}`} type="number" min={0} inputMode="numeric" className="cl-cifra cl-chico" value={u.cantidad} onChange={(e) => a.ajustarStock(m.id, u.lugar, Math.floor(Number(e.target.value)))} /></li>)}</ul>
          </div>
          <div className="border-t border-[var(--borde)] pt-4">
            <h3 className="mb-2 text-sm">Retiros recientes</h3>
            <ul className="grid gap-1 text-sm">
              {a.usos.filter((u) => u.materialId === m.id).sort((x, y) => y.ts - x.ts).slice(0, 4).map((u) => <li key={u.id}><EnlaceEmpleado id={u.empleadoId}>{a.nombreDe(u.empleadoId)}</EnlaceEmpleado>, <span className="cl-cifra">{u.cantidad}</span> {m.unidad} en <EnlaceProyecto id={u.proyectoId}>{buscarProyecto(u.proyectoId).codigo}</EnlaceProyecto>, <span className="cl-cifra">{momentoDe(u.ts)}</span></li>)}
              {!a.usos.some((u) => u.materialId === m.id) && <li>Sin retiros registrados.</li>}
            </ul>
          </div>
          <form
            className="grid gap-3 border-t border-[var(--borde)] pt-4"
            onSubmit={(ev) => { ev.preventDefault(); const n = a.moverMaterial(m.id, desde, hacia, Math.floor(Number(cantidad))); setAviso(n ? `${n} ${m.unidad} movidas de ${desde} a ${hacia}.` : "No hay cantidad suficiente en el origen."); }}
          >
            <h3 className="text-sm">Mover stock entre bodega, proyectos y unidades</h3>
            <Campo rotulo="Desde"><select value={desde} onChange={(e) => setDesde(e.target.value)}>{m.ubicaciones.filter((u) => u.cantidad > 0).map((u) => <option key={u.lugar}>{u.lugar}</option>)}</select></Campo>
            <Campo rotulo="Hacia"><select value={hacia} onChange={(e) => setHacia(e.target.value)}>{lugares.map((l) => <option key={l}>{l}</option>)}</select></Campo>
            <Campo rotulo="Cantidad"><input type="number" min={1} inputMode="numeric" className="cl-cifra" value={cantidad} onChange={(e) => setCantidad(e.target.value)} /></Campo>
            <div><button type="submit" className="cl-boton"><ArrowRightLeft size={16} strokeWidth={1.5} aria-hidden /> Mover stock</button></div>
          </form>
          <form className="grid gap-3 border-t border-[var(--borde)] pt-4" onSubmit={(ev) => { ev.preventDefault(); const n = Math.floor(Number(compra)); if (n < 1) return; a.ingresarCompra(m.id, n); setCompra(""); setAviso(`Ingresaron ${n} ${m.unidad} a ${BODEGA}.`); }}>
            <h3 className="text-sm">Ingresar compra a bodega (+)</h3>
            <div className="flex items-end gap-3"><div className="min-w-0 flex-1"><Campo rotulo="Cantidad comprada"><input type="number" min={1} inputMode="numeric" className="cl-cifra" value={compra} onChange={(e) => setCompra(e.target.value)} /></Campo></div><button type="submit" className="cl-boton"><PackagePlus size={16} strokeWidth={1.5} aria-hidden /> Ingresar</button></div>
          </form>
        </div>
      </section>
    </div>
  );
}

export function ProveedoresProyecciones({ a }: { a: Almacen }) {
  const treinta = a.ahora - 30 * 86_400_000;
  const noventa = a.ahora - 90 * 86_400_000;
  const filas = a.vehiculos.map((v) => {
    const cargas = v.cargas.filter((c) => c.ts >= treinta);
    const gasolina = cargas.reduce((s, c) => s + c.monto, 0);
    const taller = v.historial.filter((s) => s.ts >= noventa).reduce((s, x) => s + x.costo, 0);
    return { v, gasolina, taller: Math.round(taller / 3) };
  });
  const gasolinaMes = filas.reduce((s, f) => s + f.gasolina, 0);
  const tallerMes = filas.reduce((s, f) => s + f.taller, 0);

  return (
    <div className="grid gap-6">
      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Directorio de proveedores</h2></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Proveedor</th><th>Contacto</th><th className="cl-num">Crédito</th><th className="cl-num">Entrega</th><th className="cl-num">Órdenes activas</th></tr></thead>
            <tbody>
              {a.proveedores.map((p) => (
                <tr key={p.id}>
                  <td className="font-semibold">{p.nombre}<span className="cl-sub">{p.rubro}</span></td>
                  <td><input aria-label={`Contacto de ${p.nombre}`} value={p.contacto} onChange={(e) => a.editarProveedor(p.id, { contacto: e.target.value })} /><input aria-label={`Teléfono de ${p.nombre}`} className="cl-cifra mt-1" value={p.telefono} onChange={(e) => a.editarProveedor(p.id, { telefono: e.target.value })} /></td>
                  <td className="cl-num"><input aria-label={`Días de crédito de ${p.nombre}`} type="number" min={0} inputMode="numeric" className="cl-cifra cl-chico" value={p.credito} onChange={(e) => a.editarProveedor(p.id, { credito: Math.max(0, Number(e.target.value)) })} /><span className="cl-sub">{p.credito ? "días de crédito" : "Contado"}</span></td>
                  <td className="cl-num"><input aria-label={`Días de entrega de ${p.nombre}`} type="number" min={1} inputMode="numeric" className="cl-cifra cl-chico" value={p.entrega} onChange={(e) => a.editarProveedor(p.id, { entrega: Math.max(1, Number(e.target.value)) })} /><span className="cl-sub">{p.entrega === 1 ? "día" : "días"}</span></td>
                  <td className="cl-num">{p.ordenes ? <Sello tono="cobalto">{p.ordenes}</Sello> : <span className="cl-cifra">0</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Catálogo de precios de costo</h2><span className="text-xs">Alimenta el Cotizador al instante</span></div>
        <ul className="cl-cuerpo grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {CATALOGO.map((c) => (
            <li key={c.id}><Campo rotulo={c.nombre}><input type="number" min={0} inputMode="decimal" className="cl-cifra" value={a.catalogo[c.id] ?? c.costo} onChange={(e) => a.editarCatalogo(c.id, Number(e.target.value))} /></Campo></li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="cl-tarjeta">
          <div className="cl-titulo"><h2 className="cl-h2">Proyección de consumo de materiales</h2></div>
          <div className="cl-cuerpo grid gap-5">
            {PROYECTOS_PROXIMOS.map((p) => (
              <div key={p.id}>
                <h3 className="mb-2 text-sm">{p.nombre}<span className="cl-sub">Inicio en {p.inicio} días</span></h3>
                <table className="cl-tabla">
                  <thead><tr><th>Material</th><th className="cl-num">Requerido</th><th className="cl-num">En stock</th><th className="cl-num">Faltante</th></tr></thead>
                  <tbody>
                    {Object.entries(p.consumo).map(([mid, req]) => {
                      const m = a.inventario.find((x) => x.id === mid)!;
                      const t = stockTotal(m);
                      return <tr key={mid}><td>{m.nombre}</td><td className="cl-num cl-cifra">{req}</td><td className="cl-num cl-cifra">{t}</td><td className="cl-num cl-cifra">{t >= req ? "0" : <strong className="text-[var(--ambar)]">{req - t}</strong>}</td></tr>;
                    })}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </section>

        <section className="cl-tarjeta self-start">
          <div className="cl-titulo"><h2 className="cl-h2">Proyección mensual de flota</h2><span className="cl-cifra text-xs">{q(gasolinaMes + tallerMes)}</span></div>
          <div className="overflow-x-auto">
            <table className="cl-tabla">
              <thead><tr><th>Vehículo</th><th className="cl-num">Gasolina, 30 días</th><th className="cl-num">Mantenimiento mensual</th></tr></thead>
              <tbody>
                {filas.map((f) => <tr key={f.v.id}><td>{f.v.nombre}<span className="cl-sub cl-cifra">{f.v.placa}</span></td><td className="cl-num cl-cifra">{q(f.gasolina)}</td><td className="cl-num cl-cifra">{q(f.taller)}</td></tr>)}
              </tbody>
              <tfoot><tr><td className="font-semibold">Total proyectado</td><td className="cl-num cl-cifra font-semibold">{q(gasolinaMes)}</td><td className="cl-num cl-cifra font-semibold">{q(tallerMes)}</td></tr></tfoot>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
