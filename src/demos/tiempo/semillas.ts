import {
  HOY,
  MEMBRESIAS,
  type Cobro,
  type EstadoEstadia,
  type Estadia,
  type Movimiento,
  type Nivel,
  type Persona,
  type ResortId,
  type Socio,
  type Solicitud,
  type Villa,
} from "./datos";

const villa = (resortId: ResortId, nombre: string, huespedes: number, extra: Partial<Villa> = {}): Villa => ({
  resortId,
  nombre,
  huespedes,
  bloqueada: false,
  premium: false,
  ...extra,
});

export const VILLAS_INICIALES: Villa[] = [
  villa("atitlan", "Villa Volcán 1", 6),
  villa("atitlan", "Villa Volcán 2", 4),
  villa("atitlan", "Villa Volcán 3", 6),
  villa("atitlan", "Villa Volcán 4", 4),
  villa("atitlan", "Villa Volcán 5", 4),
  villa("atitlan", "Villa Volcán 6", 2),
  villa("atitlan", "Villa Mirador del Lago", 6, { premium: true }),
  villa("monterrico", "Bungalow Pacífico 2", 4),
  villa("monterrico", "Bungalow Pacífico 3", 4),
  villa("monterrico", "Bungalow Pacífico 5", 2),
  villa("monterrico", "Bungalow Pacífico 7", 4),
  villa("monterrico", "Bungalow Pacífico 8", 2),
  villa("monterrico", "Casa Frente al Mar", 6, { premium: true }),
  villa("antigua", "Suite Colonial A", 2),
  villa("antigua", "Suite Colonial B", 4),
  villa("antigua", "Suite Colonial C", 2),
  villa("antigua", "Suite Colonial D", 4),
  villa("antigua", "Suite Colonial E", 4),
  villa("antigua", "Suite Máster Colonial", 4, { premium: true }),
  villa("peten", "Cabaña Itzá 1", 4),
  villa("peten", "Cabaña Itzá 2", 2),
  villa("peten", "Lodge Mirador Petén", 6, { premium: true }),
  villa("riodulce", "Muelle Río 1", 4),
  villa("riodulce", "Muelle Río 2", 4),
  villa("riodulce", "Casa Marina", 6, { premium: true }),
  villa("costadelsol", "Casa Estero 1", 6),
  villa("costadelsol", "Casa Estero 2", 4),
  villa("costadelsol", "Casa Estero 3", 4),
  villa("costadelsol", "Casa Estero 4", 2),
  villa("costadelsol", "Villa Oceanfront", 6, { premium: true }),
  villa("tunco", "Villa Acantilado 1", 4),
  villa("tunco", "Villa Acantilado 2", 2),
  villa("tunco", "Suite La Roca", 6, { premium: true }),
  villa("roatan", "Villa Arrecife 1", 6),
  villa("roatan", "Villa Arrecife 2", 6),
  villa("roatan", "Villa Arrecife 3", 4, { bloqueada: true }),
  villa("roatan", "Villa Arrecife 4", 4),
  villa("roatan", "Villa Coral Frente al Mar", 6, { premium: true }),
  villa("tamarindo", "Casa Guanacaste 1", 4),
  villa("tamarindo", "Casa Guanacaste 2", 6),
  villa("tamarindo", "Villa Pacífico Premium", 6, { premium: true }),
  villa("sanjuan", "Villa Bahía 1", 4),
  villa("sanjuan", "Villa Bahía 2", 2),
  villa("sanjuan", "Villa Mirador San Juan", 6, { premium: true }),
];

type IntegranteSemilla = [nombre: string, parentesco: string, edad: number, documento: string];

type SocioSemilla = Pick<Socio, "id" | "contrato" | "familia" | "nivel" | "desde" | "telefono" | "correo" | "ciudad"> & {
  pais?: string;
  facturacion?: Socio["facturacion"];
  cuota?: Socio["cuota"];
  restringido?: boolean;
  grupo: IntegranteSemilla[];
};

