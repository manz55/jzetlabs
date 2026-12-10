import bolsoCognac from "@/assets/demo-lujo/bolso-cognac.jpg";
import bolsoRosa from "@/assets/demo-lujo/bolso-rosa.jpg";
import bolsoVerde from "@/assets/demo-lujo/bolso-verde.jpg";
import perlas from "@/assets/demo-lujo/perlas.jpg";
import retrato from "@/assets/demo-lujo/retrato.jpg";
import vestidoMarfil from "@/assets/demo-lujo/vestido-marfil.jpg";
import vestidoNegro from "@/assets/demo-lujo/vestido-negro.jpg";
import vestidoRosa from "@/assets/demo-lujo/vestido-rosa.jpg";
import zapatos from "@/assets/demo-lujo/zapatos-crema.jpg";

export const CATEGORIAS = ["Vestidos", "Carteras", "Calzado", "Joyería", "Sastrería"] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export const TALLAS = ["XS", "S", "M", "L", "35", "36", "37", "38", "39", "Única"] as const;

export type Origen = "Propia" | "Consignación";

export type Pieza = {
  codigo: string;
  nombre: string;
  categoria: Categoria;
  foto: string;
  encuadre?: string;
  talla: string;
  composicion: string;
  nota: string;
  precio: number;
  origen: Origen;
  unidades: number;
  vendidas: number;
  oculta?: boolean;
};

export const FOTO_POR_CATEGORIA: Record<Categoria, string> = {
  Vestidos: vestidoRosa,
  Carteras: bolsoCognac,
  Calzado: zapatos,
  "Joyería": perlas,
  "Sastrería": retrato,
};

export const FOTOS_MUESTRA = [
  { nombre: "Vestido negro", foto: vestidoNegro },
  { nombre: "Vestido marfil", foto: vestidoMarfil },
  { nombre: "Vestido rosa", foto: vestidoRosa },
  { nombre: "Cartera coñac", foto: bolsoCognac },
  { nombre: "Bolso verde", foto: bolsoVerde },
  { nombre: "Cartera rosa", foto: bolsoRosa },
  { nombre: "Zapatos crema", foto: zapatos },
  { nombre: "Collar de perlas", foto: perlas },
];

const base = { unidades: 1, vendidas: 0, origen: "Propia" as Origen };

export const PIEZAS_INICIALES: Pieza[] = [
  { ...base, codigo: "MS-101", nombre: "Vestido largo de crepé negro", categoria: "Vestidos", foto: vestidoNegro, talla: "S", composicion: "96% poliéster crepé, 4% elastano", nota: "Escote en V, manga larga y falda con abertura.", precio: 1450 },
  { ...base, codigo: "MS-102", nombre: "Vestido asimétrico de seda marfil", categoria: "Vestidos", foto: vestidoMarfil, talla: "XS", composicion: "100% seda, forro de viscosa", nota: "Un solo hombro y caída fluida. Usado en una ocasión.", precio: 2200, origen: "Consignación" },
  { ...base, codigo: "MS-103", nombre: "Vestido halter con bordado floral", categoria: "Vestidos", foto: vestidoRosa, talla: "M", composicion: "Chifón de poliéster, forro de viscosa", nota: "Palo de rosa con aplicación bordada al frente.", precio: 980, unidades: 2 },
  { ...base, codigo: "MS-201", nombre: "Cartera estructurada en cuero coñac", categoria: "Carteras", foto: bolsoCognac, talla: "Única", composicion: "Cuero de res acabado brillante, forro de algodón", nota: "Incluye correa larga y bolsa de tela.", precio: 3400, origen: "Consignación" },
  { ...base, codigo: "MS-202", nombre: "Bolso de mano verde petróleo", categoria: "Carteras", foto: bolsoVerde, talla: "Única", composicion: "Cuero granulado, herraje en baño dorado", nota: "Broche de presión y asa corta.", precio: 2850 },
  { ...base, codigo: "MS-203", nombre: "Cartera acolchada palo de rosa", categoria: "Carteras", foto: bolsoRosa, talla: "Única", composicion: "Cuero sintético acolchado, forro textil", nota: "Tamaño compacto con correa desmontable.", precio: 690, unidades: 4, vendidas: 1 },
  { ...base, codigo: "MS-301", nombre: "Zapatos de punta en satén crema", categoria: "Calzado", foto: zapatos, talla: "37", composicion: "Satén, plantilla y suela de cuero", nota: "Tacón de 8.5 cm. Suela con uso mínimo.", precio: 850, origen: "Consignación" },
  { ...base, codigo: "MS-401", nombre: "Collar de perlas de dos vueltas", categoria: "Joyería", foto: perlas, encuadre: "60% center", talla: "Única", composicion: "Perlas cultivadas de 7 mm, broche de plata 925", nota: "Revisado y reensartado por joyero.", precio: 1900 },
  { ...base, codigo: "MS-402", nombre: "Juego de gargantilla y cadena doradas", categoria: "Joyería", foto: retrato, encuadre: "center 25%", talla: "Única", composicion: "Plata 925 con baño de oro de 18 quilates", nota: "Dos largos para usar juntos o por separado.", precio: 620, unidades: 2 },
];

