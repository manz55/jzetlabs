import efamicEscritorio from "@/assets/portfolio/efamic-desk.jpg";
import efamicTelefono from "@/assets/portfolio/efamic-mob.jpg";
import maestrosEscritorio from "@/assets/portfolio/maestros-desk.jpg";
import maestrosTelefono from "@/assets/portfolio/maestros-mob-grupos.jpg";
import plomeriaEscritorio from "@/assets/portfolio/danny-desk.jpg";
import plomeriaTelefono from "@/assets/portfolio/danny-mob.jpg";
import gomideliEscritorio from "@/assets/portfolio/gomideli-desk.jpg";
import gomideliTelefono from "@/assets/portfolio/gomideli-mob.jpg";

export type Categoria = "sistema" | "web";

export type Caso = {
  nombre: string;
  categoria: Categoria;
  tipo: string;
  resumen: string;
  impacto: { cifra?: string; texto: string };
  escritorio: string;
  telefono: string;
  sitio?: string;
};

export const CASOS: Caso[] = [
  {
    nombre: "EFAMIC",
    categoria: "sistema",
    tipo: "Contratista de mantenimiento y construcción",
    resumen: "El personal marca desde su teléfono y la planilla se genera con esos marcajes.",
    impacto: { cifra: "3 a 5 días", texto: "tomaba armar la planilla antes del sistema. Hoy se genera automáticamente." },
    escritorio: efamicEscritorio,
    telefono: efamicTelefono,
  },
  {
    nombre: "Maestros de Niños",
    categoria: "sistema",
    tipo: "Control de asistencia infantil · Ministerio y eventos",
    resumen: "Registro digital por grupos de edad, con gafetes numerados y reportes.",
    impacto: { texto: "Cada ingreso queda registrado en tiempo real, listo para el reporte." },
    escritorio: maestrosEscritorio,
    telefono: maestrosTelefono,
  },
  {
    nombre: "Plomería Danny",
    categoria: "web",
    tipo: "Servicios 24/7 en Guatemala",
    resumen: "Sitio comercial con cotizador, llamadas y WhatsApp, publicado con dominio propio.",
    impacto: { texto: "Quien busca un plomero cotiza, llama o escribe desde la misma página." },
    escritorio: plomeriaEscritorio,
    telefono: plomeriaTelefono,
    sitio: "https://plomeriadanny.com",
  },
  {
    nombre: "GomiDeli",
    categoria: "web",
    tipo: "Tienda en línea con catálogo interactivo",
    resumen: "El cliente arma su pedido desde el teléfono, producto por producto.",
    impacto: { texto: "El pedido llega ya armado al negocio, directo por WhatsApp." },
    escritorio: gomideliEscritorio,
    telefono: gomideliTelefono,
    sitio: "https://gomideli-tienda.vercel.app",
  },
];
