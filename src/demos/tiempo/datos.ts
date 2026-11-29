import fotoAntigua from "@/assets/demo-hotel/arco.jpg";
import logoBac from "@/assets/demo-tiempo/bancos/bac-credomatic.svg";
import logoBi from "@/assets/demo-tiempo/bancos/banco-industrial.png";
import logoGyt from "@/assets/demo-tiempo/bancos/gyt-continental.png";
import logoPromerica from "@/assets/demo-tiempo/bancos/promerica.png";

export type Nivel = "Silver" | "Gold" | "Platinum";
export type ResortId =
  | "atitlan"
  | "monterrico"
  | "antigua"
  | "peten"
  | "riodulce"
  | "costadelsol"
  | "tunco"
  | "roatan"
  | "tamarindo"
  | "sanjuan";
export type Pais = "Guatemala" | "El Salvador" | "Honduras" | "Costa Rica" | "Nicaragua";

export type Resort = {
  id: ResortId;
  nombre: string;
  nombreCorto: string;
  pais: Pais;
  codigo: "GT" | "SV" | "HN" | "CR" | "NI";
  afiliacion: "Propio" | "Asociado";
  subtitulo: string;
  capacidad: string;
  puntosMin: number;
  puntosMax: number;
  foto: string;
  llegada: string;
  traslados: string[];
};

export type Villa = { nombre: string; resortId: ResortId; huespedes: number; bloqueada: boolean; premium: boolean };

export type Persona = { id: string; nombre: string; parentesco: string; edad: number; documento: string };

export type EstadoEstadia = "confirmada" | "checkin" | "transito" | "checkout";

export type Estadia = {
  id: string;
  socioId: string;
  resortId: ResortId;
  villa: string;
  entrada: string;
  salida: string;
  reservadaEl: string;
  puntos: number;
  estado: EstadoEstadia;
  huespedes: Persona[];
  esInvitado?: boolean;
  horaSalida?: string;
  traslado?: string;
  recepcionConfirmada?: boolean;
};

export type Movimiento = { id: string; fecha: string; concepto: string; puntos: number; esTraslado?: boolean };

export type Cuota = { anio: number; estado: "pendiente" | "verificacion" | "pagada" };

export type Inscripcion =
  | { modalidad: "contado"; moneda: "USD" | "GTQ" }
  | { modalidad: "cuotas"; marca: MarcaCuotas; banco: string; meses: number };

export type Socio = {
  id: string;
  contrato: string;
  familia: string;
  nivel: Nivel;
  desde: number;
  cuota: Cuota;
  restringido: boolean;
  telefono: string;
  correo: string;
  direccion: string;
  ciudad: string;
  pais: string;
  facturacion: { nit: string; razonSocial: string; direccion: string };
  emergencia: { nombre: string; parentesco: string; telefono: string };
  grupo: Persona[];
  movimientos: Movimiento[];
  puntosVencen: string;
  inscripcion?: Inscripcion;
};

export type Moneda = "USD" | "GTQ";
export type ModoPago = "puntos" | "dinero" | "mixto";
export type MedioDinero = "tarjeta" | "cuotas" | "efectivo";

export type DatosSolicitud =
  | { tipo: "fecha"; estadiaId: string; entrada: string; salida: string }
  | { tipo: "upgrade"; estadiaId: string; villa: string }
  | { tipo: "huesped"; estadiaId: string; persona: Persona }
  | { tipo: "transporte"; estadiaId: string; servicio: string; hora: string }
  | { tipo: "pase"; estadiaId: string; invitado: string; documento: string; edad: number }
  | { tipo: "recarga"; puntos: number; moneda: Moneda; metodo: string; referencia: string }
  | { tipo: "pago"; anio: number; banco: string; boleta: string }
  | { tipo: "efectivo"; estadiaId: string; pagoId: string };

export type TipoSolicitud = DatosSolicitud["tipo"];

export type Solicitud = DatosSolicitud & {
  id: string;
  socioId: string;
  creada: string;
  estado: "pendiente" | "aprobada" | "rechazada";
};

export type Pago = {
  id: string;
  socioId: string;
  estadiaId?: string;
  concepto: string;
  moneda: Moneda;
  usd: number;
  q: number;
  metodo: string;
  estado: "pagado" | "pendiente" | "anulado";
  puntosGanados: number;
  fecha: string;
};

export type Cobro = {
  id: string;
  socioId: string;
  anio: number;
  usd: number;
  q: number;
  metodo: string;
  referencia: string;
  fecha: string;
};

