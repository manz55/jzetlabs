import { useEffect, useState } from "react";
import obra from "@/assets/sistema/obra-cuadrilla.jpg";
import banco from "@/assets/demo-celulares/tecnico.jpg";
import perimetro from "@/assets/demo-hotel/corredor.jpg";
import type { TemaPanel } from "../panel";
import {
  ALERTA_KM,
  BONO_CUMPLIMIENTO,
  BONO_EVIDENCIA,
  BONO_PUNTUALIDAD,
  DESCUENTO,
  EVIDENCIAS_PARA_META,
  HORA_LIMITE,
  INGRESO_RECURRENTE,
  JORNADA_HORAS,
  PAGO_HORA_EXTRA,
  PRECIO_GALON,
  diaDesdeHoy,
  hoyIso,
  inicioDelDia,
  km,
  type Colaborador,
  type Cotizacion,
  type EstadoVehiculo,
  type EvidenciaFoto,
  type MarcajeGPS,
  type Notificacion,
  type OrdenMaterial,
  type OrigenMarcaje,
  type Proyecto,
  type TipoAlerta,
  type VehiculoFlota,
} from "./modelos";

export const TEMA: TemaPanel = { tinta: "#0f172a", linea: "#e2e8f0", fondo: "#ffffff", radio: "0.5rem" };

export const PROYECTOS: Proyecto[] = [
  { id: "p1", codigo: "PRJ-01", nombre: "Instalación CCTV IP y NVR 32 Canales", cliente: "Torre Corporativa Zona 10", lat: 14.5995, lon: -90.5133, presupuesto: 62500, manoDeObra: 21400 },
  { id: "p2", codigo: "PRJ-02", nombre: "Cableado Estructurado Cat6A y Rack Principal", cliente: "Bodega Mixco", lat: 14.6349, lon: -90.6064, presupuesto: 48000, manoDeObra: 14800 },
  { id: "p3", codigo: "PRJ-03", nombre: "Control de Acceso Biométrico y Fibra Óptica", cliente: "Plaza Cayalá", lat: 14.587, lon: -90.503, presupuesto: 38000, manoDeObra: 6200 },
];

export const FOTOS_MUESTRA = [
  { id: "cableado", nombre: "Tendido de cableado en obra", foto: obra },
  { id: "banco", nombre: "Prueba de equipo en banco", foto: banco },
  { id: "perimetro", nombre: "Revisión del perímetro exterior", foto: perimetro },
] as const;

export const CATALOGO_MATERIAL = [
  { id: "utp", nombre: "2 bobinas cable UTP Cat6 exterior", proveedor: "Cableado y Fibra del Sur", costo: 1850 },
  { id: "domo", nombre: "4 cámaras domo PoE 4MP", proveedor: "Mayorista CCTV Centroamérica", costo: 3200 },
  { id: "switch", nombre: "Switch PoE 16 puertos", proveedor: "Distribuidora de Redes y Seguridad GT", costo: 2950 },
  { id: "rj45", nombre: "Conectores RJ45 blindados, caja de 100", proveedor: "Cableado y Fibra del Sur", costo: 420 },
] as const;

export const buscarProyecto = (id: string) => PROYECTOS.find((p) => p.id === id)!;

type Datos = {
  sembrado: string;
  colaboradores: Colaborador[];
  marcajes: MarcajeGPS[];
  evidencias: EvidenciaFoto[];
  cotizaciones: Cotizacion[];
  ordenes: OrdenMaterial[];
  vehiculos: VehiculoFlota[];
  notificaciones: Notificacion[];
};

// Solo el turno de mañana (hasta las 12:00) se compara contra la hora límite de entrada.
const esTardia = (ms: number) => {
  const d = new Date(ms);
  return d.getHours() < 12 && d.getHours() * 60 + d.getMinutes() > HORA_LIMITE * 60;
};

const cercaDe = (p: Proyecto, semilla: number) => ({ lat: p.lat + (semilla % 5) * 0.00007, lon: p.lon - (semilla % 4) * 0.00008 });

