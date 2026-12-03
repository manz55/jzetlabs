import retrato from "@/assets/demo-fundadora/retrato.jpg";
import retratoPie from "@/assets/demo-fundadora/retrato-2.jpg";
import mesa from "@/assets/demo-fundadora/mentoria.jpg";
import salon from "@/assets/demo-fundadora/salon.jpg";
import spa from "@/assets/demo-fundadora/spa.jpg";
import graduada from "@/assets/demo-cosmeticos/graduada-2.jpg";

export const FOTOS = { retrato, retratoPie, mesa };

export type ServicioId = "diagnostico" | "marca" | "mentoria" | "taller-precios" | "taller-whatsapp";
export type Modalidad = "Videollamada" | "Presencial en zona 10";

export type Servicio = {
  id: ServicioId;
  tipo: "sesion" | "taller";
  nombre: string;
  precio: number;
  duracion: string;
  detalle: string;
  incluye: string[];
  cupos?: number;
  lugar?: string;
};

export const SERVICIOS: Servicio[] = [
  { id: "diagnostico", tipo: "sesion", nombre: "Diagnóstico de negocio", precio: 450, duracion: "60 min", detalle: "Revisamos tus precios, tus ventas del último trimestre y de dónde llegan tus clientas.", incluye: ["Hoja de números de tu negocio", "Tres decisiones para este mes", "Grabación de la sesión"] },
  { id: "marca", tipo: "sesion", nombre: "Sesión de marca personal", precio: 650, duracion: "90 min", detalle: "Definimos qué vendes, a quién y cómo contarlo en tu perfil sin sonar a todas.", incluye: ["Revisión de tu Instagram", "Guion de presentación", "Calendario de cuatro semanas"] },
  { id: "mentoria", tipo: "sesion", nombre: "Mentoría mensual", precio: 1800, duracion: "4 sesiones de 60 min", detalle: "Un mes de trabajo conmigo. Eliges la fecha de la primera sesión y las otras tres las fijamos juntas.", incluye: ["Una sesión por semana", "Dudas por WhatsApp de lunes a viernes", "Cierre de mes con números"] },
  { id: "taller-precios", tipo: "taller", nombre: "Taller presencial: precios que dejan ganancia", precio: 350, duracion: "3 horas", detalle: "Sales con el costo real de tus tres productos más vendidos y su precio nuevo.", incluye: ["Plantilla de costos", "Café y refacción", "Parqueo en el edificio"], cupos: 16, lugar: "Zona 10, Ciudad de Guatemala" },
  { id: "taller-whatsapp", tipo: "taller", nombre: "Taller en vivo: vender por WhatsApp sin rogar", precio: 225, duracion: "2 horas", detalle: "Qué contestar cuando preguntan el precio, cómo dar seguimiento y cuándo cerrar.", incluye: ["Mensajes listos para adaptar", "Ronda de casos reales", "Grabación por siete días"], cupos: 30, lugar: "En vivo por Zoom" },
];

export const servicio = (id: ServicioId) => SERVICIOS.find((s) => s.id === id)!;

export const HORAS = ["09:00", "10:30", "14:30", "16:00"];

export const TRAYECTORIA = [
  { anio: "2014", cargo: "Ejecutiva de ventas", texto: "Distribuidora de consumo masivo, con rutas en Mixco y Villa Nueva." },
  { anio: "2018", cargo: "Jefa comercial", texto: "A cargo de un equipo de 14 personas en una cadena de tiendas de belleza." },
  { anio: "2021", cargo: "Consultora independiente", texto: "Primeras asesorías a salones, reposterías y tiendas en línea." },
  { anio: "2023", cargo: "Talleres en zona 10", texto: "Grupos pequeños, presenciales una vez al mes y en vivo entre semana." },
];

export const CASOS = [
  { nombre: "Karla Orozco", negocio: "Salón de uñas en Mixco", foto: salon, resultado: "De Q9,500 a Q15,200 al mes", plazo: "En cuatro meses de mentoría", cita: "Subí tres precios con los números en la mano. Se fueron dos clientas y gané más que nunca." },
  { nombre: "Lucía Barrios", negocio: "Spa en Antigua Guatemala", foto: spa, resultado: "Agenda llena de jueves a sábado", plazo: "Dos meses después del taller de WhatsApp", cita: "Dejé de contestar solo el precio. Ahora pregunto, ofrezco horario y pido anticipo." },
  { nombre: "Andrea Soto", negocio: "Maquillista en Quetzaltenango", foto: graduada, resultado: "Primer curso propio con 12 alumnas", plazo: "Tras tres sesiones de marca personal", cita: "Tenía años enseñando gratis a mis amigas. Me faltaba ponerle nombre, fecha y precio." },
];

export const PREGUNTAS = [
  { p: "¿Cómo pago?", r: "Por transferencia a Banco Industrial o BAC, o con un link de VisaCuotas en 3 o 6 cuotas. Tu espacio queda apartado y lo confirmo cuando entra el pago." },
  { p: "¿Puedo cambiar mi horario?", r: "Sí, con 24 horas de anticipación y sin costo. Me escribes por WhatsApp y te muevo a otro espacio libre." },
  { p: "¿Das factura?", r: "Sí, factura electrónica FEL. Solo mándame tu NIT después de reservar." },
  { p: "¿Sirve si todavía no vendo?", r: "El diagnóstico sí, siempre que ya tengas decidido qué vas a ofrecer. La mentoría mensual la recomiendo cuando ya hay ventas que ordenar." },
  { p: "¿Dónde son las sesiones presenciales?", r: "En una sala de trabajo en zona 10. La dirección exacta y las indicaciones de parqueo van en tu confirmación." },
];

export const NOMBRES_CLIENTAS = ["Mariela Torres", "Daniela Ortiz", "Paola Méndez", "Sofía Castillo", "Gabriela Ruano", "Ana Lucía Pineda", "Rocío Estrada", "Melissa Chacón", "Fernanda Aguilar", "Wendy Morales", "Claudia Recinos", "Jimena Solares", "Vivian Marroquín", "Heidy López", "Alejandra Cifuentes", "Karen Juárez", "Mónica Sandoval", "Brenda Alvarado", "Silvia Cordón", "Natalia Herrera", "Lourdes Samayoa", "Evelyn Pac", "Marta Julia Ríos", "Diana Escobar"];
