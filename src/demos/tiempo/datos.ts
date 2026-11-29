import fotoAtitlan from "@/assets/demo-hotel/volcan.jpg";
import fotoAntigua from "@/assets/demo-hotel/arco.jpg";
import fotoRoatan from "@/assets/demo-tienda/tiempo-2.jpg";

export type Nivel = "Silver" | "Gold" | "Platinum";
export type ResortId = "atitlan" | "monterrico" | "antigua" | "roatan" | "cancun";

export type Resort = {
  id: ResortId;
  nombre: string;
  nombreCorto: string;
  subtitulo: string;
  capacidad: string;
  puntosMin: number;
  puntosMax: number;
  foto: string;
  temporadas: string[];
  llegada: string;
  traslados: string[];
};

export type Villa = { nombre: string; resortId: ResortId; huespedes: number; bloqueada: boolean };

export type EstadoEstadia = "confirmada" | "checkin" | "checkout";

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
  invitado?: { nombre: string; documento: string };
  horaSalida?: string;
  traslado?: string;
};

export type Movimiento = { id: string; fecha: string; concepto: string; puntos: number; esTraslado?: boolean };

export type Cuota = { anio: number; estado: "pendiente" | "verificacion" | "pagada" };

export type Socio = {
  id: string;
  contrato: string;
  familia: string;
  titular: string;
  nivel: Nivel;
  desde: number;
  cuota: Cuota;
  restringido: boolean;
  beneficiarios: { nombre: string; parentesco: string }[];
  movimientos: Movimiento[];
};

export type TipoCambio = "fecha" | "traslado" | "late";

export type DatosSolicitud =
  | { tipo: "pase"; estadiaId: string; invitado: string; documento: string }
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

export const HOY = "2026-11-28";
export const HORA_ENTRADA = "15:00";
export const HORA_SALIDA = "11:00";

export const METODOS_PAGO = [
  "Banco Industrial (BI)",
  "BAC Credomatic",
  "Banrural",
  "G&T Continental",
  "Visanet",
  "NeoNet",
];