function semillas(): Datos {
  const inicio = inicioDelDia();
  const ahora = Date.now();
  const a = (h: number, m: number) => inicio + (h * 60 + m) * 60_000;
  const dias = (n: number) => inicio - n * 86_400_000 + 9 * 3_600_000;
  const hace = (min: number) => Math.max(ahora - min * 60_000, inicio + 60_000);
  const col = (n: number, nombre: string, cargo: string, proyectoId: string, salario: number, horasExtraMes: number, vehiculoId?: string): Colaborador => ({
    id: `c${n}`, nombre, cargo, proyectoId, vehiculoId, salario, horasExtraMes, telefono: `+502 5555-01${String(n).padStart(2, "0")}`,
  });
  const marcaje = (n: number, h: number, m: number, origen: OrigenMarcaje = "Llegada automática por geocerca"): MarcajeGPS => {
    const colaborador = colaboradores.find((c) => c.id === `c${n}`)!;
    const p = buscarProyecto(colaborador.proyectoId);
    const entrada = a(h, m);
    return { id: `m${n}`, colaboradorId: colaborador.id, proyectoId: p.id, entrada, ...cercaDe(p, n), origen, tarde: esTardia(entrada) };
  };
  const ev = (n: number, c: number, proyectoId: string, h: number, m: number, nota: string, f: (typeof FOTOS_MUESTRA)[number]): EvidenciaFoto => ({ id: `e${n}`, colaboradorId: `c${c}`, proyectoId, ts: a(h, m), nota, foto: f.foto, tipo: f.nombre });
  const cot = (n: number, cliente: string, sistema: string, monto: number, estado: Cotizacion["estado"], antes: number): Cotizacion => ({ codigo: `COT-${n}`, cliente, sistema, monto, estado, creada: dias(antes) });
  const orden = (n: number, proveedor: string, material: string, proyectoId: string, costo: number, offset: number, estado: OrdenMaterial["estado"], antes: number, entregada?: number): OrdenMaterial => ({ id: `o${n}`, proveedor, material, proyectoId, costo, fecha: diaDesdeHoy(offset), estado, creada: dias(antes), entregada });
  const colaboradores = [
    col(1, "Carlos Ruiz", "Técnico Senior CCTV", "p1", 5200, 4, "v3"),
    col(2, "Luis Morales", "Instalador Redes", "p2", 4300, 6, "v1"),
    col(3, "Jorge Castro", "Soporte y Fibra", "p3", 4600, 2, "v2"),
    col(4, "Ing. Roberto Méndez", "Supervisor de proyectos", "p1", 8200, 0),
    col(5, "Byron Ajanel", "Técnico CCTV", "p1", 4100, 5),
    col(6, "Silvia Cabrera", "Coordinadora de compras", "p2", 5600, 0),
    col(7, "Wilfredo Chávez", "Bodeguero", "p2", 3400, 8),
    col(8, "Josué Tzul", "Instalador Redes", "p2", 3900, 3),
    col(9, "Marlon Gómez", "Técnico de Control de Acceso", "p3", 4400, 0),
    col(10, "Daniela Ramírez", "Instaladora", "p3", 3800, 4),
    col(11, "Kevin Sandoval", "Técnico de Fibra", "p3", 4200, 6),
    col(12, "Estuardo López", "Auxiliar de campo", "p1", 3300, 7),
  ];
  return {
    sembrado: hoyIso(),
    colaboradores,
    marcajes: [
      marcaje(2, 7, 41), marcaje(3, 7, 52), marcaje(4, 7, 12), marcaje(5, 7, 25), marcaje(6, 7, 5), marcaje(7, 7, 18),
      marcaje(8, 7, 32), marcaje(9, 8, 24, "Llegada manual"), marcaje(10, 7, 40), marcaje(11, 7, 51), marcaje(12, 7, 36),
    ],
    evidencias: [
      ev(1, 4, "p1", 7, 48, "Cámaras bala del perímetro norte instaladas y orientadas.", FOTOS_MUESTRA[2]),
      ev(2, 4, "p1", 10, 40, "Inspección con el administrador, sin observaciones.", FOTOS_MUESTRA[0]),
      ev(3, 5, "p1", 8, 5, "Canalización hasta el cuarto de NVR terminada.", FOTOS_MUESTRA[0]),
      ev(4, 5, "p1", 10, 22, "Pruebas de enlace de 12 cámaras aprobadas.", FOTOS_MUESTRA[1]),
      ev(5, 12, "p1", 9, 30, "Soportes de cámaras en el parqueo del sótano.", FOTOS_MUESTRA[2]),
      ev(6, 2, "p2", 8, 35, "Ponchado de 24 puntos del patch panel principal.", FOTOS_MUESTRA[1]),
      ev(7, 2, "p2", 10, 10, "Rack de 42U ordenado y etiquetado.", FOTOS_MUESTRA[0]),
      ev(8, 7, "p2", 8, 10, "Ingreso de bobinas Cat6A a bodega con la orden.", FOTOS_MUESTRA[0]),
      ev(9, 8, "p2", 9, 15, "Tendido de cable en el pasillo oeste.", FOTOS_MUESTRA[0]),
      ev(10, 10, "p3", 8, 25, "Canaleta lista para los lectores de la entrada principal.", FOTOS_MUESTRA[2]),
      ev(11, 11, "p3", 8, 55, "Empalme de fibra monomodo, 6 hilos probados.", FOTOS_MUESTRA[1]),
      ev(12, 3, "p3", 9, 40, "Pozo de registro de fibra revisado.", FOTOS_MUESTRA[0]),
    ],
    cotizaciones: [
      cot(101, "Torre Corporativa Zona 10", "CCTV IP y NVR de 32 canales", 62500, "Aprobada", 21),
      cot(102, "Bodega Mixco", "Cableado Cat6A y rack principal", 48000, "Aprobada", 18),
      cot(103, "Plaza Cayalá", "Control de acceso biométrico y fibra óptica", 38000, "Aprobada", 14),
      cot(104, "Colegio San Ignacio", "CCTV de 24 cámaras y red WiFi", 41200, "Enviada", 5),
      cot(105, "Clínica Dental Sonrisa", "Control de acceso y 8 cámaras", 27800, "Enviada", 3),
      cot(106, "Restaurante La Terraza", "Red y cámaras para 2 sucursales", 18900, "Enviada", 1),
    ],
    ordenes: [
      orden(1, "Mayorista CCTV Centroamérica", "NVR de 32 canales y 8 discos de 4 TB", "p1", 18900, 1, "Por confirmar", 4),
      orden(2, "Cableado y Fibra del Sur", "Cable UTP Cat6A, 6 bobinas de 305 m", "p2", 6900, 0, "A tiempo", 5),
      orden(3, "Distribuidora de Redes y Seguridad GT", "Rack de piso 42U y patch panels", "p2", 8400, -2, "Entregado", 9, dias(2) + 3_600_000),
      orden(4, "Cableado y Fibra del Sur", "Fibra óptica monomodo de 12 hilos, 300 m", "p3", 5600, 3, "Por confirmar", 3),
      orden(5, "Mayorista CCTV Centroamérica", "Lectores biométricos faciales, 6 unidades", "p3", 11800, 2, "A tiempo", 4),
    ],
    vehiculos: [
      { id: "v1", nombre: "Toyota Hilux", placa: "P-482JKL", km: 14820, proximo: 15000, intervalo: 5000, ritmo: 85, rendimiento: 24, costoServicio: 1150, servicioPendiente: "Servicio preventivo de 15,000 km (aceite, filtros y frenos)", combustibleMes: 1420, enTaller: false },
      { id: "v2", nombre: "Panel Hyundai H100", placa: "C-819BTR", km: 41200, proximo: 45000, intervalo: 5000, ritmo: 110, rendimiento: 22, costoServicio: 3800, servicioPendiente: "Cambio de embrague, vibración al arrancar", combustibleMes: 1860, enTaller: true },
      { id: "v3", nombre: "Pickup Nissan NP300", placa: "P-215KLP", km: 24310, proximo: 25000, intervalo: 5000, ritmo: 95, rendimiento: 26, costoServicio: 1050, servicioPendiente: "Servicio preventivo de 25,000 km", combustibleMes: 1150, enTaller: false },
    ],
    notificaciones: [
      { id: "n4", tipo: "flota", texto: "Toyota Hilux P-482JKL: faltan 180 km para el servicio de 15,000 km.", ts: hace(35), leida: false },
      { id: "n3", tipo: "flota", texto: "Panel Hyundai H100 C-819BTR sigue en taller: cambio de embrague.", ts: hace(70), leida: false },
      { id: "n2", tipo: "tardanza", texto: "Marlon Gómez marcó llegada manual a las 08:24 en Plaza Cayalá, después del límite de las 08:00.", ts: a(8, 24), leida: true },
      { id: "n1", tipo: "evidencia", texto: "Byron Ajanel subió evidencia en PRJ-01.", ts: a(10, 22), leida: true },
    ],
  };
}

