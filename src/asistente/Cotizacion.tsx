import { MessageCircle, Plus, Printer, Trash2 } from "lucide-react";
import { EXTRAS, PLANES } from "@/components/precios/catalogo";
import { useGuardado } from "./guardado";

type Linea = { id: string; detalle: string; cantidad: string; precio: string };

const nuevaLinea = (): Linea => ({ id: crypto.randomUUID(), detalle: "", cantidad: "1", precio: "" });
const quetzales = (n: number) => `Q${n.toLocaleString("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const importe = (l: Linea) => Math.max(0, Number(l.cantidad) || 0) * Math.max(0, Number(l.precio) || 0);

export default function Cotizacion() {
  const [datos, setDatos] = useGuardado("asistente.cotizacion.v1", {
    negocio: "",
    cliente: "",
    vigencia: "15",
    notas: "",
    lineas: [nuevaLinea()],
  });
  const total = datos.lineas.reduce((suma, l) => suma + importe(l), 0);
  const cambiar = (campo: "negocio" | "cliente" | "vigencia" | "notas", valor: string) => setDatos({ ...datos, [campo]: valor });
  const cambiarLinea = (id: string, campo: keyof Linea, valor: string) =>
    setDatos({ ...datos, lineas: datos.lineas.map((l) => (l.id === id ? { ...l, [campo]: valor } : l)) });

  const catalogo = [...PLANES, ...EXTRAS];
  const agregar = (detalle: string, precio: number) =>
    setDatos({
      ...datos,
      lineas: [...datos.lineas.filter((l) => l.detalle || l.precio), { ...nuevaLinea(), detalle, precio: String(precio) }],
    });

  const mensaje = [
    `Cotización para ${datos.cliente || "usted"}${datos.negocio ? `, de ${datos.negocio}` : ""}`,
    ...datos.lineas.filter((l) => l.detalle).map((l) => `• ${l.detalle}: ${l.cantidad} x ${quetzales(Number(l.precio) || 0)} = ${quetzales(importe(l))}`),
    `Total: ${quetzales(total)}`,
    datos.vigencia && `Válida por ${datos.vigencia} días.`,
    datos.notas,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <section className="cotizacion">
      <select
        aria-label="Agregar de mis planes"
        value=""
        onChange={(e) => {
          const elegido = catalogo.find((c) => c.id === e.target.value);
          if (elegido) agregar(elegido.nombre, elegido.unico);
        }}
      >
        <option value="">Agregar de mis planes</option>
        {catalogo.map((c) => (
          <option key={c.id} value={c.id}>{c.nombre}, {quetzales(c.unico)}</option>
        ))}
      </select>
      <div className="papel-cotizacion">
        <header>
          <div className="membrete">
            <img src="/favicon.svg" alt="" />
            <h2>Cotización</h2>
          </div>
          <span>{new Date().toLocaleDateString("es-GT")}</span>
        </header>
        <div className="campos">
          <label>De<input value={datos.negocio} onChange={(e) => cambiar("negocio", e.target.value)} placeholder="Tu nombre o negocio" /></label>
          <label>Para<input value={datos.cliente} onChange={(e) => cambiar("cliente", e.target.value)} placeholder="Nombre del cliente" /></label>
          <label>Válida por (días)<input inputMode="numeric" value={datos.vigencia} onChange={(e) => cambiar("vigencia", e.target.value)} /></label>
        </div>

        <div className="lineas">
          <div className="linea titulos">
            <span>Descripción</span><span>Cantidad</span><span>Precio</span><span>Importe</span><span />
          </div>
          {datos.lineas.map((l) => (
            <div className="linea" key={l.id}>
              <input aria-label="Descripción" value={l.detalle} onChange={(e) => cambiarLinea(l.id, "detalle", e.target.value)} />
              <input aria-label="Cantidad" inputMode="decimal" value={l.cantidad} onChange={(e) => cambiarLinea(l.id, "cantidad", e.target.value)} />
              <input aria-label="Precio unitario" inputMode="decimal" value={l.precio} onChange={(e) => cambiarLinea(l.id, "precio", e.target.value)} />
              <strong>{quetzales(importe(l))}</strong>
              <button type="button" aria-label="Quitar línea" onClick={() => setDatos({ ...datos, lineas: datos.lineas.filter((x) => x.id !== l.id) })}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <p className="total">Total <strong>{quetzales(total)}</strong></p>
        <label className="notas">Condiciones<textarea rows={3} value={datos.notas} onChange={(e) => cambiar("notas", e.target.value)} placeholder="Forma de pago, tiempo de entrega" /></label>
      </div>

      <div className="acciones">
        <button type="button" onClick={() => setDatos({ ...datos, lineas: [...datos.lineas, nuevaLinea()] })}><Plus size={18} /> Agregar línea</button>
        <button type="button" onClick={() => confirm("¿Empezar una cotización nueva?") && setDatos({ ...datos, cliente: "", notas: "", lineas: [nuevaLinea()] })}>Nueva</button>
        <button type="button" onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(mensaje)}`, "_blank", "noopener")}>
          <MessageCircle size={18} /> Enviar por WhatsApp
        </button>
        <button type="button" className="principal" onClick={() => window.print()}><Printer size={18} /> Guardar PDF</button>
      </div>
    </section>
  );
}
