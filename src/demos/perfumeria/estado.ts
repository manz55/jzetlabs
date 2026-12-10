import { useEffect, useState } from "react";
import {
  PRODUCTOS_INICIALES,
  SET_AROMAS,
  SET_ML,
  SET_PRECIO,
  STOCK_BAJO_ML,
  hoyIso,
  inicioDelDia,
  isoDia,
  precioDe,
  type Metodo,
  type Producto,
} from "./datos";

export type Linea = { nombre: string; detalle: string; cant: number; precio: number; set: boolean };
export type EstadoPedido = "Por preparar" | "En ruta" | "Entregado";

export type Pedido = {
  codigo: string;
  cliente: string;
  whatsapp: string;
  zona: string;
  lineas: Linea[];
  total: number;
  metodo: Metodo;
  estado: EstadoPedido;
  creado: number;
  entregado?: number;
};

export type ItemCarrito = { clave: string; productoId?: string; ml?: number; aromas?: string[]; cant: number };
export type NuevoPedido = { cliente: string; whatsapp: string; zona: string; metodo: Metodo };
export type NuevaEsencia = Pick<Producto, "nombre" | "tipo" | "familia" | "notas" | "precios" | "stockMl" | "foto">;

type Atelier = { sembrado: string; productos: Producto[]; pedidos: Pedido[] };

const totalDe = (lineas: Linea[]) => lineas.reduce((s, l) => s + l.precio * l.cant, 0);

function semillas(): Atelier {
  const ahora = Date.now();
  const inicio = inicioDelDia();
  const hace = (minutos: number) => Math.max(ahora - minutos * 60_000, inicio + 60_000);
  const producto = (id: string, mlElegido: number): Linea => {
    const p = PRODUCTOS_INICIALES.find((x) => x.id === id)!;
    return { nombre: p.nombre, detalle: `${mlElegido} ml`, cant: 1, precio: precioDe(p, mlElegido), set: false };
  };
  const set = (aromas: string, cant = 1): Linea => ({ nombre: "Set de Descubrimiento", detalle: aromas, cant, precio: SET_PRECIO, set: true });
  const pedido = (codigo: string, cliente: string, whatsapp: string, zona: string, metodo: Metodo, estado: EstadoPedido, creado: number, lineas: Linea[], entregado?: number): Pedido => ({
    codigo, cliente, whatsapp, zona, metodo, estado, creado, lineas, total: totalDe(lineas), entregado,
  });
  return {
    sembrado: hoyIso(),
    productos: PRODUCTOS_INICIALES,
    pedidos: [
      pedido("P-1047", "Valeria Estrada", "5530 7712", "Zona 14, Ciudad de Guatemala", "Transferencia BI", "Por preparar", hace(12), [set("Sándalo & Cardamomo, Neroli Mediterráneo y Vainilla Ahumada", 2), producto("neroli-mediterraneo", 50)]),
      pedido("P-1046", "Andrés Cifuentes", "4412 9086", "Carretera a El Salvador, Km 14", "Contra entrega", "En ruta", hace(55), [producto("vainilla-ahumada", 100)]),
      pedido("P-1045", "Paola Arriola", "5902 3341", "Cayalá, Zona 16", "Tarjeta con Visanet", "Por preparar", hace(95), [producto("higo-te-blanco", 50), set("Higo & Té Blanco, Oud Imperial y Bergamota & Vetiver"), producto("cedro-ambar", 120)]),
      pedido("P-1040", "Diego Samayoa", "3318 4470", "Zona 10, Ciudad de Guatemala", "Tarjeta con Visanet", "Entregado", hace(240), [producto("sandalo-cardamomo", 100), producto("brisa-de-lino", 120), producto("bergamota-vetiver", 10)], hace(120)),
      pedido("P-1039", "Mariana Quiñónez", "4788 1290", "Zona 15, Vista Hermosa", "Transferencia BI", "Entregado", hace(330), [producto("oud-imperial", 50), set("Neroli Mediterráneo, Sándalo & Cardamomo y Higo & Té Blanco")], hace(200)),
      pedido("P-1038", "Regina Asturias", "5230 6671", "Zona 13, Ciudad de Guatemala", "Transferencia BAC", "Entregado", inicio - 5 * 3_600_000, [producto("bergamota-vetiver", 50), producto("brisa-de-lino", 30)], inicio - 2 * 3_600_000),
    ],
  };
}

const LLAVE = "jzet-atelier-eter-1";

function leer(): Atelier {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Atelier | null;
    if (guardado?.sembrado === hoyIso()) return guardado;
  } catch {
    return semillas();
  }
  return semillas();
}

export function mlDe(item: ItemCarrito, p: Producto) {
  if (item.productoId === p.id) return (item.ml ?? 0) * item.cant;
  return item.aromas?.includes(p.id) ? SET_ML * item.cant : 0;
}