const FICHAS: SocioSemilla[] = [
  {
    id: "s1",
    contrato: "COR-2024-884",
    familia: "Fam. Arzú Castillo",
    nivel: "Gold",
    desde: 2024,
    telefono: "5512 4478",
    correo: "rodrigo.arzu@correo.com.gt",
    ciudad: "Santa Catarina Pinula",
    facturacion: { nit: "4582113-7", razonSocial: "Rodrigo Arzú Mejía", direccion: "Km 14.5 carretera a El Salvador, Santa Catarina Pinula" },
    grupo: [
      ["Rodrigo Arzú Mejía", "Titular", 46, "2231-40418-0101"],
      ["María Fernanda Castillo", "Cónyuge", 43, "2457-11902-0101"],
      ["Ana Luisa Arzú Castillo", "Hijo o hija", 15, "3105-77241-0101"],
      ["Diego Arzú Castillo", "Hijo o hija", 11, "3322-08815-0101"],
    ],
  },
  {
    id: "s2",
    contrato: "COR-2023-912",
    familia: "Fam. Morales Girón",
    nivel: "Silver",
    desde: 2023,
    cuota: { anio: 2026, estado: "pendiente" },
    telefono: "4128 9034",
    correo: "claudia.giron@correo.com.gt",
    ciudad: "Mixco",
    grupo: [
      ["Claudia Girón de Morales", "Titular", 38, "2608-31955-0108"],
      ["Estuardo Morales Paiz", "Cónyuge", 40, "2511-60237-0101"],
    ],
  },
  {
    id: "s3",
    contrato: "COR-2022-731",
    familia: "Fam. Chávez López",
    nivel: "Platinum",
    desde: 2022,
    telefono: "5903 2216",
    correo: "lpchavez@correo.com.gt",
    ciudad: "Ciudad de Guatemala",
    grupo: [
      ["Luis Pedro Chávez", "Titular", 51, "1874-22610-0101"],
      ["Gabriela López de Chávez", "Cónyuge", 47, "2019-48307-0101"],
      ["Sofía Chávez López", "Hijo o hija", 17, "3018-55419-0101"],
    ],
  },
  {
    id: "s4",
    contrato: "COR-2025-1045",
    familia: "Ing. Ramiro Estrada",
    nivel: "Silver",
    desde: 2025,
    cuota: { anio: 2026, estado: "verificacion" },
    telefono: "3045 7781",
    correo: "ramiro.estrada@correo.com.gt",
    ciudad: "Escuintla",
    grupo: [["Ramiro Estrada Solís", "Titular", 58, "1692-80144-0501"]],
  },
  {
    id: "s5",
    contrato: "COR-2024-956",
    familia: "Fam. Paz Montúfar",
    nivel: "Gold",
    desde: 2024,
    telefono: "5677 0192",
    correo: "andres.paz@correo.com.gt",
    ciudad: "Villa Nueva",
    grupo: [
      ["Andrés Paz Aguilar", "Titular", 35, "2740-19266-0115"],
      ["Regina Montúfar de Paz", "Cónyuge", 33, "2812-60481-0101"],
    ],
  },
  {
    id: "s6",
    contrato: "COR-2023-803",
    familia: "Fam. Herrera Ruiz",
    nivel: "Silver",
    desde: 2023,
    telefono: "4790 3358",
    correo: "monica.ruiz@correo.com.gt",
    ciudad: "Quetzaltenango",
    grupo: [["Mónica Ruiz de Herrera", "Titular", 62, "1548-33072-0901"]],
  },
  {
    id: "s7",
    contrato: "COR-2025-1102",
    familia: "Fam. de León Batres",
    nivel: "Platinum",
    desde: 2025,
    telefono: "5218 6640",
    correo: "jcdeleon@correo.com.gt",
    ciudad: "Fraijanes",
    grupo: [
      ["José Carlos de León", "Titular", 39, "2536-71843-0101"],
      ["Paola Batres de León", "Cónyuge", 37, "2601-24590-0101"],
    ],
  },
  {
    id: "s8",
    contrato: "COR-2022-688",
    familia: "Fam. Quiñónez Sosa",
    nivel: "Gold",
    desde: 2022,
    cuota: { anio: 2026, estado: "pendiente" },
    restringido: true,
    telefono: "3317 8825",
    correo: "hector.quinonez@correo.com.gt",
    ciudad: "Chimaltenango",
    grupo: [["Héctor Quiñónez Sosa", "Titular", 55, "1783-90512-0401"]],
  },
  {
    id: "s9",
    contrato: "COR-2024-902",
    familia: "Fam. Zet Ramos",
    nivel: "Gold",
    desde: 2024,
    telefono: "5836 1407",
    correo: "familia.zet@correo.com.gt",
    ciudad: "Ciudad de Guatemala",
    grupo: [
      ["Edgar Zet Morales", "Titular", 44, "2984-55102-0101"],
      ["Lucrecia Ramos de Zet", "Cónyuge", 41, "2990-13478-0101"],
      ["Valeria Zet Ramos", "Hijo o hija", 14, "3176-40925-0101"],
      ["Mateo Zet Ramos", "Hijo o hija", 9, "3402-66318-0101"],
    ],
  },
  {
    id: "s10",
    contrato: "COR-2025-1130",
    familia: "Fam. Asturias Melgar",
    nivel: "Silver",
    desde: 2025,
    telefono: "4456 2093",
    correo: "pablo.asturias@correo.com.gt",
    ciudad: "San Miguel Petapa",
    grupo: [
      ["Pablo Asturias Roldán", "Titular", 36, "2675-08341-0117"],
      ["Karla Melgar de Asturias", "Cónyuge", 34, "2719-55260-0101"],
      ["Emilia Asturias Melgar", "Hijo o hija", 6, "3511-72084-0101"],
    ],
  },
  {
    id: "s11",
    contrato: "COR-2023-845",
    familia: "Fam. Rivas Cañas",
    nivel: "Gold",
    desde: 2023,
    telefono: "7845 2210",
    correo: "mauricio.rivas@correo.com.sv",
    ciudad: "San Salvador",
    pais: "El Salvador",
    grupo: [
      ["Mauricio Rivas Alvarenga", "Titular", 49, "A04482716"],
      ["Beatriz Cañas de Rivas", "Cónyuge", 45, "A05190324"],
      ["Andrea Rivas Cañas", "Hijo o hija", 19, "B00731855"],
    ],
  },
  {
    id: "s12",
    contrato: "COR-2024-967",
    familia: "Fam. Mejía Funes",
    nivel: "Platinum",
    desde: 2024,
    telefono: "9482 7716",
    correo: "oscar.mejia@correo.com.hn",
    ciudad: "San Pedro Sula",
    pais: "Honduras",
    grupo: [
      ["Óscar Mejía Zelaya", "Titular", 53, "E512604"],
      ["Daniela Funes de Mejía", "Cónyuge", 50, "E498217"],
      ["Javier Mejía Funes", "Hijo o hija", 22, "F103482"],
      ["Camila Mejía Funes", "Hijo o hija", 16, "F187750"],
    ],
  },
  {
    id: "s13",
    contrato: "COR-2025-1151",
    familia: "Fam. Solís Araya",
    nivel: "Platinum",
    desde: 2025,
    telefono: "8834 2156",
    correo: "esteban.solis@correo.co.cr",
    ciudad: "San José",
    pais: "Costa Rica",
    grupo: [
      ["Esteban Solís Vargas", "Titular", 42, "H0471225"],
      ["Mariela Araya de Solís", "Cónyuge", 40, "H0488903"],
      ["Tomás Solís Araya", "Hijo o hija", 12, "H0512764"],
    ],
  },
  {
    id: "s14",
    contrato: "COR-2024-978",
    familia: "Fam. Ordóñez Pineda",
    nivel: "Silver",
    desde: 2024,
    telefono: "5390 1884",
    correo: "ana.ordonez@correo.com.gt",
    ciudad: "Cobán",
    grupo: [
      ["Ana Lucía Ordóñez Pineda", "Titular", 31, "2873-90415-1601"],
      ["Marco Tulio Ruano", "Cónyuge", 33, "2841-22057-1601"],
    ],
  },
];

