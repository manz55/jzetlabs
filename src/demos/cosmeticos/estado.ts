import { useEffect, useState } from "react";
import {
  PRODUCTOS,
  claveStock,
  experiencia,
  fecha,
  horaActual,
  momento,
  producto,
  tonoDe,
  hoyIso,
  sumarDias,
  STOCK_BAJO,
  type Acabado,
  type ExperienciaId,
  type Franja,
  type Piel,
  type Subtono,
} from "./datos";

export type Ficha = { tonoId: string; subtono: Subtono; piel: Piel; acabado: Acabado; alergias: string };
export type Clienta = { nombre: string; whatsapp: string; nivel: "Ámbar Gold" | "Ámbar Rosa"; puntos: number };
export type Promo = { id: string; titulo: string; detalle: string; codigo: string; vence: string; activa: boolean };

export const ESTADOS = ["Por confirmar", "Apartado confirmado", "Cita agendada"] as const;
export type Estado = (typeof ESTADOS)[number];

type Comun = { codigo: string; nombre: string; whatsapp: string; creada: string; hora: string; nota: string; cupon: string; estado: Estado };
export type Apartado = Comun & { tipo: "apartado"; productoId: string; tonoId: string };
export type Cita = Comun & { tipo: "cita"; experienciaId: ExperienciaId; fecha: string; franja: Franja; horaCita: string };
export type Solicitud = Apartado | Cita;

export type PedidoNuevo =
  | Pick<Apartado, "tipo" | "nombre" | "whatsapp" | "nota" | "cupon" | "productoId" | "tonoId">
  | Pick<Cita, "tipo" | "nombre" | "whatsapp" | "nota" | "cupon" | "experienciaId" | "fecha" | "franja">;

type Ambar = { sembrado: string; ficha: Ficha; stock: Record<string, number>; promos: Promo[]; activados: string[]; solicitudes: Solicitud[] };

export const SOFIA: Clienta = { nombre: "Sofía Castellanos", whatsapp: "5512 4087", nivel: "Ámbar Gold", puntos: 1240 };
export const META_PUNTOS = 2000;

export const CLIENTAS: Clienta[] = [
  SOFIA,
  { nombre: "Andrea Morales", whatsapp: "5544 1290", nivel: "Ámbar Gold", puntos: 1675 },
  { nombre: "María José Castillo", whatsapp: "4478 3321", nivel: "Ámbar Rosa", puntos: 620 },
  { nombre: "Lucía Herrera", whatsapp: "5021 9087", nivel: "Ámbar Rosa", puntos: 485 },
  { nombre: "Paola Estrada", whatsapp: "4120 7753", nivel: "Ámbar Gold", puntos: 1430 },
];

export const historial = (hoy: string) => [
  { fecha: sumarDias(hoy, -24), hora: "16:00", titulo: "Maquillaje Social de Larga Duración", detalle: "Boda en Antigua. Usamos Arena Cálido 04 y rubor Durazno.", monto: 425 },
  { fecha: sumarDias(hoy, -61), hora: "10:30", titulo: "Base HD Líquida, Arena Cálido 04", detalle: "Comprada en el estudio.", monto: 245 },
  { fecha: sumarDias(hoy, -96), hora: "09:00", titulo: "Diagnóstico de Colorimetría y Tono", detalle: "Subtono cálido confirmado. Piel mixta.", monto: 175 },
  { fecha: sumarDias(hoy, -96), hora: "09:50", titulo: "Bálsamo Labial, Canela", detalle: "Comprado en el estudio.", monto: 89 },
];

