import fotoBase from "@/assets/demo-cosmeticos/kit.jpg";
import fotoCorrector from "@/assets/demo-cosmeticos/polvo.jpg";
import fotoBalsamo from "@/assets/demo-cosmeticos/labial-nude.jpg";
import fotoSerum from "@/assets/demo-cosmeticos/crema.jpg";
import fotoColorimetria from "@/assets/demo-cosmeticos/rostro.jpg";
import fotoSocial from "@/assets/demo-cosmeticos/maquillista.jpg";
import fotoRitual from "@/assets/demo-cosmeticos/aceite.jpg";
import fotoTaller from "@/assets/demo-cosmeticos/delineado.jpg";

export const SUBTONOS = ["Cálido", "Neutro", "Oliva", "Frío"] as const;
export type Subtono = (typeof SUBTONOS)[number];

export const PIELES = ["Seca", "Mixta", "Grasa", "Normal", "Sensible"] as const;
export type Piel = (typeof PIELES)[number];

export const ACABADOS = ["Luminoso natural", "Satinado", "Mate suave"] as const;
export type Acabado = (typeof ACABADOS)[number];

export type Tono = { id: string; nombre: string; hex: string; subtono?: Subtono };

export type Categoria = "Rostro" | "Color" | "Cuidado";

export type Producto = {
  id: string;
  nombre: string;
  categoria: Categoria;
  medida: string;
  precio: number;
  foto: string;
  resumen: string;
  activos: string[];
  acabado: string;
  acabados: Acabado[];
  pieles: Piel[];
  uso: string;
  tonos: Tono[];
};

const TONOS_ROSTRO: Tono[] = [
  { id: "c1", nombre: "Vainilla Cálido 02", hex: "#efcfa6", subtono: "Cálido" },
  { id: "c2", nombre: "Arena Cálido 04", hex: "#d4a373", subtono: "Cálido" },
  { id: "c3", nombre: "Caramelo Cálido 07", hex: "#a66f45", subtono: "Cálido" },
  { id: "n1", nombre: "Porcelana Neutro 01", hex: "#eed0bb", subtono: "Neutro" },
  { id: "n2", nombre: "Beige Neutro 05", hex: "#cda083", subtono: "Neutro" },
  { id: "n3", nombre: "Canela Neutro 08", hex: "#9f7056", subtono: "Neutro" },
  { id: "o1", nombre: "Lino Oliva 03", hex: "#e0c59c", subtono: "Oliva" },
  { id: "o2", nombre: "Trigo Oliva 06", hex: "#bd9a6c", subtono: "Oliva" },
  { id: "o3", nombre: "Aceituna Oliva 09", hex: "#92724a", subtono: "Oliva" },
  { id: "f1", nombre: "Pétalo Frío 01", hex: "#f0cdc4", subtono: "Frío" },
  { id: "f2", nombre: "Rosa Beige Frío 05", hex: "#cc9a8c", subtono: "Frío" },
  { id: "f3", nombre: "Cacao Frío 10", hex: "#8e6055", subtono: "Frío" },
];

const aclarar = (hex: string) =>
  "#" + [1, 3, 5].map((i) => Math.min(255, parseInt(hex.slice(i, i + 2), 16) + 13).toString(16).padStart(2, "0")).join("");