export function useAtelier() {
  const [t, setT] = useState(leer);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(t));
    } catch {
      return;
    }
  }, [t]);

  const enCarrito = (p: Producto) => carrito.reduce((s, i) => s + mlDe(i, p), 0);
  const disponibleMl = (p: Producto) => p.stockMl - enCarrito(p);
  const buscar = (id: string) => t.productos.find((p) => p.id === id)!;

  const lineasDelCarrito = carrito.map((i) => {
    if (i.aromas) {
      const nombres = i.aromas.map((id) => buscar(id).nombre);
      return { clave: i.clave, titulo: "Set de Descubrimiento", detalle: nombres.join(", "), cant: i.cant, unitario: SET_PRECIO, fija: true };
    }
    const p = buscar(i.productoId!);
    return { clave: i.clave, titulo: p.nombre, detalle: `${i.ml} ml`, cant: i.cant, unitario: precioDe(p, i.ml!), fija: false };
  });
  const totalCarrito = lineasDelCarrito.reduce((s, l) => s + l.unitario * l.cant, 0);
  const unidadesCarrito = lineasDelCarrito.reduce((s, l) => s + l.cant, 0);

  const hoy = isoDia(new Date());
  const delDia = (ms?: number) => ms !== undefined && isoDia(new Date(ms)) === hoy;
  const resumen = {
    vendidoHoy: t.pedidos.filter((p) => p.estado === "Entregado" && delDia(p.entregado)).reduce((s, p) => s + p.total, 0),
    porEntregar: t.pedidos.filter((p) => p.estado !== "Entregado").length,
    bajas: t.productos.filter((p) => p.stockMl < STOCK_BAJO_ML).length,
    setsHoy: t.pedidos.filter((p) => delDia(p.creado)).reduce((s, p) => s + p.lineas.filter((l) => l.set).reduce((n, l) => n + l.cant, 0), 0),
  };

  const cambiarPedido = (codigo: string, cambio: (p: Pedido) => Pedido) =>
    setT((x) => ({ ...x, pedidos: x.pedidos.map((p) => (p.codigo === codigo ? cambio(p) : p)) }));
  const cambiarProducto = (id: string, cambio: (p: Producto) => Producto) =>
    setT((x) => ({ ...x, productos: x.productos.map((p) => (p.id === id ? cambio(p) : p)) }));

  return {
    ...t,
    resumen,
    carrito: lineasDelCarrito,
    totalCarrito,
    unidadesCarrito,
    disponibleMl,
    agregar(productoId: string, mlElegido: number) {
      if (disponibleMl(buscar(productoId)) < mlElegido) return;
      const clave = `${productoId}:${mlElegido}`;
      setCarrito((c) => (c.some((i) => i.clave === clave) ? c.map((i) => (i.clave === clave ? { ...i, cant: i.cant + 1 } : i)) : [...c, { clave, productoId, ml: mlElegido, cant: 1 }]));
    },
    agregarSet(aromas: string[]) {
      if (aromas.length !== SET_AROMAS || aromas.some((id) => disponibleMl(buscar(id)) < SET_ML)) return;
      setCarrito((c) => [...c, { clave: `set:${Date.now()}`, aromas, cant: 1 }]);
    },
    cambiarCantidad(clave: string, cant: number) {
      const item = carrito.find((i) => i.clave === clave);
      if (!item || item.aromas) return;
      if (cant <= 0) return setCarrito((c) => c.filter((i) => i.clave !== clave));
      if (cant > item.cant && disponibleMl(buscar(item.productoId!)) < item.ml!) return;
      setCarrito((c) => c.map((i) => (i.clave === clave ? { ...i, cant } : i)));
    },
    quitar: (clave: string) => setCarrito((c) => c.filter((i) => i.clave !== clave)),
    confirmar(n: NuevoPedido) {
      const codigo = `P-${Math.max(1000, ...t.pedidos.map((p) => Number(p.codigo.slice(2)))) + 1}`;
      const lineas: Linea[] = lineasDelCarrito.map((l) => ({ nombre: l.titulo, detalle: l.detalle, cant: l.cant, precio: l.unitario, set: l.fija }));
      const nuevo: Pedido = { ...n, codigo, lineas, total: totalDe(lineas), estado: "Por preparar", creado: Date.now() };
      const consumo = (p: Producto) => carrito.reduce((s, i) => s + mlDe(i, p), 0);
      setT((x) => ({ ...x, pedidos: [nuevo, ...x.pedidos], productos: x.productos.map((p) => ({ ...p, stockMl: Math.max(0, p.stockMl - consumo(p)) })) }));
      setCarrito([]);
      return nuevo;
    },
    marcarEnRuta: (codigo: string) => cambiarPedido(codigo, (p) => (p.estado === "Por preparar" ? { ...p, estado: "En ruta" } : p)),
    marcarEntregado: (codigo: string) => cambiarPedido(codigo, (p) => (p.estado === "Entregado" ? p : { ...p, estado: "Entregado", entregado: Date.now() })),
    reponer: (id: string, cantidad = 100) => cambiarProducto(id, (p) => ({ ...p, stockMl: p.stockMl + cantidad })),
    reponerBajas: () => setT((x) => ({ ...x, productos: x.productos.map((p) => (p.stockMl < STOCK_BAJO_ML ? { ...p, stockMl: p.stockMl + 100 } : p)) })),
    alternarPublicado: (id: string) => cambiarProducto(id, (p) => ({ ...p, oculto: !p.oculto })),
    subirEsencia: (n: NuevaEsencia) =>
      setT((x) => ({ ...x, productos: [{ ...n, id: `esencia-${Date.now()}`, descripcion: "Recién llegada al catálogo.", encuadre: undefined }, ...x.productos] })),
    restablecer() {
      setT(semillas());
      setCarrito([]);
    },
  };
}

export type Controles = ReturnType<typeof useAtelier>;
