import graduada from "@/assets/demo-cosmeticos/graduada-2.jpg";
import mesa from "@/assets/demo-fundadora/mentoria.jpg";
import salon from "@/assets/demo-fundadora/salon.jpg";
import spa from "@/assets/demo-fundadora/spa.jpg";

const unsplash = (id: string, ancho: number) => `https://images.unsplash.com/photo-${id}?w=${ancho}&q=80&auto=format&fit=crop`;

export const FOTOS = {
  retrato: unsplash("1684262855358-88f296a2cfc2", 1100),
  perfil: unsplash("1684262855355-7e3ff866e6a6", 900),
  avatar: unsplash("1684262855355-7e3ff866e6a6", 200),
  mesa,
};

export type OfertaId = "diagnostico" | "advisory" | "taller" | "kit";
export type Tipo = "sesion" | "taller" | "kit";
export type Modalidad = "Videollamada" | "Presencial en zona 10";

export type Oferta = {
  id: OfertaId;
  tipo: Tipo;
  nombre: string;
  corto: string;
  precio: number;
  formato: string;
  paraQuien: string;
  incluye: string[];
  accion: string;
};

export const OFERTAS: Oferta[] = [
  { id: "diagnostico", tipo: "sesion", nombre: "Sesión de Diagnóstico Directivo", corto: "Diagnóstico Directivo", precio: 850, formato: "90 minutos, 1 a 1", paraQuien: "Para la fundadora que sigue resolviendo todo en persona y necesita saber qué soltar primero.", incluye: ["Auditoría de rentabilidad", "Cuello de botella operativo", "Plan de 90 días por escrito"], accion: "Agendar diagnóstico" },
  { id: "advisory", tipo: "sesion", nombre: "Programa Advisory Trimestral", corto: "Advisory Trimestral", precio: 4500, formato: "3 meses, sesiones quincenales", paraQuien: "Para CEOs que ya tienen equipo y necesitan que la empresa funcione sin su presencia diaria.", incluye: ["Estructura de gerencias", "Tablero de KPIs", "Proyección de flujo de caja"], accion: "Agendar primera sesión" },
  { id: "taller", tipo: "taller", nombre: "Taller Presencial Finanzas y Gobierno para Fundadoras", corto: "Taller Finanzas y Gobierno", precio: 650, formato: "Hotel Westin Camino Real, zona 10", paraQuien: "Para dueñas que quieren leer sus números y armar su primer consejo asesor.", incluye: ["Media jornada de trabajo", "Material impreso", "Café y refacción"], accion: "Apartar mi cupo" },
  { id: "kit", tipo: "kit", nombre: "Kit Ejecutivo: libro y planner trimestral", corto: "Kit Ejecutivo", precio: 380, formato: "Envío a toda Guatemala", paraQuien: "Para quien quiere empezar a ordenar su semana de dirección desde su escritorio.", incluye: ["Libro Dirigir sin apagar fuegos", "Planner trimestral físico", "Envío a domicilio"], accion: "Comprar el kit" },
];

export const oferta = (id: OfertaId) => OFERTAS.find((o) => o.id === id)!;

export const CUPOS_TALLER = 18;
export const HORAS = ["08:00", "10:00", "14:30", "16:30"];

export const LOGROS = [
  ["+12", "años dirigiendo operaciones en Centroamérica"],
  ["+180", "empresarias mentorizadas"],
  ["2", "empresas fundadas en Guatemala"],
];

export const ROLES = [
  { cargo: "Fundadora de dos empresas", texto: "Una operadora logística y una firma de formación directiva, ambas con gerencia propia." },
  { cargo: "Consejera de directorios", texto: "Participo en consejos de empresas familiares que están ordenando su relevo y sus finanzas." },
  { cargo: "Conferencista regional", texto: "Gremiales, cámaras y convenciones en Guatemala, El Salvador y Costa Rica." },
  { cargo: "Mentora de empresarias", texto: "El paso de autoempleada a directora general, con números y estructura." },
];

export const CASOS = [
  { nombre: "María Renée Arriola", empresa: "Cadena de salones, Guatemala y Mixco", foto: salon, antes: "Atendía clientas seis días a la semana", despues: "Tres sedes con administradora y ella en dirección", oferta: "advisory" as OfertaId },
  { nombre: "Lucía Barrios", empresa: "Spa en Antigua Guatemala", foto: spa, antes: "Margen de 9% sin saber por qué", despues: "Margen de 21% en cinco meses", oferta: "diagnostico" as OfertaId },
  { nombre: "Andrea Soto", empresa: "Academia en Quetzaltenango", foto: graduada, antes: "Ingresos que dependían de sus clases", despues: "Dos instructoras y matrícula abierta todo el año", oferta: "taller" as OfertaId },
];

export const DEPARTAMENTOS = ["Guatemala", "Sacatepéquez", "Quetzaltenango", "Escuintla", "Chimaltenango", "Alta Verapaz", "Huehuetenango", "Izabal", "Petén", "Otro departamento"];
