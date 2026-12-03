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
        <h2 className="ms-h3">Piezas registradas</h2>
        <label className="ms-buscador">
          <Search size={16} strokeWidth={1.5} aria-hidden />
          <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Código o nombre" aria-label="Buscar pieza" />
        </label>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Pildoras nombre="Estado" opciones={ESTADOS} actual={estado} alElegir={setEstado} />
        <Pildoras nombre="Origen" opciones={ORIGENES} actual={origen} alElegir={setOrigen} />
      </div>
      <div className="ms-tabla-caja">
        <table className="ms-tabla">
          <thead>
            <tr><th>Código</th><th>Pieza</th><th>Talla</th><th>Origen</th><th>Precio</th><th>Estado</th><th>Unidades</th><th>Controles</th></tr>
          </thead>
          <tbody>
            {filas.map(({ p, estado: actual, disponibles, apartadas }) => (
              <tr key={p.codigo}>
                <td className="whitespace-nowrap font-bold">{p.codigo}</td>
                <td className="min-w-52">{p.nombre}</td>
                <td>{p.talla}</td>
                <td>{p.origen}</td>
                <td className="whitespace-nowrap">{q(p.precio)}</td>
                <td><Sello tono={actual === "Disponible" ? "bien" : actual === "Apartada" ? "aviso" : "neutro"}>{actual}</Sello></td>
                <td className="whitespace-nowrap text-xs">Libres {disponibles}, apartadas {apartadas}, vendidas {p.vendidas}</td>
                <td>
                  <div className="flex gap-2">
                    <button type="button" className="ms-boton ms-boton-chico" disabled={!disponibles} onClick={() => b.venderEnTienda(p.codigo)}>Vender</button>
                    {p.origen === "Propia" && <button type="button" className="ms-boton ms-boton-chico ms-boton-linea" onClick={() => b.reponer(p.codigo)}>Sumar unidad</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filas.length && <Vacio>Ninguna pieza coincide con el filtro.</Vacio>}
    </section>
  );
}