const GRUPOS: Record<string, Persona[]> = Object.fromEntries(
  FICHAS.map((ficha) => [
    ficha.id,
    ficha.grupo.map(([nombre, parentesco, edad, documento], i) => ({ id: `${ficha.id}-p${i + 1}`, nombre, parentesco, edad, documento })),
  ]),
);

type EstadiaSemilla = [
  socioId: string,
  resortId: ResortId,
  villa: string,
  entrada: string,
  salida: string,
  puntos: number,
  estado: EstadoEstadia,
  reservadaEl: string,
];

const ESTADIAS_BASE: EstadiaSemilla[] = [
  ["s1", "atitlan", "Villa Volcán 3", "2026-12-04", "2026-12-11", 8900, "confirmada", "2026-09-14"],
  ["s3", "atitlan", "Villa Volcán 1", "2026-11-25", "2026-12-02", 9000, "checkin", "2026-08-03"],
  ["s10", "antigua", "Suite Colonial B", "2026-11-28", "2026-12-01", 2500, "confirmada", "2026-10-06"],
  ["s12", "roatan", "Villa Arrecife 2", "2026-11-26", "2026-12-03", 14000, "checkin", "2026-06-18"],
  ["s5", "atitlan", "Villa Volcán 2", "2026-11-27", "2026-11-30", 4000, "checkin", "2026-10-22"],
  ["s7", "roatan", "Villa Arrecife 1", "2026-11-29", "2026-12-06", 15000, "confirmada", "2026-07-09"],
  ["s5", "monterrico", "Bungalow Pacífico 2", "2026-11-28", "2026-12-05", 7000, "confirmada", "2026-09-30"],
  ["s6", "antigua", "Suite Colonial A", "2026-11-26", "2026-11-29", 3000, "checkin", "2026-10-12"],
  ["s7", "atitlan", "Villa Volcán 4", "2026-11-24", "2026-11-29", 6500, "checkin", "2026-05-27"],
  ["s2", "monterrico", "Bungalow Pacífico 5", "2026-11-27", "2026-11-30", 3000, "checkin", "2026-11-02"],
  ["s6", "antigua", "Suite Colonial C", "2026-11-30", "2026-12-04", 3000, "confirmada", "2026-11-08"],
  ["s4", "monterrico", "Bungalow Pacífico 7", "2026-11-25", "2026-11-29", 3500, "checkin", "2026-10-01"],
  ["s8", "antigua", "Suite Colonial D", "2026-11-22", "2026-11-29", 8000, "checkin", "2026-01-12"],
  ["s5", "atitlan", "Villa Volcán 5", "2026-12-12", "2026-12-17", 5000, "confirmada", "2026-10-28"],
  ["s1", "antigua", "Suite Colonial E", "2026-12-18", "2026-12-20", 2300, "confirmada", "2026-11-10"],
  ["s1", "monterrico", "Bungalow Pacífico 3", "2026-07-10", "2026-07-13", 2800, "checkout", "2026-03-19"],
  ["s3", "tamarindo", "Villa Pacífico Premium", "2026-12-20", "2026-12-27", 10000, "confirmada", "2026-04-21"],
  ["s9", "costadelsol", "Casa Estero 1", "2026-11-24", "2026-11-28", 4200, "transito", "2026-09-02"],
  ["s9", "roatan", "Villa Arrecife 4", "2026-11-30", "2026-12-05", 9000, "confirmada", "2026-09-02"],
  ["s11", "costadelsol", "Casa Estero 2", "2026-11-27", "2026-12-01", 4400, "checkin", "2026-08-19"],
  ["s13", "tamarindo", "Casa Guanacaste 2", "2026-11-26", "2026-12-02", 12600, "checkin", "2026-07-30"],
  ["s14", "peten", "Cabaña Itzá 1", "2026-11-28", "2026-12-01", 3300, "confirmada", "2026-10-15"],
  ["s2", "riodulce", "Muelle Río 1", "2026-12-11", "2026-12-13", 2200, "confirmada", "2026-11-12"],
  ["s11", "tunco", "Suite La Roca", "2026-12-18", "2026-12-21", 4800, "confirmada", "2026-10-30"],
  ["s12", "sanjuan", "Villa Mirador San Juan", "2026-12-10", "2026-12-14", 5200, "confirmada", "2026-09-21"],
];

