import { useState, type ReactNode } from "react";
import { Barcode, FilePlus2, Printer, ReceiptText, ShoppingCart } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos, type TemaPanel } from "../panel";
import { Codigo } from "./Codigo";
import { DESTINOS, METODOS, fecha, fechaHora, qz, totalLineas, type EstadoOrden, type Factura } from "./datos";
import type { Compras } from "./estado";
import { Formularios, type Formulario } from "./Formularios";

const TEMA: TemaPanel = { tinta: "#14362d", linea: "#dddbd2" };

type ModuloId = "ordenes" | "facturas" | "gastos" | "inventario" | "destinos" | "etiquetas";

const haceMenosDe30Dias = (iso: string) => Date.now() - new Date(iso).getTime() < 30 * 86_400_000;
const vencida = (f: Factura) => !f.pagada && new Date(f.vence).getTime() < Date.now();
const sumar = <T,>(lista: T[], valor: (x: T) => number) => lista.reduce((s, x) => s + valor(x), 0);

export function Panel({ compras }: { compras: Compras }) {
  const [modulo, setModulo] = useState<ModuloId>("ordenes");
  const [formulario, setFormulario] = useState<Formulario | null>(null);
  const porPagar = compras.facturas.filter((f) => !f.pagada);
  const pendientes = compras.ordenes.filter((o) => o.estado === "pendiente");
  const bajos = compras.productos.filter((p) => p.existencia < p.minimo);
  const facturasMes = compras.facturas.filter((f) => haceMenosDe30Dias(f.fecha));
  const gastosMes = compras.gastos.filter((g) => haceMenosDe30Dias(g.fecha));

  const irA = (id: ModuloId) => {
    setModulo(id);
    mostrarModulos();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h2>Compras, gastos e inventario</h2>
      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Facturas por pagar", valor: qz(sumar(porPagar, (f) => f.total)), nota: `${porPagar.length} en total, vencidas: ${porPagar.filter(vencida).length}` },
          { etiqueta: "Compras y gastos, 30 días", valor: qz(sumar(facturasMes, (f) => f.total) + sumar(gastosMes, (g) => g.monto)), nota: `${facturasMes.length} facturas y ${gastosMes.length} gastos` },
          { etiqueta: "Órdenes por aprobar", valor: pendientes.length, nota: `${qz(sumar(pendientes, (o) => totalLineas(o.lineas)))} en espera` },
          { etiqueta: "Productos bajo el mínimo", valor: bajos.length, nota: bajos[0] ? `Empiece por ${bajos[0].nombre}` : "Todo con existencia" },
        ]}
      />
      <Atajos
        tema={TEMA}
        items={[
          { texto: "Registrar factura", Icono: FilePlus2, alTocar: () => setFormulario("factura") },
          { texto: "Nueva orden de compra", Icono: ShoppingCart, alTocar: () => setFormulario("orden") },
          { texto: "Registrar gasto", Icono: ReceiptText, alTocar: () => setFormulario("gasto") },
          { texto: "Imprimir etiquetas", Icono: Barcode, alTocar: () => irA("etiquetas") },
        ]}
      />
      <Modulos
        tema={TEMA}
        actual={modulo}
        alCambiar={setModulo}
        items={[
          { id: "ordenes", nombre: "Órdenes de compra", cuenta: pendientes.length },
          { id: "facturas", nombre: "Facturas recibidas", cuenta: porPagar.length },
          { id: "gastos", nombre: "Gastos" },
          { id: "inventario", nombre: "Inventario", cuenta: bajos.length },
          { id: "destinos", nombre: "En qué se usó" },
          { id: "etiquetas", nombre: "Etiquetas" },
        ]}
      />
      {modulo === "ordenes" && <Ordenes compras={compras} />}
      {modulo === "facturas" && <Facturas compras={compras} />}
      {modulo === "gastos" && <Gastos compras={compras} />}
      {modulo === "inventario" && <Inventario compras={compras} />}
      {modulo === "destinos" && <Destinos compras={compras} />}
      {modulo === "etiquetas" && <Etiquetas compras={compras} />}
      <Formularios abierto={formulario} compras={compras} alCerrar={() => setFormulario(null)} />
    </div>
  );
}

