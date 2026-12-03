import { useEffect, useState } from "react";
import {
  CANJES,
  PRODUCTOS,
  STOCK_BAJO,
  claveStock,
  experiencia,
  fecha,
  horaActual,
  hoyIso,
  momento,
  producto,
  sumarDias,
  tonoDe,
  type Acabado,
  type CanjeId,
  type ExperienciaId,
  type Franja,
  type Piel,
  type Subtono,
} from "./datos";

export type Ficha = { tonoId: string; subtono: Subtono; piel: Piel; acabado: Acabado; alergias: string };
export type Datos = { nombre: string; whatsapp: string; correo: string; zona: string; cumple: string; especialista: string; horario: Franja; contacto: "WhatsApp" | "Llamada" | "Correo"; notaSalon: string };
export type Promo = { id: string; titulo: string; detalle: string; codigo: string; vence: string; activa: boolean };

export type Estado = "Por confirmar" | "Apartado confirmado" | "Entregado" | "Cita agendada" | "Atendida";
export type Turno = { fecha: string; horaCita: string; cabina: string; especialista: string };

type Comun = { codigo: string; propia: boolean; nombre: string; whatsapp: string; creada: string; hora: string; nota: string; cupon: string; estado: Estado };
export type Apartado = Comun & { tipo: "apartado"; productoId: string; tonoId: string };
export type Cita = Comun & Turno & { tipo: "cita"; experienciaId: ExperienciaId; franja: Franja };
export type Solicitud = Apartado | Cita;

export type PedidoNuevo =
  | Pick<Apartado, "tipo" | "nombre" | "whatsapp" | "nota" | "cupon" | "productoId" | "tonoId">
  | Pick<Cita, "tipo" | "nombre" | "whatsapp" | "nota" | "cupon" | "experienciaId" | "fecha" | "franja">;

export type CitaDirecta = Pick<Cita, "nombre" | "whatsapp" | "experienciaId"> & Turno;

export type Movimiento = { id: string; fecha: string; hora: string; concepto: string; puntos: number; codigo?: string };
export type Venta = { fecha: string; monto: number };
export type Visita = { id: string; fecha: string; hora: string; titulo: string; detalle: string; monto: number };
export type Compra = { id: string; fecha: string; hora: string; productoId: string; tonoId: string; monto: number };

type Ambar = {
  sembrado: string;
  datos: Datos;
  ficha: Ficha;
  stock: Record<string, number>;
  promos: Promo[];
  activados: string[];
  solicitudes: Solicitud[];
  movimientos: Movimiento[];
  ventas: Venta[];
  visitas: Visita[];
  compras: Compra[];
};

export const NIVEL = "Ámbar Gold";
export const META_PUNTOS = 2000;
export const CLIENTAS_VIP = ["5512 4087", "5544 1290", "4478 3321", "5021 9087", "4120 7753"];

const soloDigitos = (t: string) => t.replace(/\D/g, "");

export const resumenSolicitud = (s: Solicitud) =>
  s.tipo === "apartado" ? `${producto(s.productoId).nombre}, ${tonoDe(s.productoId, s.tonoId).nombre}` : experiencia(s.experienciaId).nombre;

export const cuandoCita = (c: Cita) => (c.horaCita ? momento(c.horaCita, c.fecha) : `${fecha(c.fecha)}, ${c.franja.toLowerCase()}`);