const LLAVE = "jzet-climatec-3";

function leer(): Datos {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Datos | null;
    if (guardado?.sembrado === hoyIso()) return guardado;
  } catch {
    return semillas();
  }
  return semillas();
}

export const restantes = (v: VehiculoFlota) => v.proximo - v.km;
export const estadoVehiculo = (v: VehiculoFlota): EstadoVehiculo => (v.enTaller ? "En taller" : v.falla || restantes(v) < ALERTA_KM ? "Próximo a servicio" : "Operativo");
export const avanceServicio = (v: VehiculoFlota) => Math.min(100, Math.max(0, ((v.km - (v.proximo - v.intervalo)) / v.intervalo) * 100));
export const diasParaServicio = (v: VehiculoFlota) => Math.max(0, Math.round(restantes(v) / v.ritmo));
export const gastoCombustible = (v: VehiculoFlota) => Math.round(((v.ritmo * 30) / v.rendimiento) * PRECIO_GALON);
export const gastoTaller = (v: VehiculoFlota) => (v.enTaller || diasParaServicio(v) <= 30 ? v.costoServicio : 0);

export const calcularPago = (c: Colaborador, marcaje: MarcajeGPS | undefined, evidencias: EvidenciaFoto[]) => {
  const propias = evidencias.filter((e) => e.colaboradorId === c.id).length;
  const puntualidad = marcaje && marcaje.origen === "Llegada automática por geocerca" && !marcaje.tarde ? BONO_PUNTUALIDAD : 0;
  const cumplimiento = propias >= EVIDENCIAS_PARA_META ? BONO_CUMPLIMIENTO : 0;
  const porEvidencia = propias * BONO_EVIDENCIA;
  const horasExtra = c.horasExtraMes + (marcaje?.horasExtra ?? 0);
  const extras = Math.round(horasExtra * PAGO_HORA_EXTRA);
  const descuento = marcaje && (marcaje.tarde || propias === 0) ? DESCUENTO : 0;
  const bonos = puntualidad + cumplimiento + porEvidencia;
  return { propias, puntualidad, cumplimiento, porEvidencia, horasExtra, extras, descuento, bonos, total: c.salario + bonos + extras - descuento };
};

