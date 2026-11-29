import fotoAtitlan from "@/assets/demo-hotel/volcan.jpg";
import fotoAntigua from "@/assets/demo-hotel/arco.jpg";
import fotoRoatan from "@/assets/demo-tienda/tiempo-2.jpg";
import fotoCostaDelSol from "@/assets/demo-tienda/tiempo-4.jpg";

export type Nivel = "Silver" | "Gold" | "Platinum";
export type ResortId = "atitlan" | "monterrico" | "antigua" | "costadelsol" | "roatan" | "cancun";
export type Pais = "Guatemala" | "El Salvador" | "Honduras" | "México";

export type Resort = {
  id: ResortId;
  nombre: string;
  nombreCorto: string;
  pais: Pais;
  codigo: "GT" | "SV" | "HN" | "MX";
  subtitulo: string;
  capacidad: string;
  puntosMin: number;
  puntosMax: number;
  foto: string;
  llegada: string;
  traslados: string[];
};

export type Villa = { nombre: string; resortId: ResortId; huespedes: number; bloqueada: boolean };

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
  ciudad: string;
  pais: string;
  grupo: Persona[];
  movimientos: Movimiento[];
  puntosVencen: string;
  inscripcion?: Inscripcion;
};

export type TipoCambio = "fecha" | "traslado" | "late";

export type DatosSolicitud =
  | { tipo: "pase"; estadiaId: string; invitado: string; documento: string; edad: number }
  | { tipo: "cambio"; estadiaId: string; cambio: TipoCambio; valor: string }
  | { tipo: "pago"; anio: number; banco: string; boleta: string };

export type Solicitud = DatosSolicitud & {
  id: string;
  socioId: string;
  creada: string;
  estado: "pendiente" | "aprobada" | "rechazada";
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

export type Busqueda = { pais: Pais | "Todos"; entrada: string; salida: string };

export const BUSQUEDA_INICIAL: Busqueda = { pais: "Todos", entrada: "2026-12-11", salida: "2026-12-14" };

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
  "Visanet",
  "NeoNet",
];

export const BANCOS_CUOTAS = ["Banco Industrial", "BAC Credomatic", "G&T Continental"];
export const MARCAS_CUOTAS: MarcaCuotas[] = ["VisaCuotas", "MasterCuotas"];
export const PLAZOS_CUOTAS = [3, 6, 10, 12, 18];

export const PARENTESCOS = ["Cónyuge", "Hijo o hija", "Padre o madre", "Hermano o hermana", "Invitado frecuente"];

export const PAISES: Pais[] = ["Guatemala", "El Salvador", "Honduras", "México"];