function semillas(hoy: string): Ambar {
  const fijos: Record<string, number> = { "base:c3": 0, "base:o2": 0, "corrector:f1": 0, "balsamo:cereza": 0, "base:n2": 2, "corrector:c2": 2, "rubor:ciruela": 1 };
  const stock: Record<string, number> = {};
  PRODUCTOS.forEach((p) =>
    p.tonos.forEach((t, i) => {
      const clave = claveStock(p.id, t.id);
      stock[clave] = fijos[clave] ?? 4 + ((i * 5 + p.precio) % 9);
    }),
  );
  const hace = (dias: number) => sumarDias(hoy, -dias);
  const comun = { propia: false, creada: hoy, nota: "", cupon: "" };
  const sinTurno = { horaCita: "", cabina: "", especialista: "" };
  const sofia = { propia: true, nombre: "Sofía Castellanos", whatsapp: "5512 4087" };
  return {
    sembrado: hoy,
    datos: {
      nombre: sofia.nombre,
      whatsapp: sofia.whatsapp,
      correo: "sofia.castellanos@example.com",
      zona: "Zona 15, Ciudad de Guatemala",
      cumple: "1995-03-18",
      especialista: "Gaby Monzón",
      horario: "Por la tarde",
      contacto: "WhatsApp",
      notaSalon: "Prefiero cabina tranquila y café sin azúcar.",
    },
    ficha: { tonoId: "c2", subtono: "Cálido", piel: "Mixta", acabado: "Luminoso natural", alergias: "Sensibilidad a fragancias fuertes." },
    stock,
    activados: [],
    promos: [
      { id: "p1", titulo: "15% en la reposición de tu base", detalle: "Al apartar el mismo tono que ya usas.", codigo: "REPOSICION15", vence: sumarDias(hoy, 28), activa: true },
      { id: "p2", titulo: "Regalo de cumpleaños en el salón", detalle: "Un bálsamo labial al visitarnos en tu mes.", codigo: "CUMPLEAMBAR", vence: sumarDias(hoy, 60), activa: true },
      { id: "p3", titulo: "2x1 en diagnóstico con una amiga", detalle: "Dos diagnósticos de colorimetría por el precio de uno.", codigo: "AMIGAS2X1", vence: sumarDias(hoy, 14), activa: true },
      { id: "p4", titulo: "Ritual de piel antes de tu evento", detalle: "Q75 menos al sumarlo a un maquillaje social.", codigo: "PIELLISTA", vence: sumarDias(hoy, 45), activa: false },
    ],
    solicitudes: [
      { ...comun, tipo: "apartado", codigo: "AM-2045", nombre: "Andrea Morales", whatsapp: "5544 1290", hora: "11:20", productoId: "base", tonoId: "n2", nota: "Paso a recogerlo el sábado.", estado: "Por confirmar" },
      { ...comun, ...sinTurno, tipo: "cita", codigo: "AM-2044", nombre: "María José Castillo", whatsapp: "4478 3321", hora: "10:05", experienciaId: "social", fecha: sumarDias(hoy, 2), franja: "Por la tarde", estado: "Por confirmar" },
      { ...comun, tipo: "cita", codigo: "AM-2043", nombre: "Lucía Herrera", whatsapp: "5021 9087", hora: "08:40", experienciaId: "ritual", fecha: hoy, franja: "Por la tarde", horaCita: "16:00", cabina: "Cabina 2", especialista: "Majo Lemus", estado: "Cita agendada" },
      { ...comun, tipo: "cita", codigo: "AM-2042", nombre: "Paola Estrada", whatsapp: "4120 7753", creada: hace(2), hora: "15:10", experienciaId: "social", fecha: hoy, franja: "Por la mañana", horaCita: "10:30", cabina: "Cabina 1", especialista: "Gaby Monzón", estado: "Atendida" },
      { ...comun, ...sofia, tipo: "cita", codigo: "AM-2041", creada: hace(3), hora: "19:02", experienciaId: "social", fecha: sumarDias(hoy, 6), franja: "Por la tarde", horaCita: "16:00", cabina: "Cabina 1", especialista: "Gaby Monzón", estado: "Cita agendada" },
      { ...comun, ...sofia, tipo: "apartado", codigo: "AM-2040", creada: hace(1), hora: "18:15", productoId: "serum", tonoId: "unico", estado: "Apartado confirmado" },
    ],
    movimientos: [
      { id: "m1", fecha: hace(24), hora: "17:20", concepto: "Maquillaje Social de Larga Duración", puntos: 425 },
      { id: "m2", fecha: hace(61), hora: "10:30", concepto: "Base HD Líquida", puntos: 245 },
      { id: "m3", fecha: hace(61), hora: "10:31", concepto: "Rubor en Crema", puntos: 135 },
      { id: "m4", fecha: hace(96), hora: "09:45", concepto: "Diagnóstico de Colorimetría y Tono", puntos: 175 },
      { id: "m5", fecha: hace(96), hora: "09:50", concepto: "Bálsamo Labial", puntos: 89 },
      { id: "m6", fecha: hace(96), hora: "09:51", concepto: "Bienvenida al programa", puntos: 171 },
    ],
    ventas: [
      { fecha: hoy, monto: 425 },
      { fecha: hoy, monto: 380 },
      { fecha: hoy, monto: 195 },
    ],
    visitas: [
      { id: "v1", fecha: hace(24), hora: "16:00", titulo: "Maquillaje Social de Larga Duración", detalle: "Boda en Antigua, con Gaby Monzón.", monto: 425 },
      { id: "v2", fecha: hace(96), hora: "09:00", titulo: "Diagnóstico de Colorimetría y Tono", detalle: "Subtono cálido confirmado, con Fer Castillo.", monto: 175 },
    ],
    compras: [
      { id: "c1", fecha: hace(61), hora: "10:30", productoId: "base", tonoId: "c2", monto: 245 },
      { id: "c2", fecha: hace(61), hora: "10:31", productoId: "rubor", tonoId: "durazno", monto: 135 },
      { id: "c3", fecha: hace(96), hora: "09:50", productoId: "balsamo", tonoId: "canela", monto: 89 },
    ],
  };
}