export const RESORTS: Resort[] = [
  {
    id: "atitlan",
    nombre: "Lago de Atitlán",
    nombreCorto: "Atitlán",
    subtitulo: "Villa Volcán · Panajachel",
    capacidad: "2–6 huéspedes",
    puntosMin: 8000,
    puntosMax: 14000,
    foto: fotoAtitlan,
    temporadas: ["Alta", "Media"],
    llegada: "Preséntese en el muelle de Panajachel, Sololá. La recepción atiende hasta las 20:00; si llega después, avise al club.",
    traslados: ["Lancha desde el muelle de Panajachel", "Lancha desde Santiago Atitlán", "Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "monterrico",
    nombre: "Monterrico Beach Villas",
    nombreCorto: "Monterrico",
    subtitulo: "Playa del Pacífico · Santa Rosa",
    capacidad: "2–4 huéspedes",
    puntosMin: 6000,
    puntosMax: 10000,
    foto: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80",
    temporadas: ["Alta", "Media"],
    llegada: "Ingrese por la calle principal de Monterrico, Taxisco. Presente su pase en la garita junto con su DPI.",
    traslados: ["Lancha desde La Avellana", "Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "antigua",
    nombre: "Antigua Boutique Suites",
    nombreCorto: "Antigua",
    subtitulo: "Centro Histórico · Sacatepéquez",
    capacidad: "2–4 huéspedes",
    puntosMin: 5000,
    puntosMax: 8000,
    foto: fotoAntigua,
    temporadas: ["Alta", "Media"],
    llegada: "Recepción en el centro de Antigua Guatemala. Hay parqueo para un vehículo por suite.",
    traslados: ["Traslado desde Aeropuerto La Aurora"],
  },
  {
    id: "roatan",
    nombre: "Roatán Coral Bay",
    nombreCorto: "Roatán",
    subtitulo: "Islas de la Bahía · Honduras",
    capacidad: "2–6 huéspedes",
    puntosMin: 12000,
    puntosMax: 20000,
    foto: fotoRoatan,
    temporadas: ["Alta", "Media"],
    llegada: "Lleve pasaporte o DPI vigente. La recepción está en West Bay, a 25 minutos del aeropuerto.",
    traslados: ["Traslado desde Aeropuerto Juan Manuel Gálvez"],
  },
  {
    id: "cancun",
    nombre: "Cancún Riviera",
    nombreCorto: "Cancún",
    subtitulo: "Zona Hotelera · México",
    capacidad: "2–6 huéspedes",
    puntosMin: 15000,
    puntosMax: 25000,
    foto: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&q=80",
    temporadas: ["Alta", "Media"],
    llegada: "Lleve pasaporte vigente. Regístrese en la recepción de la Zona Hotelera con su código de reserva.",
    traslados: ["Traslado desde Aeropuerto de Cancún"],
  },
];

const villa = (resortId: ResortId, nombre: string, huespedes: number, bloqueada = false): Villa => ({
  resortId,
  nombre,
  huespedes,
  bloqueada,
});

export const VILLAS_INICIALES: Villa[] = [
  villa("atitlan", "Villa Volcán 1", 6),
  villa("atitlan", "Villa Volcán 2", 4),
  villa("atitlan", "Villa Volcán 3", 6),
  villa("atitlan", "Villa Volcán 4", 4),
  villa("atitlan", "Villa Volcán 5", 4),
  villa("atitlan", "Villa Volcán 6", 2),
  villa("monterrico", "Bungalow Pacífico 2", 4),
  villa("monterrico", "Bungalow Pacífico 3", 4),
  villa("monterrico", "Bungalow Pacífico 5", 2),
  villa("monterrico", "Bungalow Pacífico 7", 4),
  villa("monterrico", "Bungalow Pacífico 8", 2),
  villa("antigua", "Suite Colonial A", 2),
  villa("antigua", "Suite Colonial B", 4),
  villa("antigua", "Suite Colonial C", 2),
  villa("antigua", "Suite Colonial D", 4),
  villa("antigua", "Suite Colonial E", 4),
  villa("roatan", "Villa Arrecife 1", 6),
  villa("roatan", "Villa Arrecife 2", 6),
  villa("roatan", "Villa Arrecife 3", 4, true),
];

export const MEMBRESIAS = [
  {
    id: "silver",
    nombre: "Silver" as Nivel,
    pts: 10000,
    usd: 890,
    q: 6980,
    mantenimientoUSD: 350,
    mantenimientoQ: 2745,
    pasesSinCosto: 0,
    beneficios: [
      "10,000 puntos anuales",
      "Acceso a 5 resorts propios",
      "Semana fija o fraccionada",
      "Transferencia de puntos a familiares",
      "Roll-over al siguiente año (1 vez)",
    ],
  },
  {
    id: "gold",
    nombre: "Gold" as Nivel,
    pts: 20000,
    usd: 1650,
    q: 12950,
    mantenimientoUSD: 580,
    mantenimientoQ: 4550,
    pasesSinCosto: 2,
    beneficios: [
      "20,000 puntos anuales",
      "Intercambio internacional RCI",
      "Prioridad en temporada alta",
      "2 pases de invitado sin costo al año",
      "Traslado en lancha incluido en Atitlán",
      "Transferencia inter-anual ilimitada",
    ],
    destacada: true,
  },
  {
    id: "platinum",
    nombre: "Platinum" as Nivel,
    pts: 35000,
    usd: 2800,
    q: 21980,
    mantenimientoUSD: 950,
    mantenimientoQ: 7450,
    pasesSinCosto: 2,
    beneficios: [
      "35,000 puntos anuales",
      "Intercambio internacional RCI",
      "2 pases de invitado sin costo al año",
      "Acceso a resorts Premium",
      "Traslado de aeropuerto incluido",
      "Gestor de cuenta dedicado",
      "Garantía de semana en temporada alta",
    ],
  },
];

const estadia = (
  id: string,
  socioId: string,
  resortId: ResortId,
  nombreVilla: string,
  entrada: string,
  salida: string,
  puntos: number,
  estado: EstadoEstadia,
  reservadaEl: string,
): Estadia => ({ id, socioId, resortId, villa: nombreVilla, entrada, salida, puntos, estado, reservadaEl });

export const ESTADIAS_INICIALES: Estadia[] = [
  estadia("RES-2600-01", "s1", "atitlan", "Villa Volcán 3", "2026-12-04", "2026-12-11", 5500, "confirmada", "2026-09-14"),
  estadia("RES-2600-02", "s3", "atitlan", "Villa Volcán 1", "2026-11-25", "2026-12-02", 9000, "checkin", "2026-08-03"),
  estadia("RES-2600-03", "s2", "antigua", "Suite Colonial B", "2026-11-28", "2026-12-01", 2500, "confirmada", "2026-10-06"),
  estadia("RES-2600-04", "s3", "roatan", "Villa Arrecife 2", "2026-11-26", "2026-12-03", 14000, "checkin", "2026-06-18"),
  {
    ...estadia("INV-2600-05", "s5", "atitlan", "Villa Volcán 2", "2026-11-27", "2026-11-30", 4000, "checkin", "2026-10-22"),
    invitado: { nombre: "Lucía Montúfar Reyes", documento: "3012 45678 0101" },
  },
  estadia("RES-2600-06", "s7", "roatan", "Villa Arrecife 1", "2026-11-29", "2026-12-06", 15000, "confirmada", "2026-07-09"),
  estadia("RES-2600-07", "s5", "monterrico", "Bungalow Pacífico 2", "2026-11-28", "2026-12-05", 7000, "confirmada", "2026-09-30"),
  estadia("RES-2600-08", "s6", "antigua", "Suite Colonial A", "2026-11-26", "2026-11-29", 3000, "checkin", "2026-10-12"),
  estadia("RES-2600-09", "s7", "atitlan", "Villa Volcán 4", "2026-11-24", "2026-12-01", 11000, "checkin", "2026-05-27"),
  estadia("RES-2600-10", "s2", "monterrico", "Bungalow Pacífico 5", "2026-11-27", "2026-11-30", 3000, "checkin", "2026-11-02"),
  estadia("RES-2600-11", "s6", "antigua", "Suite Colonial C", "2026-11-30", "2026-12-04", 3000, "confirmada", "2026-11-08"),
  estadia("RES-2600-12", "s4", "monterrico", "Bungalow Pacífico 7", "2026-11-25", "2026-11-29", 3500, "checkin", "2026-10-01"),
  estadia("RES-2600-13", "s8", "antigua", "Suite Colonial D", "2026-11-22", "2026-11-29", 8000, "checkin", "2026-01-12"),
  estadia("RES-2600-14", "s5", "atitlan", "Villa Volcán 5", "2026-12-01", "2026-12-06", 5000, "confirmada", "2026-10-28"),
  estadia("RES-2600-15", "s1", "antigua", "Suite Colonial E", "2026-12-18", "2026-12-20", 3000, "confirmada", "2026-11-10"),
  estadia("RES-2600-16", "s1", "monterrico", "Bungalow Pacífico 3", "2026-07-10", "2026-07-13", 4000, "checkout", "2026-03-19"),
  estadia("RES-2600-17", "s3", "cancun", "Suite Ocean View 14", "2026-12-20", "2026-12-27", 10000, "confirmada", "2026-04-21"),
];

function movimientosDe(socioId: string, nivel: Nivel): Movimiento[] {
  const anuales = MEMBRESIAS.find((m) => m.nombre === nivel)!.pts;
  return [
    { id: `${socioId}-asignacion`, fecha: "2026-01-02", concepto: "Asignación anual 2026", puntos: anuales },
    ...ESTADIAS_INICIALES.filter((e) => e.socioId === socioId).map((e) => ({
      id: `${socioId}-${e.id}`,
      fecha: e.reservadaEl,
      concepto: `Reserva ${e.villa}`,
      puntos: -e.puntos,
    })),
  ];
}

const socio = (datos: Omit<Socio, "movimientos">): Socio => ({
  ...datos,
  movimientos: movimientosDe(datos.id, datos.nivel),
});

export const SOCIOS_INICIALES: Socio[] = [
  socio({
    id: "s1",
    contrato: "COR-2024-884",
    familia: "Fam. Arzú Castillo",
    titular: "Rodrigo Arzú Mejía",
    nivel: "Gold",
    desde: 2024,
    cuota: { anio: 2027, estado: "pendiente" },
    restringido: false,
    beneficiarios: [
      { nombre: "Rodrigo Arzú Mejía", parentesco: "Titular" },
      { nombre: "María Fernanda Castillo", parentesco: "Cónyuge" },
      { nombre: "Ana Luisa Arzú Castillo", parentesco: "Hija" },
      { nombre: "Diego Arzú Castillo", parentesco: "Hijo" },
    ],
  }),
  socio({
    id: "s2",
    contrato: "COR-2023-912",
    familia: "Fam. Morales Girón",
    titular: "Claudia Girón de Morales",
    nivel: "Silver",
    desde: 2023,
    cuota: { anio: 2026, estado: "pendiente" },
    restringido: false,
    beneficiarios: [
      { nombre: "Claudia Girón de Morales", parentesco: "Titular" },
      { nombre: "Estuardo Morales", parentesco: "Cónyuge" },
    ],
  }),
  socio({
    id: "s3",
    contrato: "COR-2022-731",
    familia: "Fam. Chávez López",
    titular: "Luis Pedro Chávez",
    nivel: "Platinum",
    desde: 2022,
    cuota: { anio: 2027, estado: "pendiente" },
    restringido: false,
    beneficiarios: [
      { nombre: "Luis Pedro Chávez", parentesco: "Titular" },
      { nombre: "Gabriela López", parentesco: "Cónyuge" },
      { nombre: "Sofía Chávez López", parentesco: "Hija" },
    ],
  }),
  socio({
    id: "s4",
    contrato: "COR-2025-1045",
    familia: "Ing. Ramiro Estrada",
    titular: "Ramiro Estrada Solís",
    nivel: "Silver",
    desde: 2025,
    cuota: { anio: 2026, estado: "verificacion" },
    restringido: false,
    beneficiarios: [{ nombre: "Ramiro Estrada Solís", parentesco: "Titular" }],
  }),
  socio({
    id: "s5",
    contrato: "COR-2024-956",
    familia: "Fam. Paz Montúfar",
    titular: "Andrés Paz Aguilar",
    nivel: "Gold",
    desde: 2024,
    cuota: { anio: 2027, estado: "pendiente" },
    restringido: false,
    beneficiarios: [
      { nombre: "Andrés Paz Aguilar", parentesco: "Titular" },
      { nombre: "Regina Montúfar", parentesco: "Cónyuge" },
    ],
  }),
  socio({
    id: "s6",
    contrato: "COR-2023-803",
    familia: "Fam. Herrera Ruiz",
    titular: "Mónica Ruiz de Herrera",
    nivel: "Silver",
    desde: 2023,
    cuota: { anio: 2027, estado: "pendiente" },
    restringido: false,
    beneficiarios: [{ nombre: "Mónica Ruiz de Herrera", parentesco: "Titular" }],
  }),
  socio({
    id: "s7",
    contrato: "COR-2025-1102",
    familia: "Fam. de León Batres",
    titular: "José Carlos de León",
    nivel: "Platinum",
    desde: 2025,
    cuota: { anio: 2027, estado: "pendiente" },
    restringido: false,
    beneficiarios: [
      { nombre: "José Carlos de León", parentesco: "Titular" },
      { nombre: "Paola Batres", parentesco: "Cónyuge" },
    ],
  }),
  socio({
    id: "s8",
    contrato: "COR-2022-688",
    familia: "Fam. Quiñónez Sosa",
    titular: "Héctor Quiñónez",
    nivel: "Gold",
    desde: 2022,
    cuota: { anio: 2026, estado: "pendiente" },
    restringido: true,
    beneficiarios: [{ nombre: "Héctor Quiñónez", parentesco: "Titular" }],
  }),
];

export const SOLICITUDES_INICIALES: Solicitud[] = [
  { id: "SOL-101", socioId: "s4", creada: "2026-11-26", estado: "pendiente", tipo: "pago", anio: 2026, banco: "BAC Credomatic", boleta: "0488213" },
  { id: "SOL-102", socioId: "s3", creada: "2026-11-27", estado: "pendiente", tipo: "cambio", estadiaId: "RES-2600-02", cambio: "late", valor: "13:00" },
  { id: "SOL-103", socioId: "s5", creada: "2026-11-28", estado: "pendiente", tipo: "pase", estadiaId: "RES-2600-14", invitado: "Mariana Paz Aguilar", documento: "2456 78901 0101" },
];

const cobro2026 = (id: string, socioId: string, usd: number, q: number, metodo: string, referencia: string, fecha: string): Cobro => ({
  id,
  socioId,
  anio: 2026,
  usd,
  q,
  metodo,
  referencia,
  fecha,
});

export const COBROS_INICIALES: Cobro[] = [
  cobro2026("REC-01", "s1", 580, 4550, "Banco Industrial (BI)", "7741920", "2026-01-09"),
  cobro2026("REC-02", "s3", 950, 7450, "Visanet", "553018", "2026-01-11"),
  cobro2026("REC-03", "s5", 580, 4550, "G&T Continental", "1209844", "2026-01-13"),
  cobro2026("REC-04", "s6", 350, 2745, "Banrural", "6630157", "2026-01-14"),
  cobro2026("REC-05", "s7", 950, 7450, "NeoNet", "884210", "2026-01-15"),
];