const INVITADA_DE_PAZ: Persona = {
  id: "s5-inv1",
  nombre: "Lucía Montúfar Reyes",
  parentesco: "Invitado frecuente",
  edad: 29,
  documento: "3012-45678-0101",
};

export const ESTADIAS_INICIALES: Estadia[] = ESTADIAS_BASE.map(
  ([socioId, resortId, nombreVilla, entrada, salida, puntos, estado, reservadaEl], i) => {
    const conInvitado = nombreVilla === "Villa Volcán 2";
    return {
      id: `RES-2600-${String(i + 1).padStart(2, "0")}`,
      socioId,
      resortId,
      villa: nombreVilla,
      entrada,
      salida,
      puntos,
      estado,
      reservadaEl,
      huespedes: conInvitado ? [INVITADA_DE_PAZ] : GRUPOS[socioId],
      esInvitado: conInvitado || undefined,
    };
  },
);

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

function contactoDeEmergencia([, familiar]: Persona[], telefono: string): Socio["emergencia"] {
  if (!familiar) return { nombre: "", parentesco: "", telefono: "" };
  return { nombre: familiar.nombre, parentesco: familiar.parentesco, telefono };
}

export const SOCIOS_INICIALES: Socio[] = FICHAS.map(({ grupo: _, ...ficha }) => ({
  pais: "Guatemala",
  direccion: "",
  cuota: { anio: 2027, estado: "pendiente" },
  restringido: false,
  facturacion: { nit: "CF", razonSocial: GRUPOS[ficha.id][0].nombre, direccion: ficha.ciudad },
  emergencia: contactoDeEmergencia(GRUPOS[ficha.id], ficha.telefono),
  ...ficha,
  grupo: GRUPOS[ficha.id],
  movimientos: movimientosDe(ficha.id, ficha.nivel),
  puntosVencen: `${HOY.slice(0, 4)}-12-31`,
}));

