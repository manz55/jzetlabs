import { useEffect, useRef, useState, type FormEvent } from "react";
import { PackageCheck, ScanLine, Trash2 } from "lucide-react";
import { Contador } from "../comun";
import { Campo, Opciones } from "./Campo";
import { BODEGUEROS, DESTINOS, qz, totalLineas, type Linea, type Orden } from "./datos";
import type { Compras } from "./estado";

export function Bodega({ compras }: { compras: Compras }) {
  const [lectura, setLectura] = useState("");
  const [lineas, setLineas] = useState<Linea[]>([]);
  const [destino, setDestino] = useState(DESTINOS[0]);
  const [responsable, setResponsable] = useState(BODEGUEROS[0]);
  const [aviso, setAviso] = useState<{ texto: string; error?: boolean } | null>(null);
  const [desconocido, setDesconocido] = useState("");
  const lector = useRef<HTMLInputElement>(null);
  const porRecibir = compras.ordenes.filter((o) => o.estado === "aprobada");
  const producto = (codigo: string) => compras.productos.find((p) => p.codigo === codigo)!;

  useEffect(() => {
    lector.current?.focus({ preventScroll: true });
  }, []);

  function agregar(codigo: string) {
    const p = compras.productos.find((x) => x.codigo === codigo);
    setDesconocido(p ? "" : codigo);
    if (!p) return setAviso({ texto: `El código ${codigo} todavía no está en el inventario.`, error: true });
    const enLista = lineas.find((l) => l.codigo === codigo)?.cantidad ?? 0;
    if (enLista >= p.existencia) return setAviso({ texto: `Solo hay ${p.existencia} ${p.unidad} de ${p.nombre}.`, error: true });
    setLineas(enLista ? lineas.map((l) => (l.codigo === codigo ? { ...l, cantidad: enLista + 1 } : l)) : [...lineas, { codigo, cantidad: 1, costo: p.costo }]);
    setAviso({ texto: `Agregado: ${p.nombre}` });
  }

  function alEscanear(e: FormEvent) {
    e.preventDefault();
    const codigo = lectura.trim();
    setLectura("");
    if (codigo) agregar(codigo);
  }

  const cambiar = (codigo: string, cantidad: number) =>
    setLineas(cantidad < 1 ? lineas.filter((l) => l.codigo !== codigo) : lineas.map((l) => (l.codigo === codigo ? { ...l, cantidad: Math.min(cantidad, producto(codigo).existencia) } : l)));

  function registrar() {
    compras.registrarSalida(lineas, destino, responsable);
    setAviso({ texto: `Salida registrada para ${destino} por ${qz(totalLineas(lineas))}.` });
    setLineas([]);
    lector.current?.focus();
  }

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 xl:grid-cols-12">
      <section data-foco="sacar" className="cb-tarjeta min-w-0 scroll-mt-40 xl:col-span-7">
        <h2>Sacar material de bodega</h2>
        <p className="cb-suave">Escanee con su lector de código de barras o escriba el código y presione Enter.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Para dónde va">
            <select value={destino} onChange={(e) => setDestino(e.target.value)}>
              <Opciones valores={DESTINOS} />
            </select>
          </Campo>
          <Campo etiqueta="Quién lo retira">
            <select value={responsable} onChange={(e) => setResponsable(e.target.value)}>
              <Opciones valores={BODEGUEROS} />
            </select>
          </Campo>
        </div>

        <form onSubmit={alEscanear} className="cb-lector mt-4">
          <ScanLine size={22} strokeWidth={1.5} aria-hidden />
          <input ref={lector} value={lectura} onChange={(e) => setLectura(e.target.value)} aria-label="Código de barras" placeholder="Código" inputMode="numeric" autoComplete="off" />
          <button type="submit" className="cb-boton">Agregar</button>
        </form>

        {aviso && (
          <p role="status" className={`cb-aviso ${aviso.error ? "cb-aviso-error" : ""}`}>{aviso.texto}</p>
        )}
        {desconocido && <AltaProducto key={desconocido} codigo={desconocido} compras={compras} alGuardar={() => { setDesconocido(""); setAviso({ texto: "Producto creado. Ya puede escanearlo." }); }} />}

        <p className="mt-5 text-sm font-bold">¿No tiene el lector a mano? Toque un producto</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {compras.productos.map((p) => (
            <button key={p.codigo} type="button" onClick={() => agregar(p.codigo)} className="cb-ficha">
              {p.nombre}
            </button>
          ))}
        </div>

        {lineas.length > 0 && (
          <div className="mt-6 border-t border-[var(--cb-linea)] pt-4">
            <ul className="grid gap-3">
              {lineas.map((l) => (
                <li key={l.codigo} className="flex flex-wrap items-center gap-3">
                  <span className="min-w-0 flex-1">
                    <b className="block">{producto(l.codigo).nombre}</b>
                    <span className="cb-suave">{qz(l.cantidad * l.costo)}</span>
                  </span>
                  <Contador valor={l.cantidad} alCambiar={(v) => cambiar(l.codigo, v)} />
                  <button type="button" onClick={() => cambiar(l.codigo, 0)} aria-label={`Quitar ${producto(l.codigo).nombre}`} className="cb-icono">
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={registrar} className="cb-boton mt-5 w-full">
              Registrar salida de {qz(totalLineas(lineas))}
            </button>
          </div>
        )}
      </section>

      <section data-foco="recibir" className="cb-tarjeta min-w-0 scroll-mt-40 self-start xl:col-span-5">
        <h2>Recibir pedidos</h2>
        <p className="cb-suave">Órdenes aprobadas. Al recibirlas suben las existencias y la factura queda por pagar.</p>
        {porRecibir.length === 0 && <p className="mt-5 text-sm font-semibold">No hay pedidos en camino.</p>}
        <ul className="mt-5 grid gap-4">
          {porRecibir.map((o) => (
            <Recepcion key={o.id} orden={o} compras={compras} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function Recepcion({ orden, compras }: { orden: Orden; compras: Compras }) {
  const [serie, setSerie] = useState("");
  const [numero, setNumero] = useState("");
  const repetida = compras.facturaRepetida({ proveedor: orden.proveedor, serie, numero });

  return (
    <li data-foco={orden.id} className="rounded-2xl border border-[var(--cb-linea)] p-4">
      <p className="font-bold">{orden.id}, {orden.proveedor}</p>
      <ul className="cb-suave mt-1">
        {orden.lineas.map((l) => (
          <li key={l.codigo}>{l.cantidad} {compras.productos.find((p) => p.codigo === l.codigo)?.unidad} de {compras.productos.find((p) => p.codigo === l.codigo)?.nombre}</li>
        ))}
      </ul>
      <form
        className="mt-3 grid grid-cols-2 gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!repetida) compras.recibirOrden(orden, serie, numero);
        }}
      >
        <Campo etiqueta="Serie de factura">
          <input required value={serie} onChange={(e) => setSerie(e.target.value.toUpperCase())} />
        </Campo>
        <Campo etiqueta="Número">
          <input required inputMode="numeric" value={numero} onChange={(e) => setNumero(e.target.value)} />
        </Campo>
        {repetida && <p className="cb-aviso cb-aviso-error col-span-2">Esa factura ya está registrada.</p>}
        <button type="submit" disabled={repetida} className="cb-boton col-span-2">
          <PackageCheck size={17} aria-hidden /> Recibido, {qz(totalLineas(orden.lineas))}
        </button>
      </form>
    </li>
  );
}

function AltaProducto({ codigo, compras, alGuardar }: { codigo: string; compras: Compras; alGuardar: () => void }) {
  const [nombre, setNombre] = useState("");
  const [unidad, setUnidad] = useState("unidades");
  const [existencia, setExistencia] = useState("");
  const [costo, setCosto] = useState("");

  return (
    <form
      className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-[var(--cb-linea)] p-4"
      onSubmit={(e) => {
        e.preventDefault();
        compras.agregarProducto({ codigo, nombre: nombre.trim(), unidad: unidad.trim(), existencia: Number(existencia), minimo: 0, costo: Number(costo) });
        alGuardar();
      }}
    >
      <p className="col-span-2 font-bold">Crear producto con el código {codigo}</p>
      <Campo etiqueta="Nombre">
        <input required value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </Campo>
      <Campo etiqueta="Unidad">
        <input required value={unidad} onChange={(e) => setUnidad(e.target.value)} />
      </Campo>
      <Campo etiqueta="Existencia actual">
        <input required type="number" min="0" value={existencia} onChange={(e) => setExistencia(e.target.value)} />
      </Campo>
      <Campo etiqueta="Costo unitario (Q)">
        <input required type="number" min="0" step="0.01" value={costo} onChange={(e) => setCosto(e.target.value)} />
      </Campo>
      <button type="submit" className="cb-boton col-span-2">Guardar producto</button>
    </form>
  );
}
