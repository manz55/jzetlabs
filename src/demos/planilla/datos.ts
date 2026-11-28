import type { CSSProperties } from "react";

export const LETRAS = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";

export const TEMA = {
  "--font-titulo": '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  "--color-tinta": "#0F172A",
  "--color-acento": "#0F766E",
  fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  fontVariantNumeric: "lining-nums tabular-nums",
} as CSSProperties;

export const foto = (id: string, ancho = 900, alto = 620) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=76`;

export const FOTOS = {
  equipo: foto("1758518731706-be5d5230e5a5", 1200, 900),
  contabilidad: foto("1761914410572-02614b575847"),
  analista: foto("1781268034959-8706486c22a4"),
  colaboradores: foto("1681949287382-052ea3954a51"),
  oficina: foto("1746021375306-9dec0f637732", 1100, 760),
};

export const EMPRESA = "Grupo Altavista, S.A.";
export const DOMICILIO = "Diagonal 6, zona 10, Ciudad de Guatemala";

export const BONIFICACION_MENSUAL = 250;
export const TASA_IGSS_LABORAL = 0.0483;
export const TASA_IGSS_PATRONAL = 0.1067;
export const TASA_IRTRA = 0.01;
export const TASA_INTECAP = 0.01;
export const HORAS_ORDINARIAS_MES = 240;
export const RECARGO_HORA_EXTRA = 1.5;
export const MAXIMO_HORAS_QUINCENA = 60;
export const MAXIMO_HORAS_MES = 120;

export const SECCIONES = [
  { id: "funcionalidades", nombre: "Funcionalidades" },
  { id: "calculadora-laboral", nombre: "Calculadora Laboral" },
  { id: "planes", nombre: "Planes" },
  { id: "seguridad", nombre: "Seguridad" },
] as const;

export const AREAS = ["Administración", "Operaciones", "Ventas"] as const;
export type Area = (typeof AREAS)[number];

export const BANCOS = ["BI", "BAC", "G&T"] as const;
export type Banco = (typeof BANCOS)[number];

export const NOMBRE_BANCO: Record<Banco, string> = {
  BI: "Banco Industrial",
  BAC: "BAC Credomatic",
  "G&T": "Banco G&T Continental",
};

export const PLANES = [
  {
    id: "pyme",
    nombre: "Pyme",
    alcance: "Hasta 15 colaboradores",
    precio: 395,
    desde: false,
    incluye: ["Quincenas con IGSS y Bonificación Incentivo", "Boletas digitales", "Archivo para un banco", "1 usuario de planilla"],
    destacado: false,
  },
  {
    id: "empresa",
    nombre: "Empresa",
    alcance: "Hasta 60 colaboradores",
    precio: 895,
    desde: false,
    incluye: ["Todo lo del plan Pyme", "Archivos para BI, BAC y G&T", "Portal del colaborador y aprobaciones", "Provisiones de Aguinaldo y Bono 14", "3 usuarios de planilla"],
    destacado: true,
  },
  {
    id: "corporativo",
    nombre: "Corporativo",
    alcance: "Más de 60 colaboradores",
    precio: 1850,
    desde: true,
    incluye: ["Todo lo del plan Empresa", "Varias razones sociales y centros de costo", "Exportación para contabilidad", "Usuarios y permisos por área", "Acompañamiento en la migración"],
    destacado: false,
  },
] as const;

export type PlanId = (typeof PLANES)[number]["id"];

export const redondear = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const sumar = (montos: number[]) => redondear(montos.reduce((total, m) => total + m, 0));

export const qz = (n: number) =>
  `Q${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const pagoHorasExtra = (salario: number, horas: number) =>
  redondear((salario / HORAS_ORDINARIAS_MES) * RECARGO_HORA_EXTRA * horas);

export function calcularMes(salario: number, horas: number) {
  const extra = pagoHorasExtra(salario, horas);
  const afecto = redondear(salario + extra);
  const bonificacion = salario > 0 ? BONIFICACION_MENSUAL : 0;
  const igss = redondear(afecto * TASA_IGSS_LABORAL);
  const liquido = redondear(afecto + bonificacion - igss);
  const igssPatronal = redondear(afecto * TASA_IGSS_PATRONAL);
  const irtra = redondear(afecto * TASA_IRTRA);
  const intecap = redondear(afecto * TASA_INTECAP);
  const aguinaldo = redondear(salario / 12);
  const bono14 = redondear(salario / 12);
  const cuotas = sumar([igssPatronal, irtra, intecap]);
  return {
    salario,
    extra,
    bonificacion,
    igss,
    liquido,
    igssPatronal,
    irtra,
    intecap,
    cuotas,
    aguinaldo,
    bono14,
    costoTotal: sumar([afecto, bonificacion, cuotas, aguinaldo, bono14]),
  };
}

export function calcularQuincena(salario: number, horas: number) {
  const base = redondear(salario / 2);
  const bonificacion = BONIFICACION_MENSUAL / 2;
  const extra = pagoHorasExtra(salario, horas);
  const igss = redondear((base + extra) * TASA_IGSS_LABORAL);
  return { base, bonificacion, extra, igss, liquido: redondear(base + bonificacion + extra - igss) };
}

const dosCifras = (n: number) => String(n).padStart(2, "0");

export const aISO = (d: Date) => `${d.getFullYear()}-${dosCifras(d.getMonth() + 1)}-${dosCifras(d.getDate())}`;

export function deISO(iso: string) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export const fechaCorta = (iso: string) => {
  const d = deISO(iso);
  return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
};

export const fechaLarga = (iso: string) => {
  const d = deISO(iso);
  return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
};

export type Periodo = {
  id: string;
  mes: string;
  nombre: string;
  rango: string;
  inicio: string;
  fin: string;
  pago: string;
};

export function quincenaDe(fecha: Date): Periodo {
  const anio = fecha.getFullYear();
  const mes = fecha.getMonth();
  const numero = fecha.getDate() <= 15 ? 1 : 2;
  const inicio = new Date(anio, mes, numero === 1 ? 1 : 16);
  const fin = numero === 1 ? new Date(anio, mes, 15) : new Date(anio, mes + 1, 0);
  const pago = new Date(fin);
  while (pago.getDay() === 0 || pago.getDay() === 6) pago.setDate(pago.getDate() - 1);
  return {
    id: `${anio}-${dosCifras(mes + 1)}-${numero}`,
    mes: `${anio}-${dosCifras(mes + 1)}`,
    nombre: `${numero === 1 ? "1.ª" : "2.ª"} quincena de ${MESES[mes]} ${anio}`,
    rango: `${inicio.getDate()} al ${fin.getDate()} de ${MESES[mes]} ${anio}`,
    inicio: aISO(inicio),
    fin: aISO(fin),
    pago: aISO(pago),
  };
}

function quincenasAnteriores(desde: Periodo, cuantas: number) {
  const lista: Periodo[] = [];
  let cursor = desde;
  for (let i = 0; i < cuantas; i++) {
    const dia = deISO(cursor.inicio);
    dia.setDate(dia.getDate() - 1);
    cursor = quincenaDe(dia);
    lista.push(cursor);
  }
  return lista;
}

export const HOY = aISO(new Date());
export const PERIODO = quincenaDe(new Date());
export const PERIODOS_PAGADOS = quincenasAnteriores(PERIODO, 5);

const MILISEGUNDOS_DIA = 86_400_000;

function acumuladoAnual(salario: number, ingreso: string, mesDeInicio: number) {
  const hoy = deISO(HOY);
  const anio = hoy.getMonth() >= mesDeInicio ? hoy.getFullYear() : hoy.getFullYear() - 1;
  const desde = Math.max(new Date(anio, mesDeInicio, 1).getTime(), deISO(ingreso).getTime());
  const dias = Math.min(365, Math.max(0, Math.round((hoy.getTime() - desde) / MILISEGUNDOS_DIA) + 1));
  return redondear((salario * dias) / 365);
}

export const aguinaldoAcumulado = (c: Colaborador) => acumuladoAnual(c.salario, c.ingreso, 11);
export const bono14Acumulado = (c: Colaborador) => acumuladoAnual(c.salario, c.ingreso, 6);

export function siguienteDiaHabil(iso: string) {
  const d = deISO(iso);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return aISO(d);
}

export function ultimoDiaDeVacaciones(desde: string, dias: number) {
  const d = deISO(siguienteDiaHabil(desde));
  let contados = 1;
  while (contados < dias) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) contados++;
  }
  return aISO(d);
}