export const SEDES = [
  { id: "cayala", nombre: "Paseo Cayalá", zona: "Zona 16", horario: "Martes a domingo, 10:00 a 19:00" },
  { id: "zona10", nombre: "Zona 10", zona: "Zona Viva", horario: "Lunes a sábado, 10:00 a 18:00" },
] as const;
export type SedeId = (typeof SEDES)[number]["id"];

export const HORAS_CITA = ["10:00", "11:30", "14:00", "16:30", "18:00"];
export const ESTILISTAS = ["Valeria Soler", "Ana Lucía Mejía"];

export const PAGOS_TARJETA = ["Tarjeta con Visanet", "Tarjeta con NeoNet"] as const;
export const PAGOS_BANCO = ["Transferencia BI", "Transferencia BAC"] as const;
export const METODOS = [...PAGOS_TARJETA, ...PAGOS_BANCO] as const;
export type Metodo = (typeof METODOS)[number] | "Efectivo en tienda" | "Saldo a favor";
export const esTransferencia = (m: string) => m.startsWith("Transferencia");

export const BANCOS = ["Banco Industrial", "BAC Credomatic", "Banrural", "G&T Continental"] as const;

export const ANTICIPO = 0.3;
export const HORAS_APARTADO = 48;
export const anticipoDe = (precio: number) => Math.round(precio * ANTICIPO);

export const comisionDe = (precio: number) => (precio < 1500 ? 35 : precio <= 4000 ? 30 : 25);
export const netoDe = (precio: number, comision: number) => Math.round(precio * (1 - comision / 100));

export const q = (n: number) => `Q${n.toLocaleString("en-US")}`;

const dos = (n: number) => String(n).padStart(2, "0");
export const isoDia = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoyIso = () => isoDia(new Date());
export const sumarDias = (iso: string, dias: number) => {
  const d = new Date(`${iso}T12:00`);
  d.setDate(d.getDate() + dias);
  return isoDia(d);
};
export const fecha = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");
export const momento = (hora: string, iso: string) => `${hora}, ${fecha(iso)}`;
export const momentoDe = (ms: number) => {
  const d = new Date(ms);
  return momento(`${dos(d.getHours())}:${dos(d.getMinutes())}`, isoDia(d));
};
export const horaDe = (ms: number) => momentoDe(ms).slice(0, 5);

export const HORA_MS = 3_600_000;
export const restante = (vence: number, ahora: number) => {
  const minutos = Math.floor((vence - ahora) / 60_000);
  if (minutos <= 0) return "Plazo vencido";
  return `${Math.floor(minutos / 60)} h ${dos(minutos % 60)} min`;
};
