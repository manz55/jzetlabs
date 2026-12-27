import { useEffect, useState } from "react";
import { PROVEEDORES, enDias, sembrar, totalLineas, type Datos, type Factura, type Gasto, type Linea, type Orden, type Producto } from "./datos";

const CLAVE = "jz-compras-bodega-v1";

const leer = (): Datos => {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) return JSON.parse(guardado) as Datos;
  } catch {
    localStorage.removeItem(CLAVE);
  }
  return sembrar();
};

const ahora = () => new Date().toISOString();
const nuevoId = (prefijo: string) => `${prefijo}${Date.now().toString(36)}`;

const sumarExistencias = (productos: Producto[], lineas: Linea[], signo: 1 | -1) =>
  productos.map((p) => {
    const cambio = lineas.filter((l) => l.codigo === p.codigo).reduce((s, l) => s + l.cantidad, 0);
    return cambio ? { ...p, existencia: p.existencia + signo * cambio } : p;
  });

export type FacturaNueva = Omit<Factura, "id" | "pagada">;

export function useCompras() {
  const [datos, setDatos] = useState<Datos>(leer);

  useEffect(() => {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  }, [datos]);

  const facturaRepetida = (f: Pick<Factura, "proveedor" | "serie" | "numero">) =>
    datos.facturas.some((x) => x.proveedor === f.proveedor && x.serie.toLowerCase() === f.serie.toLowerCase() && x.numero === f.numero);

  const siguienteOrden = () => `OC-${String(Math.max(...datos.ordenes.map((o) => Number(o.id.slice(3)))) + 1).padStart(4, "0")}`;

  return {
    ...datos,
    facturaRepetida,
    crearOrden(orden: Omit<Orden, "id" | "fecha" | "estado">) {
      const id = siguienteOrden();
      setDatos((d) => ({ ...d, ordenes: [{ ...orden, id, fecha: ahora(), estado: "pendiente" }, ...d.ordenes] }));
      return id;
    },
    resolverOrden(id: string, estado: "aprobada" | "rechazada") {
      setDatos((d) => ({ ...d, ordenes: d.ordenes.map((o) => (o.id === id ? { ...o, estado } : o)) }));
    },
    recibirOrden(orden: Orden, serie: string, numero: string) {
      setDatos((d) => ({
        ...d,
        ordenes: d.ordenes.map((o) => (o.id === orden.id ? { ...o, estado: "recibida" } : o)),
        productos: sumarExistencias(d.productos, orden.lineas, 1),
        facturas: [
          {
            id: nuevoId("F"),
            fecha: ahora(),
            vence: enDias(30),
            proveedor: orden.proveedor,
            nit: PROVEEDORES.find((p) => p.nombre === orden.proveedor)?.nit ?? "CF",
            serie,
            numero,
            total: totalLineas(orden.lineas),
            categoria: "Materiales",
            ordenId: orden.id,
          },
          ...d.facturas,
        ],
      }));
    },
    agregarFactura(factura: FacturaNueva, entrada?: Linea) {
      setDatos((d) => ({
        ...d,
        facturas: [{ ...factura, id: nuevoId("F") }, ...d.facturas],
        productos: entrada ? sumarExistencias(d.productos, [entrada], 1) : d.productos,
      }));
    },
    pagarFactura(id: string, metodo: string) {
      setDatos((d) => ({ ...d, facturas: d.facturas.map((f) => (f.id === id ? { ...f, pagada: { fecha: ahora(), metodo } } : f)) }));
    },
    agregarGasto(gasto: Omit<Gasto, "id" | "fecha">) {
      setDatos((d) => ({ ...d, gastos: [{ ...gasto, id: nuevoId("G"), fecha: ahora() }, ...d.gastos] }));
    },
    agregarProducto(producto: Producto) {
      setDatos((d) => ({ ...d, productos: [...d.productos, producto] }));
    },
    registrarSalida(lineas: Linea[], destino: string, responsable: string) {
      setDatos((d) => ({
        ...d,
        productos: sumarExistencias(d.productos, lineas, -1),
        salidas: [...lineas.map((l, i) => ({ ...l, id: nuevoId(`S${i}`), fecha: ahora(), destino, responsable })), ...d.salidas],
      }));
    },
    reiniciar() {
      setDatos(sembrar());
    },
  };
}

export type Compras = ReturnType<typeof useCompras>;