export type Cupon = { id: string; socioId: string; beneficioId: string; fecha: string };

export type MarcaCuotas = "VisaCuotas" | "MasterCuotas";

export type Busqueda = { pais: Pais | "Todos"; entrada: string; salida: string; pago: ModoPago };

export const BUSQUEDA_INICIAL: Busqueda = { pais: "Todos", entrada: "2026-12-11", salida: "2026-12-14", pago: "puntos" };

export const MODOS_PAGO: { id: ModoPago; texto: string; detalle: string }[] = [
  { id: "puntos", texto: "100% con puntos", detalle: "Se descuentan de su billetera" },
  { id: "dinero", texto: "Tarjeta o efectivo", detalle: "Guarda sus puntos y gana más" },
  { id: "mixto", texto: "Puntos + diferencia", detalle: "Complete las noches que le faltan" },
];

export const MEDIOS_DINERO: { id: MedioDinero; texto: string }[] = [
  { id: "tarjeta", texto: "Tarjeta" },
  { id: "cuotas", texto: "VisaCuotas / MasterCuotas" },
  { id: "efectivo", texto: "Efectivo en sala" },
];

export const USD_POR_PUNTO = 0.1;
export const QUETZALES_POR_DOLAR = 7.85;
export const PUNTOS_POR_DOLAR = 2;

export const PAQUETES_PUNTOS = [
  { puntos: 2500, usd: 275 },
  { puntos: 5000, usd: 525 },
  { puntos: 10000, usd: 990 },
];

export const COSTO_UPGRADE_POR_NOCHE = { premium: 600, amplia: 350 };

export const HOY = "2026-11-28";
export const ULTIMA_FECHA_RESERVABLE = "2027-11-27";
export const HORA_ENTRADA = "15:00";
export const HORA_SALIDA = "11:00";
export const PUNTOS_BIENVENIDA = 3000;
export const MAXIMO_BENEFICIARIOS_ALTA = 3;

export const METODOS_PAGO = [
  "Banco Industrial (BI)",
  "BAC Credomatic",
  "Banrural",
  "G&T Continental",
  "Banco Promerica",
  "Visanet",
  "NeoNet",
];

export const BANCOS_ALIADOS = [
  { nombre: "Banco Industrial", logo: logoBi, ancho: 168, alto: 68, franja: "#003462" },
  { nombre: "BAC Credomatic", logo: logoBac, ancho: 180, alto: 59, franja: "#c8102e" },
  { nombre: "G&T Continental", logo: logoGyt, ancho: 160, alto: 68, franja: "#2557a0" },
  { nombre: "Promerica", logo: logoPromerica, ancho: 232, alto: 49, franja: "#1b6b37" },
];
export const BANCOS_CUOTAS = BANCOS_ALIADOS.map((b) => b.nombre);
export const MARCAS_CUOTAS: MarcaCuotas[] = ["VisaCuotas", "MasterCuotas"];
export const PLAZOS_CUOTAS = [3, 6, 10, 12, 18];

export const PARENTESCOS = ["Cónyuge", "Hijo o hija", "Padre o madre", "Hermano o hermana", "Invitado frecuente"];

export const PAISES: Pais[] = ["Guatemala", "El Salvador", "Honduras", "Costa Rica", "Nicaragua"];
export const PAISES_RESIDENCIA = [...PAISES, "México", "Estados Unidos"];

