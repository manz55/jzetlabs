import fotoBase from "@/assets/demo-cosmeticos/kit.jpg";
import fotoCorrector from "@/assets/demo-cosmeticos/polvo.jpg";
import fotoBalsamo from "@/assets/demo-cosmeticos/labial-nude.jpg";
import fotoSerum from "@/assets/demo-cosmeticos/crema.jpg";

export const SUBTONOS = [
  { id: "calido", nombre: "Cálido", hex: "#dca46c", pista: "Tus venas se ven verdosas y el dorado te favorece." },
  { id: "neutro", nombre: "Neutro", hex: "#cfa084", pista: "Te quedan bien el oro y la plata por igual." },
  { id: "oliva", nombre: "Oliva", hex: "#b59b6a", pista: "Tu piel tiene un fondo verdoso y casi toda base se ve naranja." },
  { id: "frio", nombre: "Frío", hex: "#d49a97", pista: "Tus venas se ven azuladas y la plata te favorece." },
] as const;

export type Subtono = (typeof SUBTONOS)[number]["id"];

export const CLARIDADES = ["Clara", "Media", "Trigueña"] as const;
export type Claridad = (typeof CLARIDADES)[number];

export type Tono = { id: string; nombre: string; hex: string; subtono?: Subtono; claridad?: Claridad };

export type Producto = {
  id: string;
  nombre: string;
  medida: string;
  precio: number;
  foto: string;
  detalle: string;
  tonos: Tono[];
};

const tonoRostro = (id: string, nombre: string, hex: string, subtono: Subtono, claridad: Claridad): Tono => ({ id, nombre, hex, subtono, claridad });

const TONOS_BASE: Tono[] = [
  tonoRostro("c1", "Vainilla", "#efcfa6", "calido", "Clara"),
  tonoRostro("c2", "Miel", "#cf9c6b", "calido", "Media"),
  tonoRostro("c3", "Caramelo", "#a66f45", "calido", "Trigueña"),
  tonoRostro("n1", "Porcelana", "#eed0bb", "neutro", "Clara"),
  tonoRostro("n2", "Beige", "#cda083", "neutro", "Media"),
  tonoRostro("n3", "Canela", "#9f7056", "neutro", "Trigueña"),
  tonoRostro("o1", "Arena", "#e0c59c", "oliva", "Clara"),
  tonoRostro("o2", "Trigo", "#bd9a6c", "oliva", "Media"),
  tonoRostro("o3", "Aceituna", "#92724a", "oliva", "Trigueña"),
  tonoRostro("f1", "Rosa porcelana", "#f0cdc4", "frio", "Clara"),
  tonoRostro("f2", "Rosa beige", "#cc9a8c", "frio", "Media"),
  tonoRostro("f3", "Cacao", "#8e6055", "frio", "Trigueña"),
];

const aclarar = (hex: string) =>
  "#" + [1, 3, 5].map((i) => Math.min(255, parseInt(hex.slice(i, i + 2), 16) + 13).toString(16).padStart(2, "0")).join("");

export const PRODUCTOS: Producto[] = [
  { id: "base", nombre: "Base HD Líquida", medida: "30 ml", precio: 245, foto: fotoBase, detalle: "Cobertura media que se construye, acabado piel real.", tonos: TONOS_BASE },
  { id: "corrector", nombre: "Corrector Luz", medida: "8 ml", precio: 125, foto: fotoCorrector, detalle: "Cubre ojeras y marcas sin cuartearse.", tonos: TONOS_BASE.map((t) => ({ ...t, hex: aclarar(t.hex) })) },
  {
    id: "rubor",
    nombre: "Rubor en Crema",
    medida: "6 g",
    precio: 135,
    foto: "https://images.unsplash.com/photo-1503236823255-94609f598e71?w=800&h=1000&fit=crop&auto=format&q=75",
    detalle: "Se difumina con los dedos y deja un color jugoso.",
    tonos: [
      { id: "durazno", nombre: "Durazno", hex: "#ec9a7c" },
      { id: "rosa", nombre: "Rosa palo", hex: "#d88894" },
      { id: "terracota", nombre: "Terracota", hex: "#c26d53" },
      { id: "ciruela", nombre: "Ciruela", hex: "#9a4a62" },
    ],
  },
  {
    id: "balsamo",
    nombre: "Bálsamo Labial",
    medida: "3.5 g",
    precio: 89,
    foto: fotoBalsamo,
    detalle: "Manteca de cacao guatemalteco y un velo de color.",
    tonos: [
      { id: "natural", nombre: "Natural", hex: "#e7b9a6" },
      { id: "rosate", nombre: "Rosa té", hex: "#c87f7a" },
      { id: "cereza", nombre: "Cereza", hex: "#a83a48" },
      { id: "canela", nombre: "Canela", hex: "#a95f46" },
    ],
  },
  { id: "serum", nombre: "Sérum Hidratante", medida: "30 ml", precio: 195, foto: fotoSerum, detalle: "Ácido hialurónico y aloe para preparar la piel.", tonos: [{ id: "unico", nombre: "Presentación única", hex: "#eef0ea" }] },
];

