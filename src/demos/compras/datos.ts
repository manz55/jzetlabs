export type Producto = { codigo: string; nombre: string; unidad: string; existencia: number; minimo: number; costo: number };
export type Linea = { codigo: string; cantidad: number; costo: number };
export type EstadoOrden = "pendiente" | "aprobada" | "recibida" | "rechazada";
export type Orden = { id: string; fecha: string; proveedor: string; solicita: string; destino: string; lineas: Linea[]; estado: EstadoOrden };
export type Factura = { id: string; fecha: string; vence: string; proveedor: string; nit: string; serie: string; numero: string; total: number; categoria: string; ordenId?: string; pagada?: { fecha: string; metodo: string } };
export type Gasto = { id: string; fecha: string; concepto: string; categoria: string; destino: string; monto: number; metodo: string };
export type Salida = { id: string; fecha: string; codigo: string; cantidad: number; costo: number; destino: string; responsable: string };
export type Datos = { productos: Producto[]; ordenes: Orden[]; facturas: Factura[]; gastos: Gasto[]; salidas: Salida[] };

export const DESTINOS = [
  "Obra condominio en San Cristóbal, Mixco",
  "Nave industrial en Amatitlán",
  "Remodelación de oficinas en zona 10",
  "Reparaciones en Villa Nueva",
  "Mantenimiento de vehículos",
];

export const BODEGUEROS = ["Luis Ajú", "Marta Chávez", "Kevin Orellana"];

export const CATEGORIAS_FACTURA = ["Materiales", "Herramienta", "Combustible", "Servicios", "Repuestos"];
export const CATEGORIAS_GASTO = ["Combustible", "Viáticos", "Fletes", "Alimentación", "Servicios", "Reparaciones"];
export const METODOS = ["Transferencia BI", "Transferencia BAC", "Cheque", "Efectivo", "Tarjeta Visanet"];

export const PROVEEDORES: { nombre: string; nit: string }[] = [
  { nombre: "Ferretería La Económica", nit: "4821903-7" },
  { nombre: "Distribuidora de Cemento del Sur", nit: "6310482-1" },
  { nombre: "Eléctricos Roosevelt", nit: "2957714-K" },
  { nombre: "Hierro y Acero Petapa", nit: "7084451-9" },
  { nombre: "Gasolinera Las Charcas", nit: "1539826-4" },
];