export function useClimatec() {
  const [t, setT] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(t));
    } catch {
      return;
    }
  }, [t]);

  const alerta = (tipo: TipoAlerta, texto: string): Notificacion => ({ id: `n${Date.now()}${Math.random().toString(36).slice(2, 5)}`, tipo, texto, ts: Date.now(), leida: false });
  const nombreDe = (id: string) => t.colaboradores.find((c) => c.id === id)!.nombre;
  const marcajeDe = (colaboradorId: string) => t.marcajes.find((m) => m.colaboradorId === colaboradorId);
  const vehiculoDe = (c: Colaborador) => t.vehiculos.find((v) => v.id === c.vehiculoId);
  const agregarAlerta = (x: Datos, n: Notificacion[]): Datos => ({ ...x, notificaciones: [...n, ...x.notificaciones] });

  const aprobadas = t.cotizaciones.filter((c) => c.estado === "Aprobada");
  const enObra = t.marcajes.filter((m) => m.salida === undefined);
  const pagos = t.colaboradores.map((c) => ({ c, marcaje: marcajeDe(c.id), ...calcularPago(c, marcajeDe(c.id), t.evidencias) }));
  const nomina = pagos.reduce((s, p) => s + p.total, 0);
  const combustible = t.vehiculos.reduce((s, v) => s + gastoCombustible(v), 0);
  const mantenimiento = t.vehiculos.reduce((s, v) => s + gastoTaller(v), 0);
  const ingresos = INGRESO_RECURRENTE + aprobadas.reduce((s, c) => s + c.monto, 0);

  const resumen = {
    enObra: enObra.length,
    total: t.colaboradores.length,
    aprobado: aprobadas.reduce((s, c) => s + c.monto, 0),
    enviadas: t.cotizaciones.filter((c) => c.estado === "Enviada").length,
    montoEnviadas: t.cotizaciones.filter((c) => c.estado === "Enviada").reduce((s, c) => s + c.monto, 0),
    alertasFlota: t.vehiculos.filter((v) => estadoVehiculo(v) !== "Operativo").length,
    ingresos,
    nomina,
    combustible,
    mantenimiento,
    gasto: nomina + combustible + mantenimiento,
    noLeidas: t.notificaciones.filter((n) => !n.leida).length,
    ordenesPendientes: t.ordenes.filter((o) => o.estado !== "Entregado").length,
  };

  return {
    ...t,
    pagos,
    resumen,
    marcajeDe,
    vehiculoDe,
    marcarLlegada(colaboradorId: string, origen: OrigenMarcaje) {
      const c = t.colaboradores.find((y) => y.id === colaboradorId)!;
      const p = buscarProyecto(c.proyectoId);
      const ahora = Date.now();
      const nuevo: MarcajeGPS = {
        id: `m${ahora}`, colaboradorId, proyectoId: p.id, entrada: ahora,
        lat: p.lat + (Math.random() - 0.5) * 0.0006, lon: p.lon + (Math.random() - 0.5) * 0.0006,
        origen, tarde: esTardia(ahora),
      };
      setT((x) => agregarAlerta({ ...x, marcajes: [...x.marcajes.filter((m) => m.colaboradorId !== colaboradorId), nuevo] }, [
        ...(nuevo.tarde ? [alerta("tardanza", `${c.nombre} marcó a las ${new Date(ahora).toTimeString().slice(0, 5)} en ${p.codigo}, después del límite de las 0${HORA_LIMITE}:00.`)] : []),
        alerta("llegada", `${c.nombre} llegó a ${p.codigo}, ${p.cliente}. ${origen}.`),
      ]));
      return nuevo;
    },
    marcarSalida(colaboradorId: string) {
      const m = marcajeDe(colaboradorId);
      if (!m || m.salida) return null;
      const salida = Date.now();
      const horasTrabajadas = Math.round(((salida - m.entrada) / 3_600_000) * 100) / 100;
      const horasExtra = Math.round(Math.max(0, horasTrabajadas - JORNADA_HORAS) * 10) / 10;
      setT((x) => ({ ...x, marcajes: x.marcajes.map((y) => (y.colaboradorId === colaboradorId ? { ...y, salida, horasTrabajadas, horasExtra } : y)) }));
      return { horasTrabajadas, horasExtra };
    },
    enviarEvidencia(colaboradorId: string, nota: string, foto: string, tipo: string) {
      const c = t.colaboradores.find((y) => y.id === colaboradorId)!;
      const e: EvidenciaFoto = { id: `e${Date.now()}`, colaboradorId, proyectoId: c.proyectoId, ts: Date.now(), nota, foto, tipo };
      setT((x) => agregarAlerta({ ...x, evidencias: [...x.evidencias, e] }, [alerta("evidencia", `${c.nombre} subió evidencia en ${buscarProyecto(c.proyectoId).codigo}.`)]));
    },
    solicitarMaterial(colaboradorId: string, itemId: string) {
      const c = t.colaboradores.find((y) => y.id === colaboradorId)!;
      const item = CATALOGO_MATERIAL.find((i) => i.id === itemId)!;
      const o: OrdenMaterial = { id: `o${Date.now()}`, proveedor: item.proveedor, material: item.nombre, proyectoId: c.proyectoId, costo: item.costo, fecha: diaDesdeHoy(0), estado: "Urgente", solicitante: c.nombre, creada: Date.now() };
      setT((x) => agregarAlerta({ ...x, ordenes: [o, ...x.ordenes] }, [alerta("material", `Orden urgente de ${c.nombre} en ${buscarProyecto(c.proyectoId).codigo}: ${item.nombre}.`)]));
      return o;
    },
    crearCotizacion(cliente: string, sistema: string, monto: number) {
      const codigo = `COT-${Math.max(100, ...t.cotizaciones.map((c) => Number(c.codigo.slice(4)))) + 1}`;
      setT((x) => ({ ...x, cotizaciones: [{ codigo, cliente, sistema, monto, estado: "Enviada", creada: Date.now() }, ...x.cotizaciones] }));
      return codigo;
    },
    aprobarCotizacion: (codigo: string) => setT((x) => ({ ...x, cotizaciones: x.cotizaciones.map((c) => (c.codigo === codigo ? { ...c, estado: "Aprobada" } : c)) })),
    marcarEntregado: (id: string) => setT((x) => ({ ...x, ordenes: x.ordenes.map((o) => (o.id === id && o.estado !== "Entregado" ? { ...o, estado: "Entregado", entregada: Date.now() } : o)) })),
    guardarBitacora(colaboradorId: string, vehiculoId: string, kmFinal: number | null, combustibleQ: number, falla: string) {
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      const despues: VehiculoFlota = { ...v, km: Math.max(v.km, kmFinal ?? v.km), combustibleMes: v.combustibleMes + combustibleQ, falla: falla || v.falla };
      const cruza = estadoVehiculo(v) === "Operativo" && estadoVehiculo(despues) === "Próximo a servicio";
      const nuevas: Notificacion[] = [];
      if (falla) nuevas.push(alerta("flota", `${nombreDe(colaboradorId)} reportó falla en ${v.nombre} ${v.placa}: ${falla}.`));
      else if (cruza) nuevas.push(alerta("flota", `${v.nombre} ${v.placa}: ${restantes(despues) > 0 ? `faltan ${km(restantes(despues))}` : `pasó el servicio por ${km(-restantes(despues))}`} para el servicio de ${km(v.proximo)}.`));
      setT((x) => agregarAlerta({ ...x, vehiculos: x.vehiculos.map((y) => (y.id === vehiculoId ? despues : y)) }, nuevas));
      return { alerta: cruza || !!falla, restantes: restantes(despues) };
    },
    registrarServicio: (id: string) => setT((x) => ({ ...x, vehiculos: x.vehiculos.map((v) => (v.id === id ? { ...v, enTaller: false, falla: undefined, proximo: v.km + v.intervalo, ultimoServicio: Date.now() } : v)) })),
    enviarATaller(id: string) {
      const v = t.vehiculos.find((y) => y.id === id)!;
      setT((x) => agregarAlerta({ ...x, vehiculos: x.vehiculos.map((y) => (y.id === id ? { ...y, enTaller: true } : y)) }, [alerta("flota", `${v.nombre} ${v.placa} ingresó a taller.`)]));
    },
    marcarLeida: (id: string) => setT((x) => ({ ...x, notificaciones: x.notificaciones.map((n) => (n.id === id ? { ...n, leida: true } : n)) })),
    marcarTodasLeidas: () => setT((x) => ({ ...x, notificaciones: x.notificaciones.map((n) => ({ ...n, leida: true })) })),
    restablecer: () => setT(semillas()),
  };
}

export type Almacen = ReturnType<typeof useClimatec>;
