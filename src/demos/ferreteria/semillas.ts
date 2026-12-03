import { CONSTRUCTORA, CREDITO, DATOS_VACIOS, numeroDeOrden, producto, zonaDe, type DatosPedido, type EstadoPedido, type Item, type Pedido } from "./datos";

type Semilla = {
  hace: { dias?: number; minutos?: number };
  items: Item[];
  datos: Partial<DatosPedido>;
  estado: EstadoPedido;
  pagado?: boolean;
};

const encinos = { nombre: CONSTRUCTORA.nombre, nit: CONSTRUCTORA.nit };
const lasLuces = { entrega: "obra", zona: "pinula", direccion: "Km 15.8, Residenciales Las Luces, lote 14", referencia: "Obra Las Luces, fase 2" } as const;
const sanIsidro = { entrega: "obra", zona: "z1516", direccion: "Bulevar principal San Isidro, zona 16, torre B", referencia: "Condominio San Isidro" } as const;
const muxbal = { entrega: "obra", zona: "ces2", direccion: "Km 18.5, camino a Muxbal, lote 7", referencia: "Bodega Muxbal" } as const;

const SEMILLAS: Semilla[] = [
  {
    hace: { minutos: 18 },
    items: [{ id: "pintura", n: 2 }, { id: "rodillo", n: 3 }],
    datos: { entrega: "tienda", nombre: "Marta Lucía Orellana", pago: "Tarjeta Visanet en mostrador" },
    estado: "preparacion",
  },
  {
    hace: { minutos: 55 },
    items: [{ id: "cemento", n: 60 }, { id: "arena", n: 6 }, { id: "piedrin", n: 8 }],
    datos: { ...encinos, ...lasLuces, pago: CREDITO },
    estado: "preparacion",
  },
  {
    hace: { minutos: 140 },
    items: [{ id: "block", n: 800 }, { id: "cemento", n: 40 }],
    datos: { ...muxbal, referencia: "Casa en construcción", nombre: "Paulo Recinos", nit: "5519034-8", pago: "Transferencia a Banco Industrial" },
    estado: "ruta",
  },
  {
    hace: { minutos: 205 },
    items: [{ id: "taladro", n: 1 }, { id: "cinta", n: 2 }],
    datos: { entrega: "tienda", nombre: "Julio César Ajú", pago: "Efectivo contra entrega" },
    estado: "entregado",
    pagado: true,
  },
  {
    hace: { dias: 6 },
    items: [{ id: "cable", n: 8 }, { id: "flipon", n: 24 }, { id: "tubo", n: 60 }],
    datos: { ...encinos, ...lasLuces, pago: CREDITO },
    estado: "entregado",
  },
  {
    hace: { dias: 12 },
    items: [{ id: "cemento", n: 150 }, { id: "varilla", n: 250 }],
    datos: { ...encinos, ...sanIsidro, pago: CREDITO },
    estado: "entregado",
  },
  {
    hace: { dias: 19 },
    items: [{ id: "lamina", n: 45 }],
    datos: { ...muxbal, nombre: "Techos y Estructuras Pinula", nit: "7102265-1", pago: CREDITO },
    estado: "entregado",
  },
  {
    hace: { dias: 25 },
    items: [{ id: "block", n: 1500 }, { id: "cemento", n: 90 }, { id: "arena", n: 5 }],
    datos: { ...encinos, ...sanIsidro, pago: "Transferencia a BAC" },
    estado: "entregado",
    pagado: true,
  },
  {
    hace: { dias: 38 },
    items: [{ id: "lamina", n: 60 }, { id: "costanera", n: 40 }, { id: "tornillo", n: 700 }],
    datos: { ...encinos, ...muxbal, pago: "Transferencia a Banco Industrial" },
    estado: "entregado",
    pagado: true,
  },
];

export function pedidosIniciales(ahora: number): Pedido[] {
  const inicioDelDia = new Date(ahora).setHours(0, 0, 0, 0);
  return SEMILLAS.map(({ hace, items, datos, estado, pagado = false }, i) => {
    const momento = hace.dias ? ahora - hace.dias * 86_400_000 : Math.max(inicioDelDia, ahora - (hace.minutos ?? 0) * 60_000);
    const completos = { ...DATOS_VACIOS, ...datos };
    return {
      numero: numeroDeOrden(momento, 4100 - i),
      momento,
      lineas: items.map((x) => ({ ...x, precio: producto(x.id).precio })),
      datos: completos,
      flete: completos.entrega === "obra" ? zonaDe(completos.zona)!.flete : 0,
      estado,
      pagado,
    };
  });
}