function Filtros<T extends string>({ opciones, actual, alCambiar }: { opciones: readonly T[]; actual: T; alCambiar: (v: T) => void }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtros">
      {opciones.map((o) => (
        <button key={o} type="button" aria-pressed={actual === o} onClick={() => alCambiar(o)} className="cb-ficha">
          {o}
        </button>
      ))}
    </div>
  );
}

function Tabla({ columnas, children }: { columnas: string[]; children: ReactNode }) {
  return (
    <div className="cb-tarjeta overflow-x-auto !p-0">
      <table className="cb-tabla">
        <thead>
          <tr>
            {columnas.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const ESTADOS: Record<EstadoOrden, string> = { pendiente: "Por aprobar", aprobada: "En camino", recibida: "Recibida", rechazada: "Rechazada" };

function Ordenes({ compras }: { compras: Compras }) {
  return (
    <Tabla columnas={["Orden", "Proveedor", "Pedido", "Para", "Total", "Estado"]}>
      {compras.ordenes.map((o) => (
        <tr key={o.id}>
          <td><b>{o.id}</b><small>{fechaHora(o.fecha)}</small></td>
          <td>{o.proveedor}<small>Solicita {o.solicita}</small></td>
          <td>
            {o.lineas.map((l) => (
              <span key={l.codigo} className="block">{l.cantidad} x {compras.productos.find((p) => p.codigo === l.codigo)?.nombre}</span>
            ))}
          </td>
          <td>{o.destino}</td>
          <td className="cb-num">{qz(totalLineas(o.lineas))}</td>
          <td>
            {o.estado === "pendiente" ? (
              <span className="flex gap-2">
                <button type="button" onClick={() => compras.resolverOrden(o.id, "aprobada")} className="cb-boton cb-boton-chico">Aprobar</button>
                <button type="button" onClick={() => compras.resolverOrden(o.id, "rechazada")} className="cb-boton cb-boton-chico cb-boton-claro">Rechazar</button>
              </span>
            ) : (
              <span className={`cb-estado cb-estado-${o.estado}`}>{ESTADOS[o.estado]}</span>
            )}
          </td>
        </tr>
      ))}
    </Tabla>
  );
}

const FILTROS_FACTURA = ["Por pagar", "Vencidas", "Pagadas", "Todas"] as const;

function Facturas({ compras }: { compras: Compras }) {
  const [filtro, setFiltro] = useState<(typeof FILTROS_FACTURA)[number]>("Por pagar");
  const [metodo, setMetodo] = useState(METODOS[0]);
  const lista = compras.facturas.filter((f) => ({ "Por pagar": !f.pagada, Vencidas: vencida(f), Pagadas: !!f.pagada, Todas: true })[filtro]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Filtros opciones={FILTROS_FACTURA} actual={filtro} alCambiar={setFiltro} />
        <label className="mb-4 flex items-center gap-2 text-sm font-semibold">
          Pagar con
          <select value={metodo} onChange={(e) => setMetodo(e.target.value)} className="cb-select">
            {METODOS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      <Tabla columnas={["Proveedor", "Factura", "Categoría", "Vence", "Total", "Pago"]}>
        {lista.map((f) => (
          <tr key={f.id}>
            <td><b>{f.proveedor}</b><small>NIT {f.nit}</small></td>
            <td>{f.serie}, {f.numero}<small>{f.ordenId ? `De la ${f.ordenId}` : "Sin orden"}</small></td>
            <td>{f.categoria}</td>
            <td>{fecha(f.vence)}{vencida(f) && <small className="!text-[#9f2d20] font-bold">Vencida</small>}</td>
            <td className="cb-num">{qz(f.total)}</td>
            <td>
              {f.pagada ? (
                <span className="cb-estado cb-estado-recibida">{f.pagada.metodo}, {fecha(f.pagada.fecha)}</span>
              ) : (
                <button type="button" onClick={() => compras.pagarFactura(f.id, metodo)} className="cb-boton cb-boton-chico">Marcar pagada</button>
              )}
            </td>
          </tr>
        ))}
      </Tabla>
    </>
  );
}

function Gastos({ compras }: { compras: Compras }) {
  return (
    <Tabla columnas={["Fecha", "Concepto", "Categoría", "Se carga a", "Pago", "Monto"]}>
      {compras.gastos.map((g) => (
        <tr key={g.id}>
          <td>{fechaHora(g.fecha)}</td>
          <td><b>{g.concepto}</b></td>
          <td>{g.categoria}</td>
          <td>{g.destino}</td>
          <td>{g.metodo}</td>
          <td className="cb-num">{qz(g.monto)}</td>
        </tr>
      ))}
    </Tabla>
  );
}

const FILTROS_INVENTARIO = ["Todos", "Bajo el mínimo"] as const;

function Inventario({ compras }: { compras: Compras }) {
  const [filtro, setFiltro] = useState<(typeof FILTROS_INVENTARIO)[number]>("Todos");
  const lista = compras.productos.filter((p) => filtro === "Todos" || p.existencia < p.minimo);

  return (
    <>
      <Filtros opciones={FILTROS_INVENTARIO} actual={filtro} alCambiar={setFiltro} />
      <Tabla columnas={["Código", "Producto", "Existencia", "Mínimo", "Costo", "Valor en bodega"]}>
        {lista.map((p) => (
          <tr key={p.codigo}>
            <td className="cb-num">{p.codigo}</td>
            <td><b>{p.nombre}</b></td>
            <td className="cb-num">
              {p.existencia} {p.unidad}
              {p.existencia < p.minimo && <small className="!text-[#9f2d20] font-bold">Hay que pedir</small>}
            </td>
            <td className="cb-num">{p.minimo}</td>
            <td className="cb-num">{qz(p.costo)}</td>
            <td className="cb-num">{qz(p.existencia * p.costo)}</td>
          </tr>
        ))}
      </Tabla>
    </>
  );
}

const TODOS = "Todos los destinos";

function Destinos({ compras }: { compras: Compras }) {
  const [destino, setDestino] = useState(TODOS);
  const coincide = (d: string) => destino === TODOS || d === destino;
  const salidas = compras.salidas.filter((s) => coincide(s.destino));

  return (
    <>
      <Filtros opciones={[TODOS, ...DESTINOS]} actual={destino} alCambiar={setDestino} />
      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <div className="cb-tarjeta">
          <p className="cb-suave">Material sacado de bodega</p>
          <p className="cb-cifra">{qz(sumar(salidas, (s) => s.cantidad * s.costo))}</p>
        </div>
        <div className="cb-tarjeta">
          <p className="cb-suave">Gastos cargados</p>
          <p className="cb-cifra">{qz(sumar(compras.gastos.filter((g) => coincide(g.destino)), (g) => g.monto))}</p>
        </div>
      </div>
      <Tabla columnas={["Fecha", "Material", "Cantidad", "Se usó en", "Retiró", "Valor"]}>
        {salidas.map((s) => {
          const p = compras.productos.find((x) => x.codigo === s.codigo);
          return (
            <tr key={s.id}>
              <td>{fechaHora(s.fecha)}</td>
              <td><b>{p?.nombre}</b></td>
              <td className="cb-num">{s.cantidad} {p?.unidad}</td>
              <td>{s.destino}</td>
              <td>{s.responsable}</td>
              <td className="cb-num">{qz(s.cantidad * s.costo)}</td>
            </tr>
          );
        })}
      </Tabla>
    </>
  );
}

function Etiquetas({ compras }: { compras: Compras }) {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="cb-suave">Imprima, pegue en el estante o en el producto y escanee al sacarlo.</p>
        <button type="button" onClick={() => print()} className="cb-boton">
          <Printer size={17} aria-hidden /> Imprimir
        </button>
      </div>
      <ul className="cb-etiquetas grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {compras.productos.map((p) => (
          <li key={p.codigo} className="cb-tarjeta !p-3 text-center">
            <p className="text-sm font-bold">{p.nombre}</p>
            <Codigo valor={p.codigo} />
          </li>
        ))}
      </ul>
    </>
  );
}