export const qz = (n: number) => `Q${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const dos = (n: number) => String(n).padStart(2, "0");

export const fecha = (iso: string) => {
  const d = new Date(iso);
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const fechaHora = (iso: string) => {
  const d = new Date(iso);
  return `${dos(d.getHours())}:${dos(d.getMinutes())}, ${fecha(iso)}`;
};

export const enDias = (dias: number, hora = 10, minuto = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  d.setHours(hora, minuto, 0, 0);
  return d.toISOString();
};

export const totalLineas = (lineas: Linea[]) => lineas.reduce((s, l) => s + l.cantidad * l.costo, 0);

export const haceMenosDe30Dias = (iso: string) => Date.now() - new Date(iso).getTime() < 30 * 86_400_000;
export const vencida = (f: Factura) => !f.pagada && new Date(f.vence).getTime() < Date.now();
export const sumar = <T,>(lista: T[], valor: (x: T) => number) => lista.reduce((s, x) => s + valor(x), 0);

export function sembrar(): Datos {
  const productos: Producto[] = [
    { codigo: "7401001", nombre: "Cemento UGC 42.5 kg", unidad: "sacos", existencia: 64, minimo: 40, costo: 82.5 },
    { codigo: "7401002", nombre: "Varilla de hierro 3/8 pulgada", unidad: "varillas", existencia: 118, minimo: 80, costo: 39 },
    { codigo: "7401003", nombre: "Block de 14 x 19 x 39 cm", unidad: "unidades", existencia: 420, minimo: 600, costo: 5.75 },
    { codigo: "7401004", nombre: "Cable THHN calibre 12", unidad: "metros", existencia: 260, minimo: 150, costo: 4.9 },
    { codigo: "7401005", nombre: "Tubo PVC de 1/2 pulgada", unidad: "tubos", existencia: 14, minimo: 30, costo: 24 },
    { codigo: "7401006", nombre: "Pintura látex blanca, cubeta", unidad: "cubetas", existencia: 9, minimo: 6, costo: 465 },
    { codigo: "7401007", nombre: "Disco de corte de 4 1/2 pulgadas", unidad: "discos", existencia: 37, minimo: 25, costo: 8.5 },
    { codigo: "7401008", nombre: "Guantes de cuero", unidad: "pares", existencia: 8, minimo: 20, costo: 32 },
  ];
  const linea = (codigo: string, cantidad: number): Linea => ({ codigo, cantidad, costo: productos.find((p) => p.codigo === codigo)!.costo });

  const ordenes: Orden[] = [
    { id: "OC-0148", fecha: enDias(0, 7, 40), proveedor: "Distribuidora de Cemento del Sur", solicita: "Marta Chávez", destino: DESTINOS[0], lineas: [linea("7401003", 800)], estado: "pendiente" },
    { id: "OC-0147", fecha: enDias(-1, 15, 5), proveedor: "Ferretería La Económica", solicita: "Luis Ajú", destino: DESTINOS[2], lineas: [linea("7401005", 60), linea("7401008", 30)], estado: "pendiente" },
    { id: "OC-0146", fecha: enDias(-3, 9, 20), proveedor: "Hierro y Acero Petapa", solicita: "Kevin Orellana", destino: DESTINOS[1], lineas: [linea("7401002", 150)], estado: "aprobada" },
    { id: "OC-0145", fecha: enDias(-8, 11), proveedor: "Eléctricos Roosevelt", solicita: "Luis Ajú", destino: DESTINOS[2], lineas: [linea("7401004", 300)], estado: "recibida" },
  ];

  const factura = (id: string, dias: number, plazo: number, proveedor: string, serie: string, numero: string, total: number, categoria: string, extra: Partial<Factura> = {}): Factura => ({
    id, fecha: enDias(dias), vence: enDias(dias + plazo), proveedor, nit: PROVEEDORES.find((p) => p.nombre === proveedor)!.nit, serie, numero, total, categoria, ...extra,
  });

  const facturas: Factura[] = [
    factura("F1", -8, 30, "Eléctricos Roosevelt", "A41C9", "20418", 1470, "Materiales", { ordenId: "OC-0145" }),
    factura("F2", -18, 15, "Distribuidora de Cemento del Sur", "B7F02", "88231", 9900, "Materiales"),
    factura("F3", -4, 30, "Ferretería La Económica", "C19AA", "5512", 2364.5, "Herramienta"),
    factura("F6", -10, 15, "Eléctricos Roosevelt", "A41C9", "20377", 1285, "Repuestos"),
    factura("F7", -4, 15, "Gasolinera Las Charcas", "D55E1", "104902", 2140, "Combustible"),
    factura("F4", -12, 8, "Gasolinera Las Charcas", "D55E1", "104377", 1850, "Combustible", { pagada: { fecha: enDias(-5), metodo: "Transferencia BI" } }),
    factura("F5", -22, 30, "Hierro y Acero Petapa", "E0B31", "7719", 6240, "Materiales", { pagada: { fecha: enDias(-2), metodo: "Cheque" } }),
  ];

  const gasto = (id: string, dias: number, concepto: string, categoria: string, destino: string, monto: number, metodo: string): Gasto => ({ id, fecha: enDias(dias, 12, 15), concepto, categoria, destino, monto, metodo });

  const gastos: Gasto[] = [
    gasto("G1", 0, "Flete de arena a la obra", "Fletes", DESTINOS[0], 650, "Efectivo"),
    gasto("G2", -1, "Diésel para el pick up", "Combustible", DESTINOS[4], 400, "Tarjeta Visanet"),
    gasto("G3", -3, "Viáticos de cuadrilla", "Viáticos", DESTINOS[1], 525, "Efectivo"),
    gasto("G4", -6, "Reparación de mezcladora", "Reparaciones", DESTINOS[0], 875, "Transferencia BAC"),
  ];

  const salida = (id: string, dias: number, hora: number, codigo: string, cantidad: number, destino: string, responsable: string): Salida => ({
    id, fecha: enDias(dias, hora, 30), codigo, cantidad, costo: productos.find((p) => p.codigo === codigo)!.costo, destino, responsable,
  });

  const salidas: Salida[] = [
    salida("S1", 0, 7, "7401001", 20, DESTINOS[0], "Marta Chávez"),
    salida("S2", -1, 8, "7401002", 45, DESTINOS[1], "Kevin Orellana"),
    salida("S3", -2, 9, "7401004", 80, DESTINOS[2], "Luis Ajú"),
    salida("S4", -4, 7, "7401003", 350, DESTINOS[0], "Marta Chávez"),
    salida("S5", -5, 14, "7401006", 3, DESTINOS[2], "Luis Ajú"),
    salida("S6", -7, 10, "7401005", 22, DESTINOS[3], "Kevin Orellana"),
  ];

  return { productos, ordenes, facturas, gastos, salidas };
}
