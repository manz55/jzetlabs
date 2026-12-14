import { useEffect, useState } from "react";
import {
  ALERTA_KM,
  BONO_EVIDENCIA,
  BONO_PUNTUALIDAD,
  BONO_RUTA,
  CRITICO_KM,
  DESCUENTO,
  EVIDENCIAS_PARA_META,
  FOTOS_MUESTRA,
  HISTORICO_PUNTUAL,
  HISTORICO_TOTAL,
  HORA_LIMITE,
  PRECIO_GALON,
  buscarPunto,
  hora,
  hoyIso,
  inicioDelDia,
  km,
  type Punto,
} from "./datos";

export type Colaborador = {
  id: string;
  nombre: string;
  cargo: string;
  puntoId: string;
  salario: number;
  pctGeocerca: number;
  entrada?: number;
  tarde?: boolean;
  lat?: number;
  lon?: number;
};

export type Vehiculo = {
  id: string;
  nombre: string;
  placa: string;
  pilotoId: string;
  km: number;
  proximo: number;
  intervalo: number;
  ritmo: number;
  rendimiento: number;
  costoServicio: number;
  ultimoServicio?: number;
};

export type Evidencia = { id: string; colaboradorId: string; puntoId: string; ts: number; nota: string; foto: string; tipo: string };
export type TipoAlerta = "llegada" | "mantenimiento" | "evidencia" | "tardanza";
export type Notificacion = { id: string; tipo: TipoAlerta; texto: string; ts: number; leida: boolean };

type Campo = { sembrado: string; colaboradores: Colaborador[]; vehiculos: Vehiculo[]; evidencias: Evidencia[]; notificaciones: Notificacion[] };

const FOTO_TRABAJO = FOTOS_MUESTRA[0].foto;
const FOTO_ENTREGA = FOTOS_MUESTRA[1].foto;

// Solo el turno de mañana (hasta las 12:00) se compara contra la hora límite de entrada.
const esTardia = (ms: number) => {
  const d = new Date(ms);
  return d.getHours() < 12 && d.getHours() * 60 + d.getMinutes() > HORA_LIMITE * 60;
};