export function sumarDias(iso: string, dias: number) {
  const d = deISO(iso);
  d.setDate(d.getDate() + dias);
  return aISO(d);
}

export type Colaborador = {
  id: string;
  nombre: string;
  puesto: string;
  area: Area;
  banco: Banco;
  cuenta: string;
  salario: number;
  ingreso: string;
  vacaciones: number;
  horasExtra: number;
  horasPrevias: number[];
  pagadaEl: string | null;
};

export const iniciales = (nombre: string) =>
  nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

const ficha = (
  id: string,
  nombre: string,
  puesto: string,
  area: Area,
  banco: Banco,
  cuenta: string,
  salario: number,
  ingreso: string,
  vacaciones: number,
  horasExtra: number,
  horasPrevias: number[],
): Colaborador => ({ id, nombre, puesto, area, banco, cuenta, salario, ingreso, vacaciones, horasExtra, horasPrevias, pagadaEl: null });

export const COLABORADORES_INICIALES: Colaborador[] = [
  ficha("mariana-lopez", "Mariana López", "Analista Contable", "Administración", "BI", "163-008214-7", 6800, "2023-03-06", 11, 4, [6, 0, 3, 5, 0]),
  ficha("ana-morales", "Ana Lucía Morales", "Coordinadora de RR.HH.", "Administración", "G&T", "066-014877-2", 9500, "2020-01-13", 12, 0, [0, 0, 0, 0, 0]),
  ficha("pablo-mendez", "Pablo Méndez", "Contador General", "Administración", "BAC", "904-221506-8", 12500, "2018-11-05", 8, 0, [0, 4, 0, 0, 2]),
  ficha("sofia-hernandez", "Sofía Hernández", "Asistente Administrativa", "Administración", "BI", "163-011390-4", 4900, "2024-09-09", 10, 2, [0, 3, 0, 2, 0]),
  ficha("carlos-perez", "Carlos Pérez Ramírez", "Supervisor de Bodega", "Operaciones", "BAC", "904-187342-1", 7200, "2021-08-16", 14, 8, [10, 6, 9, 4, 8]),
  ficha("jose-xicara", "José Antonio Xicará", "Piloto de Reparto", "Operaciones", "BI", "027-090455-6", 4600, "2024-02-05", 9, 12, [14, 10, 12, 8, 11]),
  ficha("luis-chavez", "Luis Fernando Chávez", "Auxiliar de Bodega", "Operaciones", "BI", "027-104628-0", 4300, "2025-06-02", 15, 6, [8, 5, 7, 6, 4]),
  ficha("marvin-tzunun", "Marvin Tzunún", "Técnico de Mantenimiento", "Operaciones", "BAC", "904-205918-3", 5800, "2022-04-18", 13, 10, [6, 12, 8, 9, 7]),
  ficha("diego-ruiz", "Diego Alejandro Ruiz", "Jefe de Ventas", "Ventas", "G&T", "066-009521-5", 11800, "2019-05-20", 15, 0, [0, 0, 0, 0, 0]),
  ficha("gabriela-castillo", "Gabriela Castillo", "Ejecutiva de Ventas", "Ventas", "BAC", "904-231774-9", 5400, "2022-10-03", 7, 2, [4, 0, 6, 2, 3]),
  ficha("karla-estrada", "Karla Estrada", "Asesora de Mostrador", "Ventas", "BI", "163-020087-1", 4400, "2025-01-13", 6, 5, [3, 7, 4, 5, 6]),
  ficha("brenda-orozco", "Brenda Orozco", "Ejecutiva de Cuentas", "Ventas", "G&T", "066-017263-8", 6200, "2023-07-10", 11, 3, [2, 0, 4, 1, 0]),
];