const LLAVE = "jzet-ambar-salon";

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

const siguienteCodigo = (a: Ambar) => `AM-${Math.max(...a.solicitudes.map((s) => Number(s.codigo.slice(3)))) + 1}`;

function cobrar(a: Ambar, s: Solicitud): Ambar {
  if (!(s.estado === "Apartado confirmado" || s.estado === "Cita agendada")) return a;
  const hoy = hoyIso();
  const hora = horaActual();
  const monto = s.tipo === "apartado" ? producto(s.productoId).precio : experiencia(s.experienciaId).precio;
  const cerrada: Solicitud = { ...s, estado: s.tipo === "apartado" ? "Entregado" : "Atendida" };
  const base = { ...a, ventas: [...a.ventas, { fecha: hoy, monto }], solicitudes: a.solicitudes.map((x) => (x.codigo === s.codigo ? cerrada : x)) };
  if (!s.propia) return base;
  return {
    ...base,
    movimientos: [{ id: s.codigo, fecha: hoy, hora, concepto: resumenSolicitud(s), puntos: monto }, ...a.movimientos],
    compras: s.tipo === "apartado" ? [{ id: s.codigo, fecha: hoy, hora, productoId: s.productoId, tonoId: s.tonoId, monto }, ...a.compras] : a.compras,
    visitas: s.tipo === "cita" ? [{ id: s.codigo, fecha: s.fecha, hora: s.horaCita, titulo: resumenSolicitud(s), detalle: `Atendida por ${s.especialista}, ${s.cabina}.`, monto }, ...a.visitas] : a.visitas,
  };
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
  const puntos = ambar.movimientos.reduce((s, m) => s + m.puntos, 0);
  const citas = ambar.solicitudes.filter((s): s is Cita => s.tipo === "cita");
  const apartados = ambar.solicitudes.filter((s): s is Apartado => s.tipo === "apartado");
  const existencias = (productoId: string, tonoId: string) => ambar.stock[claveStock(productoId, tonoId)] ?? 0;
  const cambiar = (codigo: string, cambio: (s: Solicitud) => Solicitud) =>
    setAmbar((a) => ({ ...a, solicitudes: a.solicitudes.map((s) => (s.codigo === codigo ? cambio(s) : s)) }));
  const choque = (t: Turno, salvo = "") =>
    citas.some((c) => c.codigo !== salvo && c.estado === "Cita agendada" && c.fecha === t.fecha && c.horaCita === t.horaCita && (c.cabina === t.cabina || c.especialista === t.especialista));

  return {
    ...ambar,
    vigentes,
    puntos,
    citas,
    apartados,
    existencias,
    choque,
    proximaCita: citas.filter((c) => c.propia && c.estado === "Cita agendada" && c.fecha >= hoy).sort((a, b) => (a.fecha + a.horaCita).localeCompare(b.fecha + b.horaCita))[0],
    resumen: {
      citasHoy: citas.filter((c) => c.fecha === hoy && (c.estado === "Cita agendada" || c.estado === "Atendida")).length,
      apartadosPorConfirmar: apartados.filter((s) => s.estado === "Por confirmar").length,
      ventasHoy: ambar.ventas.filter((v) => v.fecha === hoy).reduce((s, v) => s + v.monto, 0),
      stockBajo: Object.values(ambar.stock).filter((n) => n <= STOCK_BAJO).length,
      porAtender: ambar.solicitudes.filter((s) => s.estado === "Por confirmar").length,
    },
    solicitar(nueva: PedidoNuevo) {
      const codigo = siguienteCodigo(ambar);
      const comun = { codigo, propia: soloDigitos(nueva.whatsapp) === soloDigitos(ambar.datos.whatsapp), creada: hoy, hora: horaActual(), estado: "Por confirmar" as const };
      const solicitud: Solicitud = nueva.tipo === "cita" ? { ...nueva, ...comun, horaCita: "", cabina: "", especialista: "" } : { ...nueva, ...comun };
      setAmbar((a) => ({ ...a, activados: a.activados.filter((c) => c !== nueva.cupon), solicitudes: [solicitud, ...a.solicitudes] }));
      return codigo;
    },
    crearCita(nueva: CitaDirecta) {
      if (choque(nueva)) return false;
      const cita: Cita = {
        ...nueva,
        tipo: "cita",
        codigo: siguienteCodigo(ambar),
        propia: soloDigitos(nueva.whatsapp) === soloDigitos(ambar.datos.whatsapp),
        creada: hoy,
        hora: horaActual(),
        nota: "",
        cupon: "",
        franja: nueva.horaCita < "12:00" ? "Por la mañana" : nueva.horaCita < "14:00" ? "Al mediodía" : "Por la tarde",
        estado: "Cita agendada",
      };
      setAmbar((a) => ({ ...a, solicitudes: [cita, ...a.solicitudes] }));
      return true;
    },
    agendarCita(codigo: string, turno: Turno) {
      if (choque(turno, codigo)) return;
      cambiar(codigo, (s) => (s.tipo === "cita" ? { ...s, ...turno, estado: "Cita agendada" } : s));
    },
    reprogramar: (codigo: string, dia: string, franja: Franja) =>
      cambiar(codigo, (s) => (s.tipo === "cita" ? { ...s, fecha: dia, franja, horaCita: "", cabina: "", especialista: "", estado: "Por confirmar" } : s)),
    confirmarApartado(s: Apartado) {
      if (s.estado !== "Por confirmar" || !existencias(s.productoId, s.tonoId)) return;
      const clave = claveStock(s.productoId, s.tonoId);
      setAmbar((a) => ({
        ...a,
        stock: { ...a.stock, [clave]: a.stock[clave] - 1 },
        solicitudes: a.solicitudes.map((x) => (x.codigo === s.codigo ? { ...x, estado: "Apartado confirmado" } : x)),
      }));
    },
    cobrar: (s: Solicitud) => setAmbar((a) => cobrar(a, s)),
    canjear(id: CanjeId) {
      const canje = CANJES.find((c) => c.id === id)!;
      if (puntos < canje.puntos) return;
      const codigo = `CANJE-${100 + ambar.movimientos.filter((m) => m.puntos < 0).length + 1}`;
      setAmbar((a) => ({ ...a, movimientos: [{ id: codigo, codigo, fecha: hoy, hora: horaActual(), concepto: `Canje: ${canje.nombre}`, puntos: -canje.puntos }, ...a.movimientos] }));
    },
    guardarDatos: (cambios: Partial<Datos>) => setAmbar((a) => ({ ...a, datos: { ...a.datos, ...cambios } })),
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
