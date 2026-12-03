import { useEffect, useState } from "react";
import {
  CONSTRUCTORA, CREDITO, DATOS_VACIOS, EXISTENCIAS_INICIALES, fleteDe, lineasDe, numeroDeOrden, soloFecha,
  producto,
  type Carro, type DatosPedido, type EstadoPedido, type Existencias, type Item, type Pedido, type ProductoId,
} from "./datos";
import { pedidosIniciales } from "./semillas";

const LLAVE = "jz-ferreteria-v3";

export type Ferreteria = {
  sembrado: string;
  carro: Carro;
  datos: DatosPedido;
  existencias: Existencias;
  pedidos: Pedido[];
};

const inicial = (): Ferreteria => ({
  sembrado: soloFecha(Date.now()),
  carro: {},
  datos: DATOS_VACIOS,
  existencias: EXISTENCIAS_INICIALES,
  pedidos: pedidosIniciales(Date.now()),
});

function leer(): Ferreteria {
  try {
    const g = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Ferreteria | null;
    if (g?.sembrado === soloFecha(Date.now()) && g.pedidos && g.existencias) return g;
  } catch {
    return inicial();
  }
  return inicial();
}

export function useFerreteria() {
  const [estado, setEstado] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(estado));
    } catch {
      return;
    }
  }, [estado]);

  useEffect(() => {
    const deOtraPestana = (e: StorageEvent) => {
      if (e.key !== LLAVE || !e.newValue || e.newValue === JSON.stringify(estado)) return;
      setEstado(JSON.parse(e.newValue) as Ferreteria);
    };
    addEventListener("storage", deOtraPestana);
    return () => removeEventListener("storage", deOtraPestana);
  }, [estado]);

  const acotar = (e: Ferreteria, id: ProductoId, n: number) => Math.max(0, Math.min(Math.floor(n) || 0, e.existencias[id]));

  const sumar = (items: Item[]) =>
    setEstado((e) => {
      const carro = { ...e.carro };
      for (const i of items) carro[i.id] = acotar(e, i.id, (carro[i.id] ?? 0) + i.n);
      return { ...e, carro };
    });

  const cambiarDatos = (cambios: Partial<DatosPedido>) => setEstado((e) => ({ ...e, datos: { ...e.datos, ...cambios } }));

  return {
    estado,
    cambiarDatos,
    vaciar: () => setEstado((e) => ({ ...e, carro: {} })),
    agregar: (id: ProductoId, n: number) => sumar([{ id, n }]),
    poner: (id: ProductoId, n: number) =>
      setEstado((e) => {
        const carro = { ...e.carro };
        const v = acotar(e, id, n);
        if (v) carro[id] = v;
        else delete carro[id];
        return { ...e, carro };
      }),
    agregarCalculo(items: Item[]) {
      const faltan = items
        .filter((i) => (estado.carro[i.id] ?? 0) + i.n > estado.existencias[i.id])
        .map((i) => `${producto(i.id).nombre} (hay ${estado.existencias[i.id]})`);
      sumar(items);
      return faltan.length ? `Se agregó hasta la existencia de: ${faltan.join(", ")}.` : "Cálculo agregado a su pedido.";
    },
    repetir(anterior: Pedido) {
      setEstado((e) => {
        const carro = { ...e.carro };
        for (const l of anterior.lineas) carro[l.id] = acotar(e, l.id, Math.max(carro[l.id] ?? 0, l.n));
        return { ...e, carro, datos: { ...anterior.datos, nombre: CONSTRUCTORA.nombre, nit: CONSTRUCTORA.nit, pago: CREDITO } };
      });
    },
    enviar(datos: DatosPedido) {
      const lineas = lineasDe(estado.carro, estado.existencias).map((l) => ({ id: l.p.id, n: l.n, precio: l.p.precio }));
      const momento = Date.now();
      let correlativo = 4101 + estado.pedidos.length;
      while (estado.pedidos.some((p) => p.numero === numeroDeOrden(momento, correlativo))) correlativo++;
      const pedido: Pedido = {
        numero: numeroDeOrden(momento, correlativo),
        momento,
        lineas,
        datos,
        flete: fleteDe(datos) ?? 0,
        estado: "preparacion",
        pagado: false,
      };
      setEstado((e) => {
        const existencias = { ...e.existencias };
        for (const l of lineas) existencias[l.id] = Math.max(0, existencias[l.id] - l.n);
        return { ...e, existencias, carro: {}, pedidos: [pedido, ...e.pedidos] };
      });
      return pedido;
    },
    mover: (numero: string, destino: EstadoPedido) =>
      setEstado((e) => ({
        ...e,
        pedidos: e.pedidos.map((p) => (p.numero === numero ? { ...p, estado: destino, pagado: p.datos.pago === CREDITO ? p.pagado : destino === "entregado" } : p)),
      })),
    abonar: (numero: string) => setEstado((e) => ({ ...e, pedidos: e.pedidos.map((p) => (p.numero === numero ? { ...p, pagado: true } : p)) })),
    ingresar: (id: ProductoId, cantidad: number) =>
      setEstado((e) => ({ ...e, existencias: { ...e.existencias, [id]: Math.max(0, e.existencias[id] + cantidad) } })),
  };
}

export type Controles = ReturnType<typeof useFerreteria>;