export const producto = (id: string) => PRODUCTOS.find((p) => p.id === id)!;
export const tonoDe = (productoId: string, tonoId: string) => producto(productoId).tonos.find((t) => t.id === tonoId)!;
export const claveStock = (productoId: string, tonoId: string) => `${productoId}:${tonoId}`;
export const STOCK_BAJO = 2;

export const SERVICIOS = [
  {
    id: "social",
    nombre: "Maquillaje Social en Estudio Zona 10",
    corto: "Maquillaje social",
    precio: 425,
    duracion: "75 minutos",
    detalle: "Preparación de piel, maquillaje completo y pestañas en tira.",
    horas: ["09:00", "11:00", "14:00", "16:00"],
    capacidad: 1,
  },
  {
    id: "curso",
    nombre: "Curso de Automaquillaje Sábado",
    corto: "Automaquillaje",
    precio: 550,
    duracion: "4 horas",
    detalle: "Practicas sobre tu propio rostro y te llevas tu guía de tonos.",
    horas: ["09:00"],
    capacidad: 8,
  },
] as const;

export type ServicioId = (typeof SERVICIOS)[number]["id"];
export const servicio = (id: ServicioId) => SERVICIOS.find((s) => s.id === id)!;

export const ENTREGAS = [
  { id: "capital", nombre: "Ciudad de Guatemala", plazo: "Llega en 24 horas", costo: 30 },
  { id: "departamento", nombre: "Departamentos", plazo: "De 2 a 3 días hábiles", costo: 45 },
  { id: "estudio", nombre: "Retiro en estudio Zona 10", plazo: "Listo el mismo día", costo: 0 },
] as const;

export type EntregaId = (typeof ENTREGAS)[number]["id"];
export const entrega = (id: EntregaId) => ENTREGAS.find((e) => e.id === id)!;

export const PAGOS = ["Transferencia BI", "Transferencia BAC", "Tarjeta con Visanet"] as const;
export type Pago = (typeof PAGOS)[number];

export const quetzales = (n: number) => `Q${n.toLocaleString("en-US")}`;

const dos = (n: number) => String(n).padStart(2, "0");
export const aIso = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoyIso = () => aIso(new Date());
export const horaActual = () => `${dos(new Date().getHours())}:${dos(new Date().getMinutes())}`;
const aFecha = (iso: string) => new Date(`${iso}T12:00:00`);
export const sumarDias = (iso: string, dias: number) => {
  const d = aFecha(iso);
  d.setDate(d.getDate() + dias);
  return aIso(d);
};
export const fechaCorta = (iso: string) => iso.split("-").reverse().join("/");
export const momento = (hora: string, iso: string) => `${hora}, ${fechaCorta(iso)}`;
export const diaSemana = (iso: string) => ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][aFecha(iso).getDay()];

export function fechasDe(id: ServicioId, hoy = hoyIso()) {
  const proximas = Array.from({ length: 28 }, (_, i) => sumarDias(hoy, i + 1));
  return id === "curso" ? proximas.filter((f) => aFecha(f).getDay() === 6).slice(0, 3) : proximas.filter((f) => aFecha(f).getDay() !== 0).slice(0, 6);
}
