import { useEffect, useState } from "react";

export const foto = (id: string, ancho = 800, alto = 600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=76`;

export const FOTOS = {
  portada: "1693578538512-fc66f318c833",
  estudio: "1706795033728-9232ef548a16",
};

export const CLIENTA = "Lucía Villagrán";
export const TEL_CLIENTA = "5518 2640";
export const TURNOS_DE_CABINA = 20;
export const HORAS = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00"];
export const METODOS = ["Visanet", "NeoNet", "Transferencia BI", "Transferencia BAC", "Efectivo"];

export type TratamientoId = "facial" | "lifting" | "piedras" | "manicure" | "ultrasonica" | "corporal";

export type Tratamiento = { id: TratamientoId; nombre: string; corto: string; minutos: number; precio: number; beneficios: string[]; foto: string; cabinas: string[] };

export const TRATAMIENTOS: Tratamiento[] = [
  { id: "facial", nombre: "Facial Hidratante Profundo", corto: "Facial", minutos: 75, precio: 385, beneficios: ["Ácido hialurónico según su tipo de piel", "Masaje de drenaje en rostro y cuello", "Mascarilla calmante y protector solar"], foto: "1570172619644-dfd03ed5d881", cabinas: ["Cabina Salvia", "Cabina Lino"] },
  { id: "lifting", nombre: "Lifting de Pestañas y Diseño de Cejas", corto: "Lifting y cejas", minutos: 60, precio: 295, beneficios: ["Curvatura que dura de 6 a 8 semanas", "Diseño de ceja medido a su rostro", "Tinte y nutrición con queratina"], foto: "1589710751893-f9a6770ad71b", cabinas: ["Estudio de Mirada", "Cabina Salvia"] },
  { id: "piedras", nombre: "Masaje Relajante con Piedras", corto: "Masaje", minutos: 80, precio: 425, beneficios: ["Piedras volcánicas tibias en espalda", "Aceite de lavanda o eucalipto", "Presión a su gusto y té al terminar"], foto: "1745327883348-8d78cb4661b0", cabinas: ["Cabina Piedra", "Cabina Lino"] },
  { id: "manicure", nombre: "Manicure Spa en Gel", corto: "Manicure", minutos: 50, precio: 185, beneficios: ["Exfoliación e hidratación de manos", "Gel con duración de 3 semanas", "Retiro del gel anterior incluido"], foto: "1610992015732-2449b76344bc", cabinas: ["Mesa de Manos", "Estudio de Mirada"] },
  { id: "ultrasonica", nombre: "Limpieza Facial Ultrasónica", corto: "Limpieza", minutos: 60, precio: 325, beneficios: ["Espátula ultrasónica sin maltrato", "Extracción cuidadosa de impurezas", "Alta frecuencia para zonas con brotes"], foto: "1616394584738-fc6e612e71b9", cabinas: ["Cabina Lino", "Cabina Salvia"] },
  { id: "corporal", nombre: "Ritual Renovador Corporal", corto: "Ritual corporal", minutos: 90, precio: 495, beneficios: ["Exfoliación de café y azúcar morena", "Envoltura hidratante de karité", "Masaje final de cuerpo completo"], foto: "1786359410255-f0144e1a38e0", cabinas: ["Cabina Piedra", "Cabina Lino"] },
];

export const CABINAS = ["Cabina Salvia", "Cabina Lino", "Cabina Piedra", "Estudio de Mirada", "Mesa de Manos"];

export type EspecialistaId = "valeria" | "camila" | "sofia";

export type Especialista = { id: EspecialistaId; nombre: string; oficio: string; atiende: TratamientoId[] };

export const ESPECIALISTAS: Especialista[] = [
  { id: "valeria", nombre: "Dra. Valeria Méndez", oficio: "Dermocosmética y piel", atiende: ["facial", "ultrasonica", "corporal"] },
  { id: "camila", nombre: "Camila Torres", oficio: "Pestañas, cejas y manos", atiende: ["lifting", "manicure", "facial", "ultrasonica"] },
  { id: "sofia", nombre: "Sofía Rivas", oficio: "Masajes y rituales de spa", atiende: ["piedras", "corporal", "manicure"] },
];

export const tratamiento = (id: TratamientoId) => TRATAMIENTOS.find((t) => t.id === id)!;
export const especialista = (id: EspecialistaId) => ESPECIALISTAS.find((e) => e.id === id)!;
export const quienesAtienden = (id: TratamientoId) => ESPECIALISTAS.filter((e) => e.atiende.includes(id));

export type Sesiones = 3 | 5;
export const PAQUETES: Sesiones[] = [3, 5];

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const masDias = (n: number) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return iso(d);
};
const aFecha = (f: string) => new Date(`${f}T12:00:00`);
export const fechaCorta = (f: string) => f.split("-").reverse().join("/");
export const cuando = (f: string, hora: string) => `${hora}, ${fechaCorta(f)}`;
export const diaSemana = (f: string) => ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][aFecha(f).getDay()];
export const diaMes = (f: string) => aFecha(f).getDate();
export const mesLargo = (f: string) => ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][aFecha(f).getMonth()];

export type EstadoCita = "pendiente" | "confirmada" | "cabina" | "finalizada";

export const NOMBRE_ESTADO: Record<EstadoCita, string> = {
  pendiente: "Pendiente de confirmar",
  confirmada: "Confirmada",
  cabina: "En cabina",
  finalizada: "Finalizada y cobrada",
};

export type Cita = {
  id: string;
  clienta: string;
  tel: string;
  tratamientoId: TratamientoId;
  especialistaId: EspecialistaId;
  cabina: string;
  fecha: string;
  hora: string;
  estado: EstadoCita;
  precio: number;
  paqueteId?: string;
  cupon?: string;
};

export type Paquete = { id: string; clienta: string; tel: string; tratamientoId: TratamientoId; especialistaId: EspecialistaId; total: number; usadas: number; precio: number; pagado: boolean; comprado: string };
export type Cobro = { id: string; fecha: string; hora: string; clienta: string; concepto: string; monto: number; metodo: string };
export type Bloqueo = { id: string; especialistaId: EspecialistaId; fecha: string; hora: string; motivo: string };
export type Promo = { id: string; titulo: string; detalle: string; porcentaje: number; tratamientoId: TratamientoId | "todos"; grupo: "Cumpleaños" | "Clienta frecuente" | "Temporada"; codigo: string; activa: boolean };
export type Nota = { id: string; autor: string; fecha: string; texto: string };
export type Ficha = { piel: string; sensibilidad: string; alergias: string; presion: string; preferencias: string; notas: Nota[] };

export type Estado = {
  dia: string;
  citas: Cita[];
  paquetes: Paquete[];
  cobros: Cobro[];
  bloqueos: Bloqueo[];
  promos: Promo[];
  precios: Record<TratamientoId, number>;
  ficha: Ficha;
  puntos: number;
  serie: number;
};

export const precioPaquete = (precio: number, sesiones: Sesiones) => Math.round((precio * sesiones * (sesiones === 3 ? 0.9 : 0.85)) / 5) * 5;

const horaActual = () => new Date().toTimeString().slice(0, 5);

export function cabinaLibre(e: Estado, especialistaId: EspecialistaId, tratamientoId: TratamientoId, fecha: string, hora: string, ignorar?: string) {
  const mismas = e.citas.filter((c) => c.id !== ignorar && c.fecha === fecha && c.hora === hora);
  if (mismas.some((c) => c.especialistaId === especialistaId)) return null;
  if (e.bloqueos.some((b) => b.especialistaId === especialistaId && b.fecha === fecha && b.hora === hora)) return null;
  return tratamiento(tratamientoId).cabinas.find((cabina) => !mismas.some((c) => c.cabina === cabina)) ?? null;
}

export function horasLibres(e: Estado, especialistaId: EspecialistaId, tratamientoId: TratamientoId, fecha: string, ignorar?: string) {
  const limite = fecha === masDias(0) ? horaActual() : "";
  return HORAS.filter((h) => h > limite && cabinaLibre(e, especialistaId, tratamientoId, fecha, h, ignorar));
}

export function primerHueco(e: Estado, especialistaId: EspecialistaId, tratamientoId: TratamientoId, desde = 0) {
  for (let i = desde; i < desde + 60; i++) {
    const fecha = masDias(i);
    const [hora] = horasLibres(e, especialistaId, tratamientoId, fecha);
    if (hora) return { fecha, hora };
  }
  return null;
}

export const agendadasDe = (e: Estado, paqueteId: string) => e.citas.filter((c) => c.paqueteId === paqueteId && c.estado !== "finalizada").length;
export const porAgendar = (e: Estado, p: Paquete) => Math.max(0, p.total - p.usadas - agendadasDe(e, p.id));
export const paqueteActivo = (p: Paquete) => p.pagado && p.usadas < p.total;
export const porFechaHora = (a: { fecha: string; hora: string }, b: { fecha: string; hora: string }) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora);
export const cuponesPara = (promos: Promo[], id: TratamientoId) => promos.filter((p) => p.activa && (p.tratamientoId === "todos" || p.tratamientoId === id));
export const conDescuento = (precio: number, promo?: Promo) => (promo ? Math.round(precio * (1 - promo.porcentaje / 100)) : precio);

type SemillaCita = [number, EspecialistaId, number, TratamientoId, string, string, EstadoCita];

const AGENDA: SemillaCita[] = [
  [0, "valeria", 0, "facial", "María José Arriola", "5204 1187", "finalizada"],
  [0, "valeria", 1, "ultrasonica", "Andrea Recinos", "4711 9034", "finalizada"],
  [0, "valeria", 2, "facial", "Paola Estrada", "3098 5521", "cabina"],
  [0, "valeria", 4, "ultrasonica", "Gabriela Sandoval", "5630 7742", "confirmada"],
  [0, "valeria", 5, "facial", "Mónica Barrios", "4155 2308", "confirmada"],
  [0, "camila", 0, "lifting", "Daniela Figueroa", "5877 4410", "finalizada"],
  [0, "camila", 1, "manicure", "Karla Monterroso", "3322 6675", "finalizada"],
  [0, "camila", 2, "manicure", "Ximena Paz", "4980 1256", "cabina"],
  [0, "camila", 4, "lifting", "Isabel Cifuentes", "5116 8893", "pendiente"],
  [0, "camila", 6, "manicure", "Renata Ovalle", "4267 3019", "confirmada"],
  [0, "sofia", 1, "piedras", "Silvia Morataya", "5409 2276", "finalizada"],
  [0, "sofia", 2, "corporal", "Ana Lucía Prem", "3871 4402", "finalizada"],
  [0, "sofia", 4, "piedras", "Claudia Herrera", "5733 6190", "confirmada"],
  [0, "sofia", 5, "corporal", "Fernanda Solís", "4029 8857", "pendiente"],
  [1, "valeria", 1, "ultrasonica", "Melissa Godoy", "5290 3341", "confirmada"],
  [1, "camila", 2, "lifting", "Sara Alvarado", "4618 7705", "pendiente"],
  [1, "sofia", 4, "piedras", "Julia Castañeda", "5521 0963", "confirmada"],
  [2, "valeria", 2, "facial", CLIENTA, TEL_CLIENTA, "confirmada"],
  [2, "camila", 0, "manicure", "Alejandra Mazariegos", "3140 5528", "pendiente"],
  [3, "sofia", 1, "corporal", "Lorena Quiñónez", "4872 6614", "pendiente"],
  [4, "valeria", 4, "facial", "Pamela Urrutia", "5083 2290", "confirmada"],
  [6, "camila", 5, "lifting", CLIENTA, TEL_CLIENTA, "pendiente"],
];

const CON_PAQUETE = [
  "María Renée Soto", "Wendy Morales", "Brenda Ixcot", "Carmen Lemus", "Diana Rosales", "Elisa Marroquín", "Flor de León", "Glenda Pineda", "Heidy Orellana",
  "Ingrid Samayoa", "Jimena Aguilar", "Katherine Vela", "Laura Escobar", "Marisol Chacón", "Nadia Porras", "Olga Villeda", "Priscila Juárez", "Rocío Menéndez",
  "Sandra Kestler", "Tatiana Búcaro", "Vivian Maldonado", "Yesenia Cordón", "Andrea Recinos", "Silvia Morataya", "Claudia Herrera",
];

function estadoInicial(): Estado {
  const precios = Object.fromEntries(TRATAMIENTOS.map((t) => [t.id, t.precio])) as Record<TratamientoId, number>;
  const hoy = masDias(0);

  const paquete = (id: string, clienta: string, tel: string, tratamientoId: TratamientoId, total: Sesiones, usadas: number, hace: number): Paquete => ({
    id, clienta, tel, tratamientoId, especialistaId: quienesAtienden(tratamientoId)[0].id, total, usadas, precio: precioPaquete(precios[tratamientoId], total), pagado: true, comprado: masDias(-hace),
  });

  const paquetes: Paquete[] = [
    paquete("k1", CLIENTA, TEL_CLIENTA, "facial", 5, 3, 74),
    paquete("k2", CLIENTA, TEL_CLIENTA, "piedras", 3, 1, 30),
    paquete("k3", "Paola Estrada", "3098 5521", "facial", 5, 0, 0),
    paquete("k4", "Daniela Figueroa", "5877 4410", "lifting", 5, 0, 0),
    ...CON_PAQUETE.map((nombre, i) => {
      const t = TRATAMIENTOS[i % TRATAMIENTOS.length].id;
      const total: Sesiones = i % 3 === 0 ? 3 : 5;
      return paquete(`k${i + 5}`, nombre, `${4100 + i * 61} ${2013 + i * 137}`, t, total, 1 + (i % (total - 1)), 12 + i * 3);
    }),
  ];

  const citas: Cita[] = [];
  const base: Estado = { dia: hoy, citas, paquetes, cobros: [], bloqueos: [], promos: [], precios, ficha: { piel: "", sensibilidad: "", alergias: "", presion: "", preferencias: "", notas: [] }, puntos: 0, serie: 100 };
  AGENDA.forEach(([dias, especialistaId, turno, tratamientoId, clienta, tel, estado], i) => {
    const fecha = masDias(dias);
    const hora = HORAS[turno];
    const propio = paquetes.find((p) => p.id === "k1" && clienta === CLIENTA && tratamientoId === "facial");
    citas.push({ id: `c${i + 1}`, clienta, tel, tratamientoId, especialistaId, cabina: cabinaLibre(base, especialistaId, tratamientoId, fecha, hora) ?? tratamiento(tratamientoId).cabinas[0], fecha, hora, estado, precio: propio ? 0 : precios[tratamientoId], paqueteId: propio?.id });
  });

  const cobrosDeCitas: Cobro[] = citas
    .filter((c) => c.estado === "finalizada")
    .map((c, i) => ({ id: `m${i + 1}`, fecha: hoy, hora: c.hora, clienta: c.clienta, concepto: tratamiento(c.tratamientoId).nombre, monto: c.precio, metodo: METODOS[i % METODOS.length] }));

  return {
    ...base,
    cobros: [
      ...cobrosDeCitas,
      { id: "m20", fecha: hoy, hora: "11:15", clienta: "Paola Estrada", concepto: "Paquete de 5 sesiones de Facial", monto: precioPaquete(precios.facial, 5), metodo: "Visanet" },
      { id: "m21", fecha: hoy, hora: "09:55", clienta: "Daniela Figueroa", concepto: "Paquete de 5 sesiones de Lifting y cejas", monto: precioPaquete(precios.lifting, 5), metodo: "Transferencia BI" },
      { id: "m22", fecha: hoy, hora: "12:40", clienta: "María José Arriola", concepto: "Sérum y protector para casa", monto: 450, metodo: "NeoNet" },
    ],
    bloqueos: [
      { id: "b1", especialistaId: "valeria", fecha: hoy, hora: HORAS[3], motivo: "Almuerzo" },
      { id: "b2", especialistaId: "camila", fecha: hoy, hora: HORAS[3], motivo: "Almuerzo" },
      { id: "b3", especialistaId: "sofia", fecha: hoy, hora: HORAS[3], motivo: "Preparación de cabina" },
      { id: "b4", especialistaId: "valeria", fecha: masDias(3), hora: HORAS[0], motivo: "Capacitación" },
    ],
    promos: [
      { id: "r1", titulo: "Su mes de cumpleaños", detalle: `Regalo de ${mesLargo(hoy)} en cualquier sesión individual.`, porcentaje: 20, tratamientoId: "todos", grupo: "Cumpleaños", codigo: "CUMPLE20", activa: true },
      { id: "r2", titulo: "Clienta frecuente", detalle: "Por tener más de seis visitas en el año.", porcentaje: 10, tratamientoId: "todos", grupo: "Clienta frecuente", codigo: "AURA10", activa: true },
      { id: "r3", titulo: "Semana de la mirada", detalle: "Lifting de pestañas con diseño de cejas.", porcentaje: 15, tratamientoId: "lifting", grupo: "Temporada", codigo: "MIRADA15", activa: true },
      { id: "r4", titulo: "Ritual de fin de año", detalle: "Para llegar descansada a las fiestas.", porcentaje: 12, tratamientoId: "corporal", grupo: "Temporada", codigo: "RITUAL12", activa: false },
    ],
    ficha: {
      piel: "Mixta",
      sensibilidad: "Media",
      alergias: "Fragancias cítricas y látex.",
      presion: "Suave",
      preferencias: "Música baja, té de manzanilla y citas por la tarde.",
      notas: [
        { id: "n1", autor: "Dra. Valeria Méndez", fecha: masDias(-12), texto: "La zona T respondió bien al ácido salicílico suave. Mantener hidratación sin aceite en casa." },
        { id: "n2", autor: "Sofía Rivas", fecha: masDias(-28), texto: "Tensión en hombro derecho. Trabajar con piedras tibias, no calientes." },
      ],
    },
    puntos: 640,
  };
}

const CLAVE = "salon:aura-estetica-v1";

function leer(): Estado {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) {
      const e = JSON.parse(guardado) as Estado;
      if (e.dia === masDias(0)) return e;
    }
  } catch {
    return estadoInicial();
  }
  return estadoInicial();
}

export type Solicitud = {
  clienta: string;
  tel: string;
  tratamientoId: TratamientoId;
  especialistaId: EspecialistaId;
  fecha: string;
  hora: string;
  estado: EstadoCita;
  sesiones: 1 | Sesiones;
  paqueteId?: string;
  promoId?: string;
};

export function useAura() {
  const [estado, setEstado] = useState<Estado>(leer);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      return;
    }
  }, [estado]);

  const cambiarCita = (e: Estado, id: string, cambios: Partial<Cita>) => e.citas.map((c) => (c.id === id ? { ...c, ...cambios } : c));

  const conCobro = (e: Estado, clienta: string, concepto: string, monto: number, metodo: string): Estado => ({
    ...e,
    serie: e.serie + 1,
    cobros: [...e.cobros, { id: `m${e.serie}`, fecha: masDias(0), hora: horaActual(), clienta, concepto, monto, metodo }],
    puntos: clienta === CLIENTA ? e.puntos + Math.floor(monto / 10) : e.puntos,
  });

  function crearCita(s: Solicitud) {
    const cabina = cabinaLibre(estado, s.especialistaId, s.tratamientoId, s.fecha, s.hora);
    if (!cabina) return null;
    const precio = estado.precios[s.tratamientoId];
    const nuevo: Paquete | undefined =
      !s.paqueteId && s.sesiones !== 1
        ? { id: `k${estado.serie}`, clienta: s.clienta, tel: s.tel, tratamientoId: s.tratamientoId, especialistaId: s.especialistaId, total: s.sesiones, usadas: 0, precio: precioPaquete(precio, s.sesiones), pagado: false, comprado: masDias(0) }
        : undefined;
    const promo = estado.promos.find((p) => p.id === s.promoId && p.activa);
    const cita: Cita = {
      id: `c${estado.serie}`,
      clienta: s.clienta,
      tel: s.tel,
      tratamientoId: s.tratamientoId,
      especialistaId: s.especialistaId,
      cabina,
      fecha: s.fecha,
      hora: s.hora,
      estado: s.estado,
      precio: s.paqueteId ? 0 : nuevo ? nuevo.precio : conDescuento(precio, promo),
      paqueteId: s.paqueteId ?? nuevo?.id,
      cupon: !s.paqueteId && !nuevo ? promo?.codigo : undefined,
    };
    setEstado((e) => ({ ...e, serie: e.serie + 1, citas: [...e.citas, cita], paquetes: nuevo ? [...e.paquetes, nuevo] : e.paquetes }));
    return cita;
  }

  return {
    ...estado,
    estado,
    crearCita,
    siguienteSesion(p: Paquete) {
      const hueco = primerHueco(estado, p.especialistaId, p.tratamientoId, 7);
      if (!hueco || !porAgendar(estado, p)) return null;
      return crearCita({ clienta: p.clienta, tel: p.tel, tratamientoId: p.tratamientoId, especialistaId: p.especialistaId, ...hueco, estado: "pendiente", sesiones: 1, paqueteId: p.id });
    },
    reprogramar(id: string, fecha: string, hora: string) {
      setEstado((e) => {
        const c = e.citas.find((x) => x.id === id);
        const cabina = c && cabinaLibre(e, c.especialistaId, c.tratamientoId, fecha, hora, id);
        return cabina ? { ...e, citas: cambiarCita(e, id, { fecha, hora, cabina, estado: "pendiente" }) } : e;
      });
    },
    confirmar(id: string) {
      setEstado((e) => ({ ...e, citas: cambiarCita(e, id, { estado: "confirmada" }) }));
    },
    pasarACabina(id: string) {
      setEstado((e) => ({ ...e, citas: cambiarCita(e, id, { estado: "cabina" }) }));
    },
    finalizar(id: string, metodo: string) {
      setEstado((e) => {
        const c = e.citas.find((x) => x.id === id);
        if (!c || c.estado === "finalizada") return e;
        const p = e.paquetes.find((x) => x.id === c.paqueteId);
        const monto = p ? (p.pagado ? 0 : p.precio) : c.precio;
        const siguiente: Estado = {
          ...e,
          citas: cambiarCita(e, id, { estado: "finalizada" }),
          paquetes: e.paquetes.map((x) => (x.id === p?.id ? { ...x, pagado: true, usadas: Math.min(x.total, x.usadas + 1) } : x)),
        };
        const concepto = p ? `Paquete de ${p.total} sesiones de ${tratamiento(p.tratamientoId).corto}` : tratamiento(c.tratamientoId).nombre;
        return monto > 0 ? conCobro(siguiente, c.clienta, concepto, monto, metodo) : siguiente;
      });
    },
    descontarSesion(id: string) {
      setEstado((e) => {
        const p = e.paquetes.find((x) => x.id === id);
        if (!p || !paqueteActivo(p)) return e;
        const deHoy = e.citas.find((c) => c.paqueteId === id && c.fecha === masDias(0) && c.estado !== "finalizada");
        return {
          ...e,
          paquetes: e.paquetes.map((x) => (x.id === id ? { ...x, usadas: x.usadas + 1 } : x)),
          citas: deHoy ? cambiarCita(e, deHoy.id, { estado: "finalizada" }) : e.citas,
        };
      });
    },
    venderPaquete(clienta: string, tel: string, tratamientoId: TratamientoId, sesiones: Sesiones, metodo: string) {
      setEstado((e) => {
        const monto = precioPaquete(e.precios[tratamientoId], sesiones);
        const nuevo: Paquete = { id: `k${e.serie}`, clienta, tel, tratamientoId, especialistaId: quienesAtienden(tratamientoId)[0].id, total: sesiones, usadas: 0, precio: monto, pagado: true, comprado: masDias(0) };
        return conCobro({ ...e, serie: e.serie + 1, paquetes: [nuevo, ...e.paquetes] }, clienta, `Paquete de ${sesiones} sesiones de ${tratamiento(tratamientoId).corto}`, monto, metodo);
      });
    },
    bloquear(especialistaId: EspecialistaId, fecha: string, hora: string, motivo: string) {
      setEstado((e) => ({ ...e, serie: e.serie + 1, bloqueos: [...e.bloqueos, { id: `b${e.serie}`, especialistaId, fecha, hora, motivo }] }));
    },
    liberar(id: string) {
      setEstado((e) => ({ ...e, bloqueos: e.bloqueos.filter((b) => b.id !== id) }));
    },
    alternarPromo(id: string) {
      setEstado((e) => ({ ...e, promos: e.promos.map((p) => (p.id === id ? { ...p, activa: !p.activa } : p)) }));
    },
    crearPromo(titulo: string, porcentaje: number, tratamientoId: TratamientoId | "todos") {
      setEstado((e) => ({
        ...e,
        serie: e.serie + 1,
        promos: [{ id: `r${e.serie}`, titulo, porcentaje, tratamientoId, grupo: "Temporada", codigo: `AURA${porcentaje}-${e.serie}`, detalle: tratamientoId === "todos" ? "En cualquier sesión individual." : `En ${tratamiento(tratamientoId).nombre}.`, activa: true }, ...e.promos],
      }));
    },
    ponerPrecio(id: TratamientoId, precio: number) {
      setEstado((e) => ({ ...e, precios: { ...e.precios, [id]: Math.max(50, precio) } }));
    },
    editarFicha(cambios: Partial<Ficha>) {
      setEstado((e) => ({ ...e, ficha: { ...e.ficha, ...cambios } }));
    },
  };
}

export type Aura = ReturnType<typeof useAura>;