export const PRODUCTOS: Producto[] = [
  {
    id: "base",
    nombre: "Base HD Líquida",
    categoria: "Rostro",
    medida: "30 ml",
    precio: 245,
    foto: fotoBase,
    resumen: "Cobertura media que se construye por capas y deja ver la piel.",
    activos: ["Ácido Hialurónico", "Niacinamida", "Vitamina E"],
    acabado: "Luminoso natural, resiste la humedad",
    acabados: ["Luminoso natural", "Satinado"],
    pieles: ["Mixta", "Normal", "Seca"],
    uso: "Dos gotas al centro del rostro y difumina hacia afuera con esponja húmeda. Sella solo la zona T.",
    tonos: TONOS_ROSTRO,
  },
  {
    id: "corrector",
    nombre: "Corrector Luz",
    categoria: "Rostro",
    medida: "8 ml",
    precio: 125,
    foto: fotoCorrector,
    resumen: "Cubre ojeras y marcas sin acumularse en las líneas.",
    activos: ["Cafeína", "Escualano", "Pantenol"],
    acabado: "Satinado de larga duración",
    acabados: ["Satinado", "Mate suave"],
    pieles: ["Mixta", "Grasa", "Normal", "Sensible"],
    uso: "Tres puntos en forma de abanico bajo el ojo. Espera medio minuto y da toques con el dedo anular.",
    tonos: TONOS_ROSTRO.map((t) => ({ ...t, hex: aclarar(t.hex) })),
  },
  {
    id: "rubor",
    nombre: "Rubor en Crema",
    categoria: "Color",
    medida: "6 g",
    precio: 135,
    foto: "https://images.unsplash.com/photo-1503236823255-94609f598e71?w=900&h=1100&fit=crop&auto=format&q=75",
    resumen: "Color jugoso que se funde con la base sin moverla.",
    activos: ["Escualano", "Aceite de Jojoba", "Vitamina E"],
    acabado: "Luminoso natural",
    acabados: ["Luminoso natural", "Satinado"],
    pieles: ["Seca", "Mixta", "Normal", "Sensible"],
    uso: "Toma poco con los dedos y presiona sobre el pómulo, subiendo hacia la sien.",
    tonos: [
      { id: "durazno", nombre: "Durazno", hex: "#ec9a7c", subtono: "Cálido" },
      { id: "terracota", nombre: "Terracota", hex: "#c26d53", subtono: "Oliva" },
      { id: "rosa", nombre: "Rosa palo", hex: "#d88894", subtono: "Neutro" },
      { id: "ciruela", nombre: "Ciruela", hex: "#9a4a62", subtono: "Frío" },
    ],
  },
  {
    id: "balsamo",
    nombre: "Bálsamo Labial",
    categoria: "Color",
    medida: "3.5 g",
    precio: 89,
    foto: fotoBalsamo,
    resumen: "Hidrata con manteca de cacao guatemalteco y deja un velo de color.",
    activos: ["Manteca de Cacao", "Escualano", "Cera de Candelilla"],
    acabado: "Brillo suave, sin sensación pegajosa",
    acabados: ["Luminoso natural", "Satinado"],
    pieles: ["Seca", "Mixta", "Grasa", "Normal", "Sensible"],
    uso: "Directo de la barra. Repite después de comer o antes de dormir.",
    tonos: [
      { id: "canela", nombre: "Canela", hex: "#a95f46", subtono: "Cálido" },
      { id: "natural", nombre: "Natural", hex: "#e7b9a6", subtono: "Oliva" },
      { id: "rosate", nombre: "Rosa té", hex: "#c87f7a", subtono: "Neutro" },
      { id: "cereza", nombre: "Cereza", hex: "#a83a48", subtono: "Frío" },
    ],
  },
  {
    id: "serum",
    nombre: "Sérum Hidratante",
    categoria: "Cuidado",
    medida: "30 ml",
    precio: 195,
    foto: fotoSerum,
    resumen: "Agua para la piel en textura ligera, pensada para días húmedos.",
    activos: ["Ácido Hialurónico", "Niacinamida", "Aloe Vera"],
    acabado: "Fresco, se absorbe sin dejar película",
    acabados: ["Luminoso natural", "Satinado", "Mate suave"],
    pieles: ["Seca", "Mixta", "Grasa", "Normal", "Sensible"],
    uso: "Tres gotas sobre el rostro apenas húmedo, mañana y noche, antes de la crema o el protector.",
    tonos: [{ id: "unico", nombre: "Presentación única", hex: "#eef0ea" }],
  },
];

export const producto = (id: string) => PRODUCTOS.find((p) => p.id === id)!;
export const tonoDe = (productoId: string, tonoId: string) => producto(productoId).tonos.find((t) => t.id === tonoId)!;
export const claveStock = (productoId: string, tonoId: string) => `${productoId}:${tonoId}`;
export const STOCK_BAJO = 2;

