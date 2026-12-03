import desayuno from "@/assets/demo-hotel/desayuno.jpg";
import doble from "@/assets/demo-hotel/doble.jpg";
import estandar from "@/assets/demo-hotel/estandar.jpg";
import jardin from "@/assets/demo-hotel/jardin.jpg";
import jardinKing from "@/assets/demo-hotel/jardin-king.jpg";
import junior from "@/assets/demo-hotel/junior.jpg";
import master from "@/assets/demo-hotel/master.jpg";
import portada from "@/assets/demo-hotel/portada.jpg";
import corredor from "@/assets/demo-hotel/corredor.jpg";
import arco from "@/assets/demo-hotel/arco.jpg";
import volcan from "@/assets/demo-hotel/volcan.jpg";

export const FOTOS = { arco, corredor, desayuno, jardin, portada, volcan };

export const HOTEL = "Casa Añil Boutique Hotel";
export const HORA_ENTRADA = "15:00";
export const HORA_SALIDA = "12:00";
export const QUETZALES_POR_DOLAR = 7.75;
export const MAX_NOCHES = 30;

export type TipoId = "patio" | "doble" | "jardin" | "volcan" | "terraza";

export type TipoHabitacion = {
  id: TipoId;
  nombre: string;
  tarifa: number;
  personas: number;
  metros: number;
  cama: string;
  resumen: string;
  amenidades: string[];
  foto: string;
  alt: string;
};

export const TIPOS: TipoHabitacion[] = [
  {
    id: "patio",
    nombre: "Habitación Patio Colonial",
    tarifa: 865,
    personas: 2,
    metros: 24,
    cama: "1 cama matrimonial",
    resumen: "Muros gruesos, cama de pilares y puerta al patio de la fuente.",
    amenidades: ["Agua embotellada", "Caja de seguridad", "Ducha de lluvia"],
    foto: estandar,
    alt: "Habitación con cama de pilares de madera, cómoda antigua y lámpara encendida",
  },
  {
    id: "doble",
    nombre: "Habitación Colonial Doble",
    tarifa: 980,
    personas: 3,
    metros: 28,
    cama: "2 camas semimatrimoniales",
    resumen: "Cabeceras de madera torneada y espacio para viajar acompañado.",
    amenidades: ["Ropero amplio", "Escritorio", "Televisor"],
    foto: doble,
    alt: "Dos camas con cabeceras de madera torneada y colchas grises",
  },
  {
    id: "jardin",
    nombre: "Habitación Jardín King",
    tarifa: 1125,
    personas: 2,
    metros: 30,
    cama: "1 cama king",
    resumen: "Un ventanal completo hacia las plantas del jardín interior.",
    amenidades: ["Vista al jardín", "Cafetera de café antigüeño", "Batas de baño"],
    foto: jardinKing,
    alt: "Cama king junto a un ventanal con plantas tropicales",
  },
  {
    id: "volcan",
    nombre: "Suite Volcán de Agua",
    tarifa: 1580,
    personas: 3,
    metros: 42,
    cama: "1 cama king y 1 diván",
    resumen: "Luz de la mañana, sala de descanso y ventanas orientadas al volcán.",
    amenidades: ["Orientada al Volcán de Agua", "Sala de descanso", "Frigobar"],
    foto: junior,
    alt: "Suite luminosa con zócalo de madera, diván claro y dos ventanas altas",
  },
  {
    id: "terraza",
    nombre: "Master Suite Terraza",
    tarifa: 2240,
    personas: 4,
    metros: 58,
    cama: "1 cama king y 1 sofá cama",
    resumen: "La más reservada de la casa, con sala propia y terraza privada.",
    amenidades: ["Terraza privada", "Sala independiente", "Frigobar y cafetera"],
    foto: master,
    alt: "Sala de la suite con sillones y puertas de vidrio hacia la terraza",
  },
];

export const tipoDe = (id: TipoId) => TIPOS.find((t) => t.id === id)!;

