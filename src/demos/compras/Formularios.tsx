import { useState, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import { Campo, Opciones } from "./Campo";
import { BODEGUEROS, CATEGORIAS_FACTURA, CATEGORIAS_GASTO, DESTINOS, METODOS, PROVEEDORES, enDias, qz } from "./datos";
import type { Compras } from "./estado";

export type Formulario = "factura" | "orden" | "gasto";

const TITULOS: Record<Formulario, string> = { factura: "Registrar factura recibida", orden: "Nueva orden de compra", gasto: "Registrar gasto" };
const proveedores = PROVEEDORES.map((p) => p.nombre);

export function Formularios({ abierto, compras, alCerrar }: { abierto: Formulario | null; compras: Compras; alCerrar: () => void }) {
  return (
    <Modal abierto={abierto !== null} alCerrar={alCerrar} titulo={abierto ? TITULOS[abierto] : ""}>
      {abierto && (
        <div className="cb-raiz p-6">
          <h2 className="pr-10">{TITULOS[abierto]}</h2>
          {abierto === "factura" && <NuevaFactura compras={compras} alGuardar={alCerrar} />}
          {abierto === "orden" && <NuevaOrden compras={compras} alGuardar={alCerrar} />}
          {abierto === "gasto" && <NuevoGasto compras={compras} alGuardar={alCerrar} />}
        </div>
      )}
    </Modal>
  );
}

type Props = { compras: Compras; alGuardar: () => void };

function NuevaFactura({ compras, alGuardar }: Props) {
  const [proveedor, setProveedor] = useState(proveedores[0]);
  const [serie, setSerie] = useState("");
  const [numero, setNumero] = useState("");
  const [total, setTotal] = useState("");
  const [plazo, setPlazo] = useState("30");
  const [categoria, setCategoria] = useState(CATEGORIAS_FACTURA[0]);
  const [codigo, setCodigo] = useState("");
  const [cantidad, setCantidad] = useState("");
  const repetida = compras.facturaRepetida({ proveedor, serie, numero });
  const ivaIncluido = (Number(total) * 12) / 112;

  function guardar(e: FormEvent) {
    e.preventDefault();
    if (repetida) return;
    const producto = compras.productos.find((p) => p.codigo === codigo);
    compras.agregarFactura(
      { proveedor, nit: PROVEEDORES.find((p) => p.nombre === proveedor)!.nit, serie, numero, total: Number(total), categoria, fecha: enDias(0), vence: enDias(Number(plazo)) },
      producto && Number(cantidad) > 0 ? { codigo, cantidad: Number(cantidad), costo: producto.costo } : undefined,
    );
    alGuardar();
  }

  return (
    <form onSubmit={guardar} className="mt-5 grid gap-4 sm:grid-cols-2">
      <Campo etiqueta="Proveedor">
        <select value={proveedor} onChange={(e) => setProveedor(e.target.value)}>
          <Opciones valores={proveedores} />
        </select>
      </Campo>
      <Campo etiqueta="Categoría">
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <Opciones valores={CATEGORIAS_FACTURA} />
        </select>
      </Campo>
      <Campo etiqueta="Serie">
        <input required value={serie} onChange={(e) => setSerie(e.target.value.toUpperCase())} />
      </Campo>
      <Campo etiqueta="Número">
        <input required inputMode="numeric" value={numero} onChange={(e) => setNumero(e.target.value)} />
      </Campo>
      <Campo etiqueta="Total con IVA (Q)">
        <input required type="number" min="0.01" step="0.01" value={total} onChange={(e) => setTotal(e.target.value)} />
      </Campo>
      <Campo etiqueta="Plazo de pago en días">
        <input required type="number" min="0" value={plazo} onChange={(e) => setPlazo(e.target.value)} />
      </Campo>
      <Campo etiqueta="Entra a bodega (opcional)">
        <select value={codigo} onChange={(e) => setCodigo(e.target.value)}>
          <option value="">No es inventario</option>
          {compras.productos.map((p) => (
            <option key={p.codigo} value={p.codigo}>{p.nombre}</option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta="Cantidad que entra">
        <input type="number" min="1" required={codigo !== ""} disabled={codigo === ""} value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
      </Campo>
      <p className="cb-suave sm:col-span-2">IVA incluido en la factura: <b>{qz(ivaIncluido)}</b></p>
      {repetida && <p className="cb-aviso cb-aviso-error sm:col-span-2">Esa factura de {proveedor} ya está registrada.</p>}
      <button type="submit" disabled={repetida} className="cb-boton sm:col-span-2">Guardar factura</button>
    </form>
  );
}

function NuevaOrden({ compras, alGuardar }: Props) {
  const [proveedor, setProveedor] = useState(proveedores[0]);
  const [codigo, setCodigo] = useState(() => (compras.productos.find((p) => p.existencia < p.minimo) ?? compras.productos[0]).codigo);
  const [cantidad, setCantidad] = useState("");
  const [destino, setDestino] = useState(DESTINOS[0]);
  const [solicita, setSolicita] = useState(BODEGUEROS[0]);
  const producto = compras.productos.find((p) => p.codigo === codigo)!;

  return (
    <form
      className="mt-5 grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        compras.crearOrden({ proveedor, destino, solicita, lineas: [{ codigo, cantidad: Number(cantidad), costo: producto.costo }] });
        alGuardar();
      }}
    >
      <Campo etiqueta="Proveedor">
        <select value={proveedor} onChange={(e) => setProveedor(e.target.value)}>
          <Opciones valores={proveedores} />
        </select>
      </Campo>
      <Campo etiqueta="Producto">
        <select value={codigo} onChange={(e) => setCodigo(e.target.value)}>
          {compras.productos.map((p) => (
            <option key={p.codigo} value={p.codigo}>{p.nombre}</option>
          ))}
        </select>
      </Campo>
      <Campo etiqueta={`Cantidad en ${producto.unidad}`}>
        <input required type="number" min="1" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
      </Campo>
      <Campo etiqueta="Solicita">
        <select value={solicita} onChange={(e) => setSolicita(e.target.value)}>
          <Opciones valores={BODEGUEROS} />
        </select>
      </Campo>
      <div className="sm:col-span-2">
        <Campo etiqueta="Para dónde es">
          <select value={destino} onChange={(e) => setDestino(e.target.value)}>
            <Opciones valores={DESTINOS} />
          </select>
        </Campo>
      </div>
      <p className="cb-suave sm:col-span-2">Total estimado: <b>{qz(Number(cantidad) * producto.costo)}</b></p>
      <button type="submit" className="cb-boton sm:col-span-2">Enviar a aprobación</button>
    </form>
  );
}

function NuevoGasto({ compras, alGuardar }: Props) {
  const [concepto, setConcepto] = useState("");
  const [monto, setMonto] = useState("");
  const [categoria, setCategoria] = useState(CATEGORIAS_GASTO[0]);
  const [destino, setDestino] = useState(DESTINOS[0]);
  const [metodo, setMetodo] = useState(METODOS[3]);

  return (
    <form
      className="mt-5 grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        compras.agregarGasto({ concepto: concepto.trim(), monto: Number(monto), categoria, destino, metodo });
        alGuardar();
      }}
    >
      <Campo etiqueta="En qué se gastó">
        <input required value={concepto} onChange={(e) => setConcepto(e.target.value)} />
      </Campo>
      <Campo etiqueta="Monto (Q)">
        <input required type="number" min="0.01" step="0.01" value={monto} onChange={(e) => setMonto(e.target.value)} />
      </Campo>
      <Campo etiqueta="Categoría">
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <Opciones valores={CATEGORIAS_GASTO} />
        </select>
      </Campo>
      <Campo etiqueta="Forma de pago">
        <select value={metodo} onChange={(e) => setMetodo(e.target.value)}>
          <Opciones valores={METODOS} />
        </select>
      </Campo>
      <div className="sm:col-span-2">
        <Campo etiqueta="Se carga a">
          <select value={destino} onChange={(e) => setDestino(e.target.value)}>
            <Opciones valores={DESTINOS} />
          </select>
        </Campo>
      </div>
      <button type="submit" className="cb-boton sm:col-span-2">Guardar gasto</button>
    </form>
  );
}
