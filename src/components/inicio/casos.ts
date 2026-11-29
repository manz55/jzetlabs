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
  resultado: { destacado: string; detalle: string };
  escritorio: string;
  telefono: string;
  sitio?: string;
};

export const CASOS: Caso[] = [
  {
    nombre: "Plomería Danny",
    categoria: "web",
    tipo: "Web comercial 24/7",
    resumen: "Captación directa de emergencias en Ciudad de Guatemala con cotizador rápido, llamada en 1 toque y WhatsApp.",
    resultado: { destacado: "24/7", detalle: "El cliente con una emergencia cotiza, llama o escribe desde la misma pantalla." },
    escritorio: plomeriaEscritorio,
    telefono: plomeriaTelefono,
    sitio: "https://plomeriadanny.com",
  },
  {
    nombre: "EFAMIC",
    categoria: "sistema",
    tipo: "Sistema interno · Contratista de mantenimiento y construcción",
    resumen: "El personal marca desde su teléfono y la planilla se genera automáticamente con esos marcajes.",
    resultado: { destacado: "De 3–5 días a minutos", detalle: "Así se redujo el cierre de planilla." },
    escritorio: efamicEscritorio,
    telefono: efamicTelefono,
  },
  {
    nombre: "Maestros de Niños",
    categoria: "sistema",
    tipo: "Sistema privado · Ministerio y eventos",
    resumen: "Control de asistencia digital por edades, con gafetes numerados y reportes.",
    resultado: { destacado: "Reportes inmediatos", detalle: "Cada ingreso queda registrado por grupo de edad en el momento." },
    escritorio: maestrosEscritorio,
    telefono: maestrosTelefono,
  },
  {
    nombre: "GomiDeli",
    categoria: "web",
    tipo: "Tienda en línea · Catálogo interactivo",
    resumen: "El cliente elige sus productos de forma visual desde el móvil.",
    resultado: { destacado: "Orden lista para enviar", detalle: "El pedido llega armado al WhatsApp del negocio, en un solo mensaje." },
    escritorio: gomideliEscritorio,
    telefono: gomideliTelefono,
    sitio: "https://gomideli-tienda.vercel.app",
  },
];