export type EstadoSolicitud = "pendiente" | "aprobada" | "rechazada";

type SolicitudBase = {
  id: string;
  colaboradorId: string;
  creada: string;
  estado: EstadoSolicitud;
  resuelta: string | null;
};

export type SolicitudVacaciones = SolicitudBase & { tipo: "vacaciones"; dias: number; desde: string };
export type SolicitudConstancia = SolicitudBase & { tipo: "constancia"; dirigida: string };
export type Solicitud = SolicitudVacaciones | SolicitudConstancia;
export type NuevaSolicitud =
  | Pick<SolicitudVacaciones, "tipo" | "colaboradorId" | "dias" | "desde">
  | Pick<SolicitudConstancia, "tipo" | "colaboradorId" | "dirigida">;

export const SOLICITUDES_INICIALES: Solicitud[] = [
  { id: "RH-1042", tipo: "vacaciones", colaboradorId: "marvin-tzunun", creada: sumarDias(HOY, -1), estado: "pendiente", resuelta: null, dias: 5, desde: siguienteDiaHabil(sumarDias(HOY, 16)) },
  { id: "RH-1041", tipo: "constancia", colaboradorId: "gabriela-castillo", creada: sumarDias(HOY, -2), estado: "pendiente", resuelta: null, dirigida: "Banco Industrial" },
  { id: "RH-1040", tipo: "vacaciones", colaboradorId: "carlos-perez", creada: sumarDias(HOY, -3), estado: "pendiente", resuelta: null, dias: 3, desde: siguienteDiaHabil(sumarDias(HOY, 9)) },
  { id: "RH-1033", tipo: "constancia", colaboradorId: "mariana-lopez", creada: sumarDias(HOY, -24), estado: "aprobada", resuelta: sumarDias(HOY, -23), dirigida: "BAC Credomatic" },
];