export const CUARTOS: { numero: string; tipo: TipoId }[] = [
  { numero: "101", tipo: "patio" },
  { numero: "102", tipo: "patio" },
  { numero: "103", tipo: "patio" },
  { numero: "104", tipo: "patio" },
  { numero: "105", tipo: "doble" },
  { numero: "106", tipo: "doble" },
  { numero: "107", tipo: "doble" },
  { numero: "201", tipo: "jardin" },
  { numero: "202", tipo: "jardin" },
  { numero: "203", tipo: "jardin" },
  { numero: "204", tipo: "volcan" },
  { numero: "205", tipo: "volcan" },
  { numero: "301", tipo: "terraza" },
  { numero: "302", tipo: "terraza" },
];

export const tipoDeCuarto = (numero: string) => tipoDe(CUARTOS.find((c) => c.numero === numero)!.tipo);

export type ExtraId = "traslado" | "desayuno" | "cena";

export const EXTRAS: { id: ExtraId; nombre: string; detalle: string; precio: number; cobro: "reserva" | "persona-noche"; unidad: string }[] = [
  { id: "traslado", nombre: "Traslado desde Aeropuerto La Aurora", detalle: "Le esperamos en la salida de llegadas y le traemos hasta la puerta.", precio: 375, cobro: "reserva", unidad: "por trayecto" },
  { id: "desayuno", nombre: "Desayuno en terraza", detalle: "Fruta de temporada, huevos al gusto, frijoles, plátano y café de Antigua.", precio: 135, cobro: "persona-noche", unidad: "por persona y noche" },
  { id: "cena", nombre: "Cena a la luz de velas en el patio", detalle: "Tres tiempos para dos personas junto a la fuente.", precio: 640, cobro: "reserva", unidad: "por pareja" },
];

export const FORMAS_DE_PAGO = ["Tarjeta al llegar (Visanet o NeoNet)", "Transferencia a Banco Industrial", "Transferencia a BAC Credomatic"];

export type EstadoCuarto = "disponible" | "ocupada" | "limpieza" | "mantenimiento";

export const ESTADOS_CUARTO: { id: EstadoCuarto; nombre: string }[] = [
  { id: "disponible", nombre: "Disponible" },
  { id: "ocupada", nombre: "Ocupada" },
  { id: "limpieza", nombre: "En limpieza" },
  { id: "mantenimiento", nombre: "Mantenimiento" },
];

export const nombreEstadoCuarto = (id: EstadoCuarto) => ESTADOS_CUARTO.find((e) => e.id === id)!.nombre;

export type EstadoReserva = "nueva" | "confirmada" | "hospedada" | "finalizada" | "cancelada";

export const NOMBRE_ESTADO_RESERVA: Record<EstadoReserva, string> = {
  nueva: "Por confirmar",
  confirmada: "Confirmada",
  hospedada: "En casa",
  finalizada: "Salida hecha",
  cancelada: "Cancelada",
};

export type Documento = "DPI" | "Pasaporte";

export type PreCheckin = { llegada: string; documento: Documento; numero: string; almohada: string; alergias: string; enviado: string };

export const HORAS_LLEGADA = ["Antes de las 15:00", "15:00 a 17:00", "17:00 a 19:00", "19:00 a 22:00", "Después de las 22:00"];
export const ALMOHADAS = ["Suave", "Firme", "De plumas", "Hipoalergénica"];

export type Reserva = {
  codigo: string;
  cuarto: string;
  entrada: string;
  salida: string;
  huespedes: number;
  extras: ExtraId[];
  nombre: string;
  correo: string;
  telefono: string;
  pago: string;
  estado: EstadoReserva;
  creada: string;
  cobrada: string | null;
  preCheckin: PreCheckin | null;
};

export type TipoSolicitud = "room-service" | "limpieza" | "toallas" | "restaurante";
export type EstadoSolicitud = "solicitado" | "en-camino" | "atendido";

export const NOMBRE_SOLICITUD: Record<TipoSolicitud, string> = {
  "room-service": "Room service",
  limpieza: "Limpieza de habitación",
  toallas: "Toallas extra",
  restaurante: "Mesa en el restaurante",
};

export const PASOS_SOLICITUD: { id: EstadoSolicitud; nombre: string }[] = [
  { id: "solicitado", nombre: "Solicitado" },
  { id: "en-camino", nombre: "En camino" },
  { id: "atendido", nombre: "Atendido" },
];

export type Solicitud = { id: string; reserva: string; tipo: TipoSolicitud; detalle: string; estado: EstadoSolicitud; creada: string; actualizada: string };
