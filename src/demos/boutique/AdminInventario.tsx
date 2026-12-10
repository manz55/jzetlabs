import { useState } from "react";
import { Search } from "lucide-react";
import { Pildoras, Sello, Vacio } from "./Comunes";
import { q } from "./datos";
import { existencias, type Controles } from "./estado";

const ESTADOS = ["Todas", "Disponible", "Apartada", "Vendida"] as const;
const ORIGENES = ["Todo origen", "Propia", "Consignación"] as const;

export default function AdminInventario({ b }: { b: Controles }) {
  const [estado, setEstado] = useState<(typeof ESTADOS)[number]>("Todas");
  const [origen, setOrigen] = useState<(typeof ORIGENES)[number]>("Todo origen");
  const [busqueda, setBusqueda] = useState("");
  const texto = busqueda.trim().toLowerCase();
  const filas = b.piezas
    .map((p) => ({ p, ...existencias(b, p) }))
    .filter((f) => (estado === "Todas" || f.estado === estado) && (origen === "Todo origen" || f.p.origen === origen) && `${f.p.codigo} ${f.p.nombre}`.toLowerCase().includes(texto));
  return (
    <section className="ms-tarjeta grid min-w-0 gap-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="ms-h3">Prendas del catálogo</h2>
        <label className="ms-buscador">
          <Search size={16} strokeWidth={1.5} aria-hidden />
          <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Código o nombre" aria-label="Buscar prenda" />
        </label>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Pildoras nombre="Estado" opciones={ESTADOS} actual={estado} alElegir={setEstado} />
        <Pildoras nombre="Origen" opciones={ORIGENES} actual={origen} alElegir={setOrigen} />
      </div>
      <div className="ms-tabla-caja">
        <table className="ms-tabla">
          <thead>
            <tr><th>Foto</th><th>Código</th><th>Prenda</th><th>Talla</th><th>Origen</th><th>Precio</th><th>Estado</th><th>Unidades</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {filas.map(({ p, estado: actual, disponibles, apartadas }) => (
              <tr key={p.codigo} className={p.oculta ? "opacity-60" : undefined}>
                <td><img src={p.foto} alt={p.nombre} className="h-14 w-11 rounded-lg object-cover" style={{ objectPosition: p.encuadre }} /></td>
                <td className="whitespace-nowrap font-bold">{p.codigo}</td>
                <td className="min-w-52">{p.nombre}</td>
                <td>{p.talla}</td>
                <td>{p.origen}</td>
                <td className="whitespace-nowrap">{q(p.precio)}</td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    <Sello tono={actual === "Disponible" ? "bien" : actual === "Apartada" ? "aviso" : "neutro"}>{actual}</Sello>
                    {p.oculta && <Sello tono="alerta">Oculta</Sello>}
                  </div>
                </td>
                <td className="whitespace-nowrap text-xs tabular-nums">
                  <b className="block text-sm">Disponibles: {disponibles}</b>
                  Apartadas: {apartadas}<br />Vendidas: {p.vendidas}
                </td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="ms-boton ms-boton-chico" disabled={!disponibles} onClick={() => b.venderEnTienda(p.codigo)}>Vender</button>
                    <button type="button" className="ms-boton ms-boton-chico ms-boton-linea" onClick={() => b.reponer(p.codigo)}>+ Stock</button>
                    <button type="button" className="ms-boton ms-boton-chico ms-boton-linea" onClick={() => b.alternarPublicada(p.codigo)}>{p.oculta ? "Publicar" : "Ocultar"}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filas.length && <Vacio>Ninguna prenda coincide con el filtro.</Vacio>}
    </section>
  );
}