function semillas(hoy: string): Ambar {
  const fijos: Record<string, number> = { "base:c3": 0, "base:o2": 0, "corrector:f1": 0, "balsamo:cereza": 0, "base:n2": 2, "corrector:c2": 2, "rubor:ciruela": 1 };
  const stock: Record<string, number> = {};
  PRODUCTOS.forEach((p) =>
    p.tonos.forEach((t, i) => {
      const clave = claveStock(p.id, t.id);
      stock[clave] = fijos[clave] ?? 4 + ((i * 5 + p.precio) % 9);
    }),
  );
  const comun = { creada: hoy, nota: "", cupon: "" };
  return {
    sembrado: hoy,
    ficha: { tonoId: "c2", subtono: "Cálido", piel: "Mixta", acabado: "Luminoso natural", alergias: "Sensibilidad a fragancias fuertes." },
    stock,
    activados: [],
    promos: [
      { id: "p1", titulo: "15% en la reposición de tu base", detalle: "Al apartar el mismo tono que ya usas.", codigo: "REPOSICION15", vence: sumarDias(hoy, 28), activa: true },
      { id: "p2", titulo: "Regalo de cumpleaños en estudio", detalle: "Un bálsamo labial al visitarnos en tu mes.", codigo: "CUMPLEAMBAR", vence: sumarDias(hoy, 60), activa: true },
      { id: "p3", titulo: "2x1 en diagnóstico con una amiga", detalle: "Dos diagnósticos de colorimetría por el precio de uno.", codigo: "AMIGAS2X1", vence: sumarDias(hoy, 14), activa: true },
      { id: "p4", titulo: "Ritual de piel antes de tu evento", detalle: "Q75 menos al sumarlo a un maquillaje social.", codigo: "PIELLISTA", vence: sumarDias(hoy, 45), activa: false },
    ],
    solicitudes: [
      { ...comun, tipo: "apartado", codigo: "AM-2043", nombre: "Andrea Morales", whatsapp: "5544 1290", hora: "11:20", productoId: "base", tonoId: "n2", nota: "Paso a recogerlo el sábado.", estado: "Por confirmar" },
      { ...comun, tipo: "cita", codigo: "AM-2042", nombre: "María José Castillo", whatsapp: "4478 3321", hora: "10:05", experienciaId: "social", fecha: sumarDias(hoy, 2), franja: "Por la tarde", horaCita: "", estado: "Por confirmar" },
      { ...comun, tipo: "cita", codigo: "AM-2041", nombre: "Lucía Herrera", whatsapp: "5021 9087", hora: "08:40", experienciaId: "ritual", fecha: hoy, franja: "Por la tarde", horaCita: "16:00", estado: "Cita agendada" },
      { ...comun, tipo: "apartado", codigo: "AM-2040", nombre: "Sofía Castellanos", whatsapp: SOFIA.whatsapp, creada: sumarDias(hoy, -1), hora: "18:15", productoId: "serum", tonoId: "unico", estado: "Apartado confirmado" },
    ],
  };
}

export const resumenSolicitud = (s: Solicitud) => {
  if (s.tipo === "apartado") return `${producto(s.productoId).nombre}, ${tonoDe(s.productoId, s.tonoId).nombre}`;
  return experiencia(s.experienciaId).nombre;
};

export const detalleSolicitud = (s: Solicitud) => {
  if (s.tipo === "apartado") return `Solicitado a las ${momento(s.hora, s.creada)}`;
  return s.horaCita ? `Cita: ${momento(s.horaCita, s.fecha)}` : `Pediste ${fecha(s.fecha)}, ${s.franja.toLowerCase()}`;
};

const LLAVE = "jzet-ambar-vip";

function leer(): Ambar {
  const hoy = hoyIso();
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Ambar | null;
    if (guardado?.sembrado === hoy) return guardado;
  } catch {
    return semillas(hoy);
  }
  return semillas(hoy);
}