function semillas(): Campo {
  const inicio = inicioDelDia();
  const ahora = Date.now();
  const a = (h: number, m: number) => inicio + (h * 60 + m) * 60_000;
  const hace = (minutos: number) => Math.max(ahora - minutos * 60_000, inicio + 60_000);
  const c = (id: string, nombre: string, cargo: string, puntoId: string, salario: number, pctGeocerca: number, entrada?: number): Colaborador => {
    const punto = buscarPunto(puntoId);
    return {
      id, nombre, cargo, puntoId, salario, pctGeocerca, entrada,
      tarde: entrada === undefined ? undefined : esTardia(entrada),
      lat: entrada === undefined ? undefined : punto.lat + (Number(id.slice(1)) % 5) * 0.00006,
      lon: entrada === undefined ? undefined : punto.lon - (Number(id.slice(1)) % 4) * 0.00007,
    };
  };
  const ev = (n: number, colaboradorId: string, puntoId: string, h: number, m: number, nota: string, foto: string, tipo: string): Evidencia => ({ id: `e${n}`, colaboradorId, puntoId, ts: a(h, m), nota, foto, tipo });
  const evidencias: Evidencia[] = [
    ev(1, "c3", "zona10", 7, 48, "Tablero eléctrico del primer nivel conectado y rotulado.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(2, "c3", "zona10", 9, 15, "Canalización lista para fundir losa.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(3, "c3", "zona10", 10, 40, "Inspección con el cliente, sin observaciones.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(4, "c4", "zona10", 8, 5, "Cableado del cuarto de máquinas terminado.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(5, "c4", "zona10", 10, 22, "Pruebas de continuidad aprobadas.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(6, "c5", "mixco", 7, 50, "Despacho de 14 cajas a ruta sur verificado.", FOTO_ENTREGA, "Entrega verificada"),
    ev(7, "c5", "mixco", 9, 30, "Segundo despacho cargado y sellado.", FOTO_ENTREGA, "Entrega verificada"),
    ev(8, "c6", "mixco", 8, 10, "Recepción de mercadería con factura 4471.", FOTO_ENTREGA, "Entrega verificada"),
    ev(9, "c7", "mixco", 8, 40, "Entrega en Villa Nueva firmada por el cliente.", FOTO_ENTREGA, "Entrega verificada"),
    ev(10, "c7", "mixco", 10, 5, "Entrega en Zona 5 recibida por bodega.", FOTO_ENTREGA, "Entrega verificada"),
    ev(11, "c8", "cayala", 9, 12, "Instalación del punto de red en recepción.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(12, "c9", "cayala", 8, 25, "Montaje de luminarias en sala de reuniones.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(13, "c9", "cayala", 10, 18, "Retiro de escombro y limpieza del área.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(14, "c10", "cayala", 8, 55, "Cambio de breaker principal en local 3.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(15, "c10", "cayala", 10, 30, "Prueba de carga final con el administrador.", FOTO_TRABAJO, "Trabajo técnico completado"),
    ev(16, "c11", "carretera", 8, 20, "Entrega en bodega de Km 14 sin faltantes.", FOTO_ENTREGA, "Entrega verificada"),
    ev(17, "c2", "carretera", 8, 35, "Entrega en Santa Catarina Pinula verificada.", FOTO_ENTREGA, "Entrega verificada"),
    ev(18, "c2", "carretera", 10, 10, "Segunda entrega en Fraijanes recibida.", FOTO_ENTREGA, "Entrega verificada"),
  ];
  return {
    sembrado: hoyIso(),
    colaboradores: [
      c("c1", "Carlos Mendoza", "Técnico de Campo", "zona10", 3900, 100),
      c("c2", "Luis Hernández", "Piloto y Soporte", "carretera", 3400, 100, a(7, 41)),
      c("c3", "Andrea Cifuentes", "Supervisora de obra", "zona10", 5500, 100, a(7, 12)),
      c("c4", "Brandon Ixcoy", "Técnico de Campo", "zona10", 3300, 100, a(7, 25)),
      c("c5", "Silvia Paz", "Coordinadora de logística", "mixco", 4700, 100, a(7, 5)),
      c("c6", "Wilfredo Chávez", "Bodeguero", "mixco", 3000, 100, a(7, 18)),
      c("c7", "Josué Tzul", "Piloto y Soporte", "mixco", 3200, 96, a(7, 32)),
      c("c8", "Marlon Gómez", "Técnico de Campo", "cayala", 3300, 91, a(8, 24)),
      c("c9", "Daniela Ramírez", "Instaladora", "cayala", 3100, 100, a(7, 40)),
      c("c10", "Kevin Sandoval", "Técnico de Campo", "cayala", 3300, 100, a(7, 51)),
      c("c11", "Rony Alvarado", "Piloto", "carretera", 3000, 100, a(7, 22)),
      c("c12", "Estuardo López", "Técnico de Campo", "carretera", 3450, 100, a(7, 36)),
    ],
    vehiculos: [
      { id: "v1", nombre: "Toyota Hilux", placa: "P-482JKL", pilotoId: "c2", km: 14820, proximo: 15000, intervalo: 5000, ritmo: 85, rendimiento: 24, costoServicio: 1150 },
      { id: "v2", nombre: "Panel Hyundai H100", placa: "C-819BTR", pilotoId: "c7", km: 41200, proximo: 45000, intervalo: 5000, ritmo: 110, rendimiento: 22, costoServicio: 1400 },
      { id: "v3", nombre: "Suzuki Ertiga", placa: "P-903MNV", pilotoId: "c11", km: 59780, proximo: 60000, intervalo: 5000, ritmo: 70, rendimiento: 35, costoServicio: 950 },
      { id: "v4", nombre: "Pickup Nissan NP300", placa: "P-215KLP", pilotoId: "c1", km: 24610, proximo: 25000, intervalo: 5000, ritmo: 95, rendimiento: 26, costoServicio: 1050 },
    ],
    evidencias,
    notificaciones: [
      { id: "n5", tipo: "mantenimiento", texto: "Suzuki Ertiga P-903MNV: faltan 220 km para el servicio de 60,000 km.", ts: hace(52), leida: false },
      { id: "n4", tipo: "mantenimiento", texto: "Toyota Hilux P-482JKL: faltan 180 km para el servicio de 15,000 km.", ts: hace(35), leida: false },
      { id: "n3", tipo: "tardanza", texto: "Marlon Gómez marcó a las 08:24 en Cliente Cayalá, 24 minutos después del límite.", ts: a(8, 24), leida: false },
      { id: "n2", tipo: "evidencia", texto: "Andrea Cifuentes subió evidencia en Proyecto Zona 10.", ts: a(10, 40), leida: true },
      { id: "n1", tipo: "llegada", texto: "Luis Hernández llegó a Ruta Carretera a El Salvador.", ts: a(7, 41), leida: true },
    ],
  };
}

const LLAVE = "jzet-controlop-1";

function leer(): Campo {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Campo | null;
    if (guardado?.sembrado === hoyIso()) return guardado;
  } catch {
    return semillas();
  }
  return semillas();
}

export const restantes = (v: Vehiculo) => v.proximo - v.km;
export const estadoVehiculo = (v: Vehiculo): "bien" | "alerta" | "critico" => (restantes(v) < CRITICO_KM ? "critico" : restantes(v) < ALERTA_KM ? "alerta" : "bien");
export const avanceServicio = (v: Vehiculo) => Math.min(100, Math.max(0, ((v.km - (v.proximo - v.intervalo)) / v.intervalo) * 100));
export const diasParaServicio = (v: Vehiculo) => Math.max(0, Math.round(restantes(v) / v.ritmo));
export const gastoCombustible = (v: Vehiculo) => Math.round(((v.ritmo * 30) / v.rendimiento) * PRECIO_GALON);
export const gastoMantenimiento = (v: Vehiculo) => (diasParaServicio(v) <= 30 ? v.costoServicio : 0);

export const calcularPersona = (c: Colaborador, evidencias: Evidencia[]) => {
  const propias = evidencias.filter((e) => e.colaboradorId === c.id).length;
  const presente = c.entrada !== undefined;
  const puntualidad = presente && c.pctGeocerca === 100 ? BONO_PUNTUALIDAD : 0;
  const ruta = propias >= EVIDENCIAS_PARA_META ? BONO_RUTA : 0;
  const porEvidencia = propias * BONO_EVIDENCIA;
  const descuento = c.tarde || (presente && propias === 0) ? DESCUENTO : 0;
  return { propias, presente, puntualidad, ruta, porEvidencia, descuento, neto: puntualidad + ruta + porEvidencia - descuento };
};

export const MOTIVO_DESCUENTO = (c: Colaborador, propias: number) => (c.tarde ? `Llegada tardía, ${hora(c.entrada!)}` : propias === 0 ? "Evidencia pendiente" : "");

export function useCampo() {
  const [t, setT] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(t));
    } catch {
      return;
    }
  }, [t]);

  const nuevaAlerta = (tipo: TipoAlerta, texto: string): Notificacion => ({ id: `n${Date.now()}${Math.random().toString(36).slice(2, 5)}`, tipo, texto, ts: Date.now(), leida: false });
  const nombreDe = (id: string) => t.colaboradores.find((c) => c.id === id)!.nombre;

  const personas = t.colaboradores.map((c) => ({ c, ...calcularPersona(c, t.evidencias) }));
  const presentes = t.colaboradores.filter((c) => c.entrada !== undefined);
  const aTiempo = presentes.filter((c) => !c.tarde).length;
  const nomina = t.colaboradores.reduce((s, c) => s + c.salario, 0);
  const resumen = {
    presentes: presentes.length,
    total: t.colaboradores.length,
    puntualidad: Math.round(((HISTORICO_PUNTUAL + aTiempo) / (HISTORICO_TOTAL + presentes.length)) * 100),
    alertasFlota: t.vehiculos.filter((v) => restantes(v) < ALERTA_KM).length,
    evidencias: t.evidencias.length,
    sinMarcar: t.colaboradores.length - presentes.length,
    noLeidas: t.notificaciones.filter((n) => !n.leida).length,
    bonos: personas.reduce((s, p) => s + p.puntualidad + p.ruta + p.porEvidencia, 0),
    descuentos: personas.reduce((s, p) => s + p.descuento, 0),
    nomina,
    proyeccion: nomina + personas.reduce((s, p) => s + p.neto, 0),
    geocerca: Math.round(t.colaboradores.reduce((s, c) => s + c.pctGeocerca, 0) / t.colaboradores.length),
    conEvidencia: Math.round((new Set(t.evidencias.map((e) => e.colaboradorId)).size / t.colaboradores.length) * 100),
  };

  return {
    ...t,
    personas,
    resumen,
    marcarEntrada(colaboradorId: string, puntoId: string, punto: Punto) {
      const ahora = new Date();
      const tarde = esTardia(ahora.getTime());
      const lat = punto.lat + (Math.random() - 0.5) * 0.0004;
      const lon = punto.lon + (Math.random() - 0.5) * 0.0004;
      const quien = nombreDe(colaboradorId);
      setT((x) => ({
        ...x,
        colaboradores: x.colaboradores.map((c) => (c.id === colaboradorId ? { ...c, puntoId, entrada: ahora.getTime(), tarde, lat, lon } : c)),
        notificaciones: [
          ...(tarde ? [nuevaAlerta("tardanza", `${quien} marcó a las ${hora(ahora.getTime())} en ${punto.nombre}, después del límite de las ${String(HORA_LIMITE).padStart(2, "0")}:00.`)] : []),
          nuevaAlerta("llegada", `${quien} llegó a ${punto.nombre}.`),
          ...x.notificaciones,
        ],
      }));
      return { lat, lon, ts: ahora.getTime(), tarde };
    },
    registrarKilometraje(colaboradorId: string, vehiculoId: string, kmFinal: number) {
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      const despues = { ...v, km: kmFinal, pilotoId: colaboradorId };
      const cruza = restantes(v) >= ALERTA_KM && restantes(despues) < ALERTA_KM;
      const texto = restantes(despues) < 0 ? `${v.nombre} ${v.placa} pasó el servicio de ${km(v.proximo)} por ${km(-restantes(despues))}.` : `${v.nombre} ${v.placa}: faltan ${km(restantes(despues))} para el servicio de ${km(v.proximo)}.`;
      setT((x) => ({
        ...x,
        vehiculos: x.vehiculos.map((y) => (y.id === vehiculoId ? despues : y)),
        notificaciones: cruza ? [nuevaAlerta("mantenimiento", texto), ...x.notificaciones] : x.notificaciones,
      }));
      return { cruza, texto, restantes: restantes(despues) };
    },
    enviarEvidencia(colaboradorId: string, nota: string, foto: string, tipo: string) {
      const c = t.colaboradores.find((y) => y.id === colaboradorId)!;
      const e: Evidencia = { id: `e${Date.now()}`, colaboradorId, puntoId: c.puntoId, ts: Date.now(), nota, foto, tipo };
      setT((x) => ({ ...x, evidencias: [...x.evidencias, e], notificaciones: [nuevaAlerta("evidencia", `${c.nombre} subió evidencia en ${buscarPunto(c.puntoId).nombre}.`), ...x.notificaciones] }));
    },
    registrarServicio(vehiculoId: string) {
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      setT((x) => ({ ...x, vehiculos: x.vehiculos.map((y) => (y.id === vehiculoId ? { ...y, proximo: y.km + y.intervalo, ultimoServicio: Date.now() } : y)) }));
      return v;
    },
    marcarLeida: (id: string) => setT((x) => ({ ...x, notificaciones: x.notificaciones.map((n) => (n.id === id ? { ...n, leida: true } : n)) })),
    marcarTodasLeidas: () => setT((x) => ({ ...x, notificaciones: x.notificaciones.map((n) => ({ ...n, leida: true })) })),
    restablecer: () => setT(semillas()),
  };
}

export type Controles = ReturnType<typeof useCampo>;