export const RESORTS: Resort[] = [
  {
    id: "atitlan",
    nombre: "Lago de Atitlán",
    nombreCorto: "Atitlán",
    pais: "Guatemala",
    codigo: "GT",
    afiliacion: "Propio",
    subtitulo: "Panajachel, Sololá",
    capacidad: "2–6 huéspedes",
    puntosMin: 8000,
    puntosMax: 14000,
    foto: "https://images.unsplash.com/photo-1705970867001-9011e90ecb92?w=900&q=80&fit=crop",
    llegada: "Preséntese en el muelle de Panajachel, Sololá. La recepción atiende hasta las 20:00; si llega después, avise al club.",
    traslados: ["Lancha desde el muelle de Panajachel", "Lancha desde Santiago Atitlán", "Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "monterrico",
    nombre: "Monterrico Beach Villas",
    nombreCorto: "Monterrico",
    pais: "Guatemala",
    codigo: "GT",
    afiliacion: "Propio",
    subtitulo: "Taxisco, Santa Rosa",
    capacidad: "2–6 huéspedes",
    puntosMin: 6000,
    puntosMax: 10000,
    foto: "https://images.unsplash.com/photo-1640264719301-870d8f670ebb?w=900&q=80&fit=crop",
    llegada: "Ingrese por la calle principal de Monterrico, Taxisco. Presente su pase en la garita junto con su DPI.",
    traslados: ["Lancha desde La Avellana", "Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "antigua",
    nombre: "Antigua Boutique Suites",
    nombreCorto: "Antigua",
    pais: "Guatemala",
    codigo: "GT",
    afiliacion: "Propio",
    subtitulo: "Antigua Guatemala, Sacatepéquez",
    capacidad: "2–4 huéspedes",
    puntosMin: 5000,
    puntosMax: 8000,
    foto: fotoAntigua,
    llegada: "Recepción en el centro de Antigua Guatemala. Hay parqueo para un vehículo por suite.",
    traslados: ["Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "peten",
    nombre: "Petén Jungle & Lake Lodge",
    nombreCorto: "Petén",
    pais: "Guatemala",
    codigo: "GT",
    afiliacion: "Asociado",
    subtitulo: "Flores, Petén",
    capacidad: "2–6 huéspedes",
    puntosMin: 7000,
    puntosMax: 12000,
    foto: "https://images.unsplash.com/photo-1769565979248-3fd0135049c1?w=900&q=80&fit=crop",
    llegada: "Recepción a orillas del lago Petén Itzá, a 10 minutos del aeropuerto Mundo Maya. Lleve repelente y calzado cerrado.",
    traslados: ["Traslado desde Aeropuerto Mundo Maya", "Transporte a Tikal"],
  },
  {
    id: "riodulce",
    nombre: "Río Dulce Marina Resort",
    nombreCorto: "Río Dulce",
    pais: "Guatemala",
    codigo: "GT",
    afiliacion: "Asociado",
    subtitulo: "Livingston, Izabal",
    capacidad: "2–6 huéspedes",
    puntosMin: 6500,
    puntosMax: 11000,
    foto: "https://images.unsplash.com/photo-1641581006723-cbb37e20bd6e?w=900&q=80&fit=crop",
    llegada: "Preséntese en la marina junto al puente de Río Dulce. La última lancha sale a las 18:00.",
    traslados: ["Lancha desde la marina de Río Dulce", "Lancha a Livingston", "Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "costadelsol",
    nombre: "Costa del Sol Oceanfront",
    nombreCorto: "Costa del Sol",
    pais: "El Salvador",
    codigo: "SV",
    afiliacion: "Propio",
    subtitulo: "San Luis La Herradura, La Paz",
    capacidad: "2–6 huéspedes",
    puntosMin: 6500,
    puntosMax: 11000,
    foto: "https://images.unsplash.com/photo-1717938137671-4b2f46e1e63f?w=900&q=80&fit=crop",
    llegada: "Lleve DPI o pasaporte. La recepción está sobre el bulevar Costa del Sol, a 40 minutos del aeropuerto de El Salvador.",
    traslados: ["Traslado desde Aeropuerto Monseñor Romero", "Lancha por el Estero de Jaltepeque"],
  },
  {
    id: "tunco",
    nombre: "El Tunco Surf & Cliff Villas",
    nombreCorto: "El Tunco",
    pais: "El Salvador",
    codigo: "SV",
    afiliacion: "Asociado",
    subtitulo: "Tamanique, La Libertad",
    capacidad: "2–6 huéspedes",
    puntosMin: 7000,
    puntosMax: 12000,
    foto: "https://images.unsplash.com/photo-1626663082623-daed65c06061?w=900&q=80&fit=crop",
    llegada: "Recepción en la calle principal de playa El Tunco. El parqueo para socios está a un costado.",
    traslados: ["Traslado desde Aeropuerto Monseñor Romero", "Traslado desde San Salvador"],
  },
  {
    id: "roatan",
    nombre: "Roatán Coral Bay",
    nombreCorto: "Roatán",
    pais: "Honduras",
    codigo: "HN",
    afiliacion: "Propio",
    subtitulo: "West Bay, Islas de la Bahía",
    capacidad: "2–6 huéspedes",
    puntosMin: 12000,
    puntosMax: 20000,
    foto: "https://images.unsplash.com/photo-1600273970168-c3db62dcf905?w=900&q=80&fit=crop",
    llegada: "Lleve pasaporte o DPI vigente. La recepción está en West Bay, a 25 minutos del aeropuerto.",
    traslados: ["Traslado desde Aeropuerto Juan Manuel Gálvez", "Lancha de West End a West Bay"],
  },
  {
    id: "tamarindo",
    nombre: "Tamarindo Pacific Club",
    nombreCorto: "Tamarindo",
    pais: "Costa Rica",
    codigo: "CR",
    afiliacion: "Asociado",
    subtitulo: "Santa Cruz, Guanacaste",
    capacidad: "2–6 huéspedes",
    puntosMin: 13000,
    puntosMax: 21000,
    foto: "https://images.unsplash.com/photo-1778171452031-d376d736fae5?w=900&q=80&fit=crop",
    llegada: "Lleve pasaporte vigente. La recepción está a cinco minutos a pie de playa Tamarindo.",
    traslados: ["Traslado desde Aeropuerto de Liberia", "Traslado desde Aeropuerto de Tamarindo"],
  },
  {
    id: "sanjuan",
    nombre: "San Juan del Sur Bay",
    nombreCorto: "San Juan del Sur",
    pais: "Nicaragua",
    codigo: "NI",
    afiliacion: "Asociado",
    subtitulo: "San Juan del Sur, Rivas",
    capacidad: "2–6 huéspedes",
    puntosMin: 8000,
    puntosMax: 14000,
    foto: "https://images.unsplash.com/photo-1648878077157-661c11bbe371?w=900&q=80&fit=crop",
    llegada: "Lleve pasaporte vigente. La recepción está frente a la bahía, sobre el paseo marítimo.",
    traslados: ["Traslado desde Aeropuerto de Managua", "Traslado desde la frontera Peñas Blancas"],
  },
];

export const SEDES_ATENCION = [
  {
    nombre: "Lounge Eskala Roosevelt",
    direccion: "C.C. Eskala Roosevelt, Calzada Roosevelt",
    horario: "Lunes a domingo, 10:00 a 19:00",
    servicios: "Asesoría de membresías, carnés y pagos de mantenimiento",
    telefono: "+502 2300 4410",
    mapa: "Eskala Roosevelt, Calzada Roosevelt, Guatemala",
  },
  {
    nombre: "Oficina Zona 10",
    direccion: "Zona 10, Ciudad de Guatemala",
    horario: "Lunes a viernes, 8:30 a 17:30",
    servicios: "Contratos, cambios de titular, herencias y cobros",
    telefono: "+502 2300 4420",
    mapa: "Zona 10, Ciudad de Guatemala",
  },
  {
    nombre: "Casa Club Antigua",
    direccion: "Centro de Antigua Guatemala",
    horario: "Miércoles a domingo, 9:00 a 18:00",
    servicios: "Sala de socios, reservas asistidas y entrega de cupones",
    telefono: "+502 7800 4430",
    mapa: "Parque Central, Antigua Guatemala",
  },
];

export const MEMBRESIAS = [
  {
    nombre: "Silver" as Nivel,
    pts: 10000,
    usd: 890,
    usdRegular: 1090,
    q: 6980,
    mantenimientoUSD: 350,
    mantenimientoQ: 2745,
    pasesSinCosto: 0,
    destacada: false,
    beneficios: [
      "10,000 puntos anuales",
      "Acceso a 10 destinos en 5 países",
      "Semana fija o fraccionada",
      "Transferencia de puntos a familiares",
      "Traslado de puntos al siguiente año (1 vez)",
    ],
  },
  {
    nombre: "Gold" as Nivel,
    pts: 20000,
    usd: 1650,
    usdRegular: 1990,
    q: 12950,
    mantenimientoUSD: 580,
    mantenimientoQ: 4550,
    pasesSinCosto: 2,
    destacada: true,
    beneficios: [
      "20,000 puntos anuales",
      "Intercambio internacional RCI",
      "Prioridad en temporada alta",
      "2 pases de invitado sin costo al año",
      "Traslado en lancha incluido en Atitlán",
      "Transferencia inter-anual ilimitada",
    ],
  },
  {
    nombre: "Platinum" as Nivel,
    pts: 35000,
    usd: 2800,
    usdRegular: 3390,
    q: 21980,
    mantenimientoUSD: 950,
    mantenimientoQ: 7450,
    pasesSinCosto: 2,
    destacada: false,
    beneficios: [
      "35,000 puntos anuales",
      "Intercambio internacional RCI",
      "2 pases de invitado sin costo al año",
      "Acceso a villas Premium",
      "Traslado de aeropuerto incluido",
      "Gestor de cuenta dedicado",
      "Garantía de semana en temporada alta",
    ],
  },
];

export type CategoriaAliado =
  | "Restaurantes y Gastronomía"
  | "Cafés, Heladerías y Bebidas"
  | "Aerolíneas Regionales"
  | "Renta de Autos y Traslados"
  | "Parques y Experiencias";

export const QUETZALES_POR_PUNTO_EN_COMERCIOS = 10;

export const ALIADOS: { categoria: CategoriaAliado; ventaja: string; marcas: string[] }[] = [
  {
    categoria: "Restaurantes y Gastronomía",
    ventaja: "15% de descuento en la cuenta o una cena para dos canjeable con puntos.",
    marcas: ["Hacienda Real", "Kloster", "Saúl Bistro", "Tamarindos Antigua"],
  },
  {
    categoria: "Cafés, Heladerías y Bebidas",
    ventaja: "Bebida o postre de cortesía y 2×1 al mostrar su pase QR.",
    marcas: ["Café Barista", "El Cafetalito", "Helados Sarita", "Cervecería 14"],
  },
  {
    categoria: "Aerolíneas Regionales",
    ventaja: "Tarifa preferencial a Roatán, Flores, San Salvador y Costa Rica.",
    marcas: ["TAG Airlines", "Avianca", "CM Airlines"],
  },
  {
    categoria: "Renta de Autos y Traslados",
    ventaja: "Hasta 25% de descuento y conductor adicional incluido.",
    marcas: ["Budget", "Avis", "Alamo"],
  },
  {
    categoria: "Parques y Experiencias",
    ventaja: "Pases familiares canjeables con sus puntos.",
    marcas: ["Irtra / Xetulul", "Hobbitenango", "Reserva Natural Atitlán"],
  },
];

export type Beneficio = {
  id: string;
  titulo: string;
  aliado: string;
  categoria: CategoriaAliado | "En su resort";
  puntos: number;
  detalle: string;
};

export const BENEFICIOS: Beneficio[] = [
  {
    id: "cena",
    titulo: "Cena para 2 personas",
    aliado: "Hacienda Real",
    categoria: "Restaurantes y Gastronomía",
    puntos: 1200,
    detalle: "Entrada, plato fuerte, postre y bebida para dos.",
  },
  {
    id: "cafe",
    titulo: "Café y postre de cortesía",
    aliado: "Café Barista",
    categoria: "Cafés, Heladerías y Bebidas",
    puntos: 0,
    detalle: "Un postre sin costo al pedir su bebida y mostrar el carné.",
  },
  {
    id: "cerveza",
    titulo: "2×1 en cerveza artesanal",
    aliado: "Cervecería 14",
    categoria: "Cafés, Heladerías y Bebidas",
    puntos: 0,
    detalle: "Válido para mayores de edad presentando el pase QR.",
  },
  {
    id: "lancha",
    titulo: "Tour privado en lancha en Atitlán",
    aliado: "Muelle de Panajachel",
    categoria: "En su resort",
    puntos: 1800,
    detalle: "Tres horas para su grupo con parada en San Juan y Santiago.",
  },
  {
    id: "upgrade",
    titulo: "Upgrade a Villa Frente al Mar",
    aliado: "Resorts de playa Coralis",
    categoria: "En su resort",
    puntos: 2500,
    detalle: "Cupón para mejorar su villa en destinos de playa, según disponibilidad.",
  },
  {
    id: "xetulul",
    titulo: "Pase familiar a Xetulul",
    aliado: "Irtra / Xetulul",
    categoria: "Parques y Experiencias",
    puntos: 900,
    detalle: "Cuatro entradas para un día de parque en Retalhuleu.",
  },
  {
    id: "hobbitenango",
    titulo: "Entrada familiar a Hobbitenango",
    aliado: "Hobbitenango",
    categoria: "Parques y Experiencias",
    puntos: 700,
    detalle: "Ingreso para cuatro personas con acceso a los miradores.",
  },
  {
    id: "auto",
    titulo: "25% en renta de vehículo",
    aliado: "Budget",
    categoria: "Renta de Autos y Traslados",
    puntos: 0,
    detalle: "Con conductor adicional incluido al presentar su carné.",
  },
  {
    id: "vuelo",
    titulo: "Tarifa preferencial en vuelos",
    aliado: "TAG Airlines",
    categoria: "Aerolíneas Regionales",
    puntos: 0,
    detalle: "Rutas regionales para las personas de su grupo autorizado.",
  },
];