export function useAmbar() {
  const [ambar, setAmbar] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(ambar));
    } catch {
      return;
    }
  }, [ambar]);

  const hoy = hoyIso();
  const vigentes = ambar.promos.filter((p) => p.activa && p.vence >= hoy);
  const existencias = (productoId: string, tonoId: string) => ambar.stock[claveStock(productoId, tonoId)] ?? 0;
  const cambiarSolicitud = (codigo: string, cambio: (s: Solicitud) => Solicitud) =>
    setAmbar((a) => ({ ...a, solicitudes: a.solicitudes.map((s) => (s.codigo === codigo ? cambio(s) : s)) }));
  const horaOcupada = (dia: string, hora: string) => ambar.solicitudes.some((s) => s.tipo === "cita" && s.estado === "Cita agendada" && s.fecha === dia && s.horaCita === hora);

  return {
    ...ambar,
    vigentes,
    existencias,
    horaOcupada,
    resumen: {
      apartadosHoy: ambar.solicitudes.filter((s) => s.tipo === "apartado" && s.creada === hoy).length,
      citas: ambar.solicitudes.filter((s) => s.tipo === "cita" && s.estado === "Cita agendada" && s.fecha >= hoy).length,
      clientas: CLIENTAS.length,
      vigentes: vigentes.length,
      porAtender: ambar.solicitudes.filter((s) => s.estado === "Por confirmar").length,
      stockBajo: Object.values(ambar.stock).filter((n) => n <= STOCK_BAJO).length,
    },
    solicitar(nueva: PedidoNuevo) {
      const codigo = `AM-${Math.max(...ambar.solicitudes.map((s) => Number(s.codigo.slice(3)))) + 1}`;
      const comun = { codigo, creada: hoy, hora: horaActual(), estado: "Por confirmar" as const };
      const solicitud: Solicitud = nueva.tipo === "cita" ? { ...nueva, ...comun, horaCita: "" } : { ...nueva, ...comun };
      setAmbar((a) => ({ ...a, activados: a.activados.filter((c) => c !== nueva.cupon), solicitudes: [solicitud, ...a.solicitudes] }));
      return codigo;
    },
    confirmarApartado(s: Apartado) {
      if (s.estado !== "Por confirmar" || !existencias(s.productoId, s.tonoId)) return;
      const clave = claveStock(s.productoId, s.tonoId);
      setAmbar((a) => ({
        ...a,
        stock: { ...a.stock, [clave]: a.stock[clave] - 1 },
        solicitudes: a.solicitudes.map((x) => (x.codigo === s.codigo ? { ...x, estado: "Apartado confirmado" } : x)),
      }));
    },
    agendarCita(codigo: string, dia: string, horaCita: string) {
      if (horaOcupada(dia, horaCita)) return;
      cambiarSolicitud(codigo, (s) => (s.tipo === "cita" ? { ...s, fecha: dia, horaCita, estado: "Cita agendada" } : s));
    },
    guardarFicha: (cambios: Partial<Ficha>) => setAmbar((a) => ({ ...a, ficha: { ...a.ficha, ...cambios } })),
    alternarCupon: (codigo: string) =>
      setAmbar((a) => ({ ...a, activados: a.activados.includes(codigo) ? a.activados.filter((c) => c !== codigo) : [...a.activados, codigo] })),
    alternarPromo: (id: string) => setAmbar((a) => ({ ...a, promos: a.promos.map((p) => (p.id === id ? { ...p, activa: !p.activa } : p)) })),
    crearPromo(promo: Omit<Promo, "id" | "activa">) {
      if (ambar.promos.some((p) => p.codigo === promo.codigo)) return false;
      setAmbar((a) => ({ ...a, promos: [{ ...promo, id: crypto.randomUUID(), activa: true }, ...a.promos] }));
      return true;
    },
    ajustarStock: (productoId: string, tonoId: string, paso: number) =>
      setAmbar((a) => {
        const clave = claveStock(productoId, tonoId);
        return { ...a, stock: { ...a.stock, [clave]: Math.max(0, a.stock[clave] + paso) } };
      }),
    restablecer: () => setAmbar(semillas(hoyIso())),
  };
}

export type Controles = ReturnType<typeof useAmbar>;