export function boletaDe(c: Colaborador, periodo: Periodo) {
  const indice = PERIODOS_PAGADOS.findIndex((p) => p.id === periodo.id);
  const horas = indice === -1 ? c.horasExtra : (c.horasPrevias[indice] ?? 0);
  return {
    periodo,
    horas,
    ...calcularQuincena(c.salario, horas),
    pagadaEl: indice === -1 ? (c.pagadaEl ?? periodo.pago) : periodo.pago,
  };
}

export type Boleta = ReturnType<typeof boletaDe>;

export function boletasPagadas(c: Colaborador) {
  const periodos = c.pagadaEl ? [PERIODO, ...PERIODOS_PAGADOS] : PERIODOS_PAGADOS;
  return periodos.filter((p) => p.fin >= c.ingreso).map((p) => boletaDe(c, p));
}

export function aporteIgssDelMes(c: Colaborador) {
  const afecto = (horas: number) => c.salario / 2 + pagoHorasExtra(c.salario, horas);
  const anteriores = PERIODOS_PAGADOS.filter((p) => p.mes === PERIODO.mes && p.fin >= c.ingreso).map((p) =>
    afecto(boletaDe(c, p).horas),
  );
  const porVenir = PERIODO.id.endsWith("-1") ? [c.salario / 2] : [];
  const base = sumar([...anteriores, afecto(c.horasExtra), ...porVenir]);
  return { laboral: redondear(base * TASA_IGSS_LABORAL), patronal: redondear(base * TASA_IGSS_PATRONAL) };
}

export const resumenBoleta = (c: Colaborador, b: Boleta) =>
  [
    `Boleta de pago · ${EMPRESA}`,
    `${c.nombre} · ${c.puesto}`,
    b.periodo.nombre,
    `Salario base: ${qz(b.base)}`,
    `Bonificación Incentivo: ${qz(b.bonificacion)}`,
    `Horas extras (${b.horas}): ${qz(b.extra)}`,
    `IGSS laboral 4.83%: -${qz(b.igss)}`,
    `Líquido recibido: ${qz(b.liquido)}`,
    `Depositado en ${NOMBRE_BANCO[c.banco]} el ${fechaCorta(b.pagadaEl)}`,
  ].join("\n");

export function archivoDeDispersion(banco: Banco, colaboradores: Colaborador[]) {
  const filas = colaboradores.map((c, i) => {
    const { liquido } = calcularQuincena(c.salario, c.horasExtra);
    return [i + 1, c.cuenta, c.nombre, liquido.toFixed(2), "GTQ", `Planilla ${PERIODO.id}`].join(",");
  });
  return {
    nombre: `dispersion-${banco.replace("&", "y").toLowerCase()}-${PERIODO.id}.csv`,
    contenido: ["linea,cuenta,beneficiario,monto,moneda,concepto", ...filas].join("\r\n"),
  };
}