export const RESORTS: Resort[] = [
  {
    id: "atitlan",
    nombre: "Lago de Atitlán",
    nombreCorto: "Atitlán",
    pais: "Guatemala",
    codigo: "GT",
    subtitulo: "Villa Volcán · Panajachel",
    capacidad: "2–6 huéspedes",
    puntosMin: 8000,
    puntosMax: 14000,
    foto: fotoAtitlan,
    llegada: "Preséntese en el muelle de Panajachel, Sololá. La recepción atiende hasta las 20:00; si llega después, avise al club.",
    traslados: ["Lancha desde el muelle de Panajachel", "Lancha desde Santiago Atitlán", "Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "monterrico",
    nombre: "Monterrico Beach Villas",
    nombreCorto: "Monterrico",
    pais: "Guatemala",
    codigo: "GT",
    subtitulo: "Playa del Pacífico · Santa Rosa",
    capacidad: "2–4 huéspedes",
    puntosMin: 6000,
    puntosMax: 10000,
    foto: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    llegada: "Ingrese por la calle principal de Monterrico, Taxisco. Presente su pase en la garita junto con su DPI.",
    traslados: ["Lancha desde La Avellana", "Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "antigua",
    nombre: "Antigua Boutique Suites",
    nombreCorto: "Antigua",
    pais: "Guatemala",
    codigo: "GT",
    subtitulo: "Centro Histórico · Sacatepéquez",
    capacidad: "2–4 huéspedes",
    puntosMin: 5000,
    puntosMax: 8000,
    foto: fotoAntigua,
    llegada: "Recepción en el centro de Antigua Guatemala. Hay parqueo para un vehículo por suite.",
    traslados: ["Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "costadelsol",
    nombre: "Costa del Sol Estero",
    nombreCorto: "Costa del Sol",
    pais: "El Salvador",
    codigo: "SV",
    subtitulo: "Playa y estero · La Paz",
    capacidad: "2–6 huéspedes",
    puntosMin: 6500,
    puntosMax: 11000,
    foto: fotoCostaDelSol,
    llegada: "Lleve DPI o pasaporte. La recepción está sobre el bulevar Costa del Sol, a 40 minutos del aeropuerto de El Salvador.",
    traslados: ["Traslado desde Aeropuerto Monseñor Romero", "Lancha por el Estero de Jaltepeque"],
  },
  {
    id: "roatan",
    nombre: "Roatán Coral Bay",
    nombreCorto: "Roatán",
    pais: "Honduras",
    codigo: "HN",
    subtitulo: "West Bay · Islas de la Bahía",
    capacidad: "2–6 huéspedes",
    puntosMin: 12000,
    puntosMax: 20000,
    foto: fotoRoatan,
    llegada: "Lleve pasaporte o DPI vigente. La recepción está en West Bay, a 25 minutos del aeropuerto.",
    traslados: ["Traslado desde Aeropuerto Juan Manuel Gálvez"],
  },
  {
    id: "cancun",
    nombre: "Cancún Riviera",
    nombreCorto: "Cancún",
    pais: "México",
    codigo: "MX",
    subtitulo: "Zona Hotelera · Quintana Roo",
    capacidad: "2–6 huéspedes",
    puntosMin: 15000,
    puntosMax: 25000,
    foto: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80",
    llegada: "Lleve pasaporte vigente. Regístrese en la recepción de la Zona Hotelera con su código de reserva.",
    traslados: ["Traslado desde Aeropuerto de Cancún"],
  },
];

export const SEDES_ATENCION = [
  {
    nombre: "Lounge Eskala Roosevelt",
    direccion: "C.C. Eskala Roosevelt, Calzada Roosevelt",
    horario: "Lunes a domingo, 10:00 a 19:00",
    servicios: "Asesoría de membresías, carnés y pagos de mantenimiento",
  },
  {
    nombre: "Oficina Zona 10",
    direccion: "Zona 10, Ciudad de Guatemala",
    horario: "Lunes a viernes, 8:30 a 17:30",
    servicios: "Contratos, cambios de titular, herencias y cobros",
  },
  {
    nombre: "Casa Club Antigua",
    direccion: "Centro de Antigua Guatemala",
    horario: "Miércoles a domingo, 9:00 a 18:00",
    servicios: "Sala de socios, reservas asistidas y entrega de cupones",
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
      "Acceso a 6 resorts en 4 países",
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

export type CategoriaAliado = "Restaurantes" | "Aerolíneas regionales" | "Renta de autos" | "Parques recreativos";

export const ALIADOS: { categoria: CategoriaAliado; empresas: { nombre: string; ventaja: string }[] }[] = [
  {
    categoria: "Restaurantes",
    empresas: [
      { nombre: "Fogón del Lago", ventaja: "Cena para 2 canjeable con puntos" },
      { nombre: "La Terraza Colonial", ventaja: "15% en consumo con su carné" },
    ],
  },
  {
    categoria: "Aerolíneas regionales",
    empresas: [
      { nombre: "Istmo Air", ventaja: "10% en vuelos a Roatán y Cancún" },
      { nombre: "Vuelos Maya Norte", ventaja: "Equipaje adicional sin cargo" },
    ],
  },
  {
    categoria: "Renta de autos",
    empresas: [
      { nombre: "Ruta Libre Rent a Car", ventaja: "20% en renta de vehículo" },
      { nombre: "Autos del Pacífico", ventaja: "Segundo conductor sin cargo" },
    ],
  },
  {
    categoria: "Parques recreativos",
    empresas: [
      { nombre: "Aventura Cerro Verde", ventaja: "Entrada familiar canjeable" },
      { nombre: "Parque Acuático Las Olas", ventaja: "2 × 1 entre semana" },
    ],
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
    titulo: "Cena para 2 en restaurante aliado",
    aliado: "Fogón del Lago",
    categoria: "Restaurantes",
    puntos: 1200,
    detalle: "Entrada, plato fuerte, postre y bebida para dos personas.",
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
    detalle: "Cambio de villa en Monterrico, Costa del Sol, Roatán o Cancún, según disponibilidad.",
  },
  {
    id: "parque",
    titulo: "Entrada familiar a parque de aventura",
    aliado: "Aventura Cerro Verde",
    categoria: "Parques recreativos",
    puntos: 700,
    detalle: "Cuatro entradas con canopy y senderos incluidos.",
  },
  {
    id: "auto",
    titulo: "20% en renta de vehículo",
    aliado: "Ruta Libre Rent a Car",
    categoria: "Renta de autos",
    puntos: 0,
    detalle: "Válido en tarifa diaria y semanal presentando su carné.",
  },
  {
    id: "vuelo",
    titulo: "10% en vuelos regionales",
    aliado: "Istmo Air",
    categoria: "Aerolíneas regionales",
    puntos: 0,
    detalle: "Rutas desde Guatemala hacia Roatán y Cancún para su grupo autorizado.",
  },
];
