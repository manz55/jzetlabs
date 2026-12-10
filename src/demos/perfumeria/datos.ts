import frascoAmbar from "@/assets/demo-perfumeria/frasco-ambar.jpg";
import frascosRosa from "@/assets/demo-perfumeria/frascos-rosa.jpg";
import gotero from "@/assets/demo-perfumeria/gotero.jpg";
import flores from "@/assets/demo-perfumeria/flores.jpg";

export const FOTO_HERO = frascoAmbar;

export type Tipo = "perfume" | "hogar";
export const FAMILIAS = ["Amaderado", "Cítrico y Fresco", "Dulce / Floral"] as const;
export type Familia = (typeof FAMILIAS)[number];
export type Etiqueta = "Más vendido" | "Edición limitada" | "Hogar";

export const PRESENTACIONES: Record<Tipo, readonly [number, number, number]> = { perfume: [10, 50, 100], hogar: [30, 120, 250] };
export const NOMBRE_TIPO: Record<Tipo, string> = { perfume: "Perfume", hogar: "Esencia para el hogar" };

export type Producto = {
  id: string;
  nombre: string;
  tipo: Tipo;
  familia: Familia;
  etiqueta?: Etiqueta;
  notas: string;
  descripcion: string;
  precios: [number, number, number];
  stockMl: number;
  foto: string;
  encuadre?: string;
  oculto?: boolean;
};

export const SET_PRECIO = 195;
export const SET_ML = 10;
export const SET_AROMAS = 3;
export const STOCK_BAJO_ML = 50;

export const FOTOS_MUESTRA = [
  { nombre: "Frasco ámbar", foto: frascoAmbar },
  { nombre: "Gotero", foto: gotero },
  { nombre: "Frascos cobrizos", foto: frascosRosa },
  { nombre: "Flores secas", foto: flores },
];

export const PRODUCTOS_INICIALES: Producto[] = [
  { id: "sandalo-cardamomo", nombre: "Sándalo & Cardamomo", tipo: "perfume", familia: "Amaderado", etiqueta: "Más vendido", notas: "Sándalo, cardamomo y ámbar", descripcion: "Salida especiada, corazón cremoso de sándalo y fondo ámbar que dura todo el día.", precios: [95, 380, 620], stockMl: 420, foto: frascoAmbar, encuadre: "50% 40%" },
  { id: "neroli-mediterraneo", nombre: "Neroli Mediterráneo", tipo: "perfume", familia: "Cítrico y Fresco", notas: "Neroli, limón de Amalfi y musgo blanco", descripcion: "Flor de azahar con cítricos y una base limpia. Ligero para el calor de la costa.", precios: [85, 340, 560], stockMl: 310, foto: flores, encuadre: "18% center" },
  { id: "vainilla-ahumada", nombre: "Vainilla Ahumada", tipo: "perfume", familia: "Dulce / Floral", notas: "Vainilla de Madagascar, haba tonka y humo de cedro", descripcion: "Dulce sin empalagar: la vainilla se cruza con un humo suave de leña.", precios: [90, 360, 595], stockMl: 260, foto: frascosRosa, encuadre: "30% 40%" },
  { id: "oud-imperial", nombre: "Oud Imperial", tipo: "perfume", familia: "Amaderado", etiqueta: "Edición limitada", notas: "Oud, rosa de Damasco y azafrán", descripcion: "Tirada corta de 300 frascos. Oud profundo con rosa y un toque de azafrán.", precios: [145, 590, 980], stockMl: 38, foto: gotero, encuadre: "center 55%" },
  { id: "higo-te-blanco", nombre: "Higo & Té Blanco", tipo: "perfume", familia: "Dulce / Floral", notas: "Higo verde, té blanco y almizcle", descripcion: "Fresco y lechoso, con hoja de higo y un fondo de almizcle claro para diario.", precios: [85, 330, 545], stockMl: 520, foto: flores, encuadre: "92% center" },
  { id: "bergamota-vetiver", nombre: "Bergamota & Vetiver", tipo: "perfume", familia: "Cítrico y Fresco", notas: "Bergamota, pimienta rosa y vetiver", descripcion: "Cítrico seco con vetiver terroso. Funciona para oficina y para salir de noche.", precios: [80, 310, 520], stockMl: 380, foto: frascosRosa, encuadre: "70% 80%" },
  { id: "brisa-de-lino", nombre: "Brisa de Lino (Difusor)", tipo: "hogar", familia: "Cítrico y Fresco", etiqueta: "Hogar", notas: "Lino recién lavado, pomelo y salvia", descripcion: "Esencia para difusor ultrasónico. Aroma a ropa limpia para sala y recámara.", precios: [75, 195, 340], stockMl: 750, foto: frascoAmbar, encuadre: "50% 5%" },
  { id: "cedro-ambar", nombre: "Cedro & Ámbar (Esencia Pura)", tipo: "hogar", familia: "Amaderado", etiqueta: "Hogar", notas: "Cedro de Virginia, ámbar y pimienta negra", descripcion: "Esencia pura sin alcohol para quemador o difusor. Se usan 6 gotas por sesión.", precios: [60, 165, 290], stockMl: 42, foto: gotero, encuadre: "center 20%" },
];

export const METODOS = ["Transferencia BI", "Transferencia BAC", "Tarjeta con Visanet", "Contra entrega"] as const;
export type Metodo = (typeof METODOS)[number];

export const ZONAS = ["Zona 4", "Zona 9", "Zona 10", "Zona 11", "Zona 13", "Zona 14", "Zona 15, Vista Hermosa", "Zona 16, Cayalá", "Carretera a El Salvador", "Mixco, Zona 1", "San Cristóbal"] as const;

export const FILTROS = ["Todas", "Perfumes", "Decants", "Esencias Hogar", ...FAMILIAS] as const;
export type Filtro = (typeof FILTROS)[number];

export const coincideFiltro = (p: Producto, filtro: Filtro) => {
  if (filtro === "Todas") return true;
  if (filtro === "Perfumes" || filtro === "Decants") return p.tipo === "perfume";
  if (filtro === "Esencias Hogar") return p.tipo === "hogar";
  return p.familia === filtro;
};

export const etiquetaDe = (p: Producto): Etiqueta | undefined => p.etiqueta ?? (p.tipo === "hogar" ? "Hogar" : undefined);
export const precioDe = (p: Producto, ml: number) => p.precios[PRESENTACIONES[p.tipo].indexOf(ml)];
export const esBajo = (p: Producto) => p.stockMl < STOCK_BAJO_ML;

export const q = (n: number) => `Q${n.toLocaleString("en-US")}`;
export const mililitros = (n: number) => `${n.toLocaleString("en-US")} ml`;

const dos = (n: number) => String(n).padStart(2, "0");
export const isoDia = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoyIso = () => isoDia(new Date());
export const inicioDelDia = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();
export const momentoDe = (ms: number) => {
  const d = new Date(ms);
  return `${dos(d.getHours())}:${dos(d.getMinutes())}, ${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
};