export const SOLICITUDES_INICIALES: Solicitud[] = [
  { id: "SOL-101", socioId: "s4", creada: "2026-11-26", estado: "pendiente", tipo: "pago", anio: 2026, banco: "BAC Credomatic", boleta: "0488213" },
  { id: "SOL-102", socioId: "s3", creada: "2026-11-27", estado: "pendiente", tipo: "transporte", estadiaId: "RES-2600-02", servicio: "Lancha desde Santiago Atitlán", hora: "14:00" },
  { id: "SOL-103", socioId: "s5", creada: "2026-11-28", estado: "pendiente", tipo: "pase", estadiaId: "RES-2600-14", invitado: "Mariana Paz Aguilar", documento: "2456-78901-0101", edad: 31 },
  { id: "SOL-104", socioId: "s6", creada: "2026-11-28", estado: "pendiente", tipo: "upgrade", estadiaId: "RES-2600-11", villa: "Suite Máster Colonial" },
  { id: "SOL-105", socioId: "s2", creada: "2026-11-28", estado: "pendiente", tipo: "recarga", puntos: 2500, moneda: "GTQ", metodo: "Banco Industrial (BI)", referencia: "7802551" },
];

const COBROS_2026: [socioId: string, metodo: string, referencia: string, fecha: string][] = [
  ["s1", "Banco Industrial (BI)", "7741920", "2026-01-09"],
  ["s3", "Visanet", "553018", "2026-01-11"],
  ["s5", "G&T Continental", "1209844", "2026-01-13"],
  ["s6", "Banrural", "6630157", "2026-01-14"],
  ["s7", "NeoNet", "884210", "2026-01-15"],
  ["s9", "Banco Industrial (BI)", "7790234", "2026-01-08"],
  ["s10", "BAC Credomatic", "0391176", "2026-01-10"],
  ["s11", "Visanet", "561902", "2026-01-12"],
  ["s12", "NeoNet", "891455", "2026-01-12"],
  ["s13", "BAC Credomatic", "0402518", "2026-01-13"],
  ["s14", "Banco Promerica", "2217340", "2026-01-14"],
];

export const COBROS_INICIALES: Cobro[] = COBROS_2026.map(([socioId, metodo, referencia, fecha], i) => {
  const nivel = FICHAS.find((f) => f.id === socioId)!.nivel;
  const plan = MEMBRESIAS.find((m) => m.nombre === nivel)!;
  return {
    id: `REC-${String(i + 1).padStart(2, "0")}`,
    socioId,
    anio: 2026,
    usd: plan.mantenimientoUSD,
    q: plan.mantenimientoQ,
    metodo,
    referencia,
    fecha,
  };
});