export const EXPERIENCIAS = [
  {
    id: "colorimetria",
    nombre: "Diagnóstico de Colorimetría y Tono",
    precio: 175,
    duracion: "45 minutos",
    foto: fotoColorimetria,
    vivencia: "Te sentamos frente a luz natural, probamos tonos sobre tu mandíbula y revisamos cómo cambian a los quince minutos. Sales sabiendo tu tono y por qué.",
    incluye: ["Lectura de subtono y contraste", "Prueba de tres bases sobre tu piel", "Tu ficha de tono guardada en tu perfil"],
  },
  {
    id: "social",
    nombre: "Maquillaje Social de Larga Duración",
    precio: 425,
    duracion: "75 minutos",
    foto: fotoSocial,
    vivencia: "Conversamos sobre tu vestido, el lugar y la hora del evento. Armamos un maquillaje que aguante el calor, el baile y las fotos con flash.",
    incluye: ["Preparación de piel según tu tipo", "Maquillaje completo con pestañas en tira", "Miniatura de bálsamo para retocar"],
  },
  {
    id: "ritual",
    nombre: "Ritual de Preparación de Piel",
    precio: 295,
    duracion: "60 minutos",
    foto: fotoRitual,
    vivencia: "Una hora tranquila en cabina: limpieza suave, hidratación por capas y masaje para desinflamar. Ideal el día antes de un evento.",
    incluye: ["Doble limpieza", "Mascarilla hidratante y masaje facial", "Rutina escrita para tu casa"],
  },
  {
    id: "taller",
    nombre: "Taller Personalizado de Automaquillaje",
    precio: 550,
    duracion: "3 horas",
    foto: fotoTaller,
    vivencia: "Trabajas sobre tu propio rostro y con tu propio neceser. Primero te mostramos en un lado, después lo repites en el otro con nuestra guía.",
    incluye: ["Revisión de lo que ya tienes", "Rutina de diario y de noche", "Guía impresa con tus tonos y pasos"],
  },
] as const;

export type ExperienciaId = (typeof EXPERIENCIAS)[number]["id"];
export const experiencia = (id: ExperienciaId) => EXPERIENCIAS.find((e) => e.id === id)!;

export const FRANJAS = ["Por la mañana", "Al mediodía", "Por la tarde"] as const;
export type Franja = (typeof FRANJAS)[number];
export const HORAS = ["09:00", "10:30", "12:00", "14:00", "16:00", "17:30"];

export const ESPECIALISTAS = ["Gaby Monzón", "Fer Castillo", "Majo Lemus"];
export const CABINAS = ["Cabina 1", "Cabina 2", "Cabina 3"];

export const CANJES = [
  { id: "balsamo", tipo: "Producto", nombre: "Bálsamo Labial", detalle: "El tono lo eliges en el salón.", puntos: 500 },
  { id: "colorimetria", tipo: "Servicio", nombre: "Diagnóstico de Colorimetría y Tono", detalle: "Sesión de 45 minutos.", puntos: 900 },
  { id: "serum", tipo: "Producto", nombre: "Sérum Hidratante", detalle: "Presentación completa de 30 ml.", puntos: 1100 },
  { id: "ritual", tipo: "Servicio", nombre: "Ritual de Preparación de Piel", detalle: "Una hora en cabina.", puntos: 1600 },
] as const;
export type CanjeId = (typeof CANJES)[number]["id"];

export const quetzales = (n: number) => `Q${n.toLocaleString("en-US")}`;
export const cifra = (n: number) => n.toLocaleString("en-US");

const dos = (n: number) => String(n).padStart(2, "0");
const aIso = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const aFecha = (iso: string) => new Date(`${iso}T12:00:00`);
export const hoyIso = () => aIso(new Date());
export const horaActual = () => `${dos(new Date().getHours())}:${dos(new Date().getMinutes())}`;
export const sumarDias = (iso: string, dias: number) => {
  const d = aFecha(iso);
  d.setDate(d.getDate() + dias);
  return aIso(d);
};
export const fecha = (iso: string) => iso.split("-").reverse().join("/");
export const momento = (hora: string, iso: string) => `${hora}, ${fecha(iso)}`;
export const diaCorto = (iso: string) => `${["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][aFecha(iso).getDay()]} ${fecha(iso).slice(0, 5)}`;
export const proximasFechas = (hoy = hoyIso()) =>
  Array.from({ length: 10 }, (_, i) => sumarDias(hoy, i + 1))
    .filter((f) => aFecha(f).getDay() !== 0)
    .slice(0, 6);
