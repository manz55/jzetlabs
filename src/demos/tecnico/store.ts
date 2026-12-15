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
  DESCUENTO_TARDANZA,
  EVIDENCIAS_PARA_META,
  HORA_LIMITE,
  hoyIso,
  inicioDelDia,
  type ClavePermiso,
  type Empleado,
  type EvidenciaTrabajo,
  type Material,
  type MaterialUtilizado,
  type MarcajeTiempo,
  type MovimientoNomina,
  type NotificacionDirecta,
  type OrigenMarcaje,
  type PermisosAdmin,
  type ServicioVehiculo,
  type TipoServicio,
  type Proyecto,
  type Rol,
  type TipoAlerta,
  type TipoMovimiento,
  type VehiculoAsignado,
} from "./modelos";

export const TEMA: TemaPanel = { tinta: "#0f172a", linea: "#e2e8f0", fondo: "#ffffff", radio: "0.5rem" };

export const PROYECTOS: Proyecto[] = [
  { id: "p1", codigo: "PRJ-01", nombre: "CCTV Torre Zona 10", cliente: "Torre Corporativa Zona 10", lat: 14.5995, lon: -90.5133 },
  { id: "p2", codigo: "PRJ-02", nombre: "Cableado Bodega Mixco", cliente: "Bodega Mixco", lat: 14.6349, lon: -90.6064 },
  { id: "p3", codigo: "PRJ-03", nombre: "Control Acceso Cayalá", cliente: "Plaza Cayalá", lat: 14.587, lon: -90.503 },
];

export const FOTOS_MUESTRA = [
  { id: "cableado", nombre: "Tendido de cableado en obra", foto: obra },
  { id: "banco", nombre: "Prueba de equipo en banco", foto: banco },
  { id: "perimetro", nombre: "Revisión del perímetro exterior", foto: perimetro },
] as const;

export const ROLES: { id: Rol; nombre: string }[] = [
  { id: "dueno", nombre: "Dueño (Admin Total)" },
  { id: "supervisor", nombre: "Supervisor (Permisos delegados)" },
  { id: "colaborador", nombre: "Vista Colaborador (Móvil)" },
];

export const PERMISOS: { id: ClavePermiso; nombre: string }[] = [
  { id: "personal", nombre: "Agregar y quitar personal" },
  { id: "marcar", nombre: "Marcar asistencia por otros" },
  { id: "bonos", nombre: "Aplicar bonos y descuentos" },
  { id: "ubicaciones", nombre: "Ver ubicaciones y enviar alertas" },
];

export const buscarProyecto = (id: string) => PROYECTOS.find((p) => p.id === id)!;

type Datos = {
  sembrado: string;
  empleados: Empleado[];
  marcajes: MarcajeTiempo[];
  evidencias: EvidenciaTrabajo[];
  vehiculos: VehiculoAsignado[];
  inventario: Material[];
  usos: MaterialUtilizado[];
  movimientos: MovimientoNomina[];
  notificaciones: NotificacionDirecta[];
  permisosSupervisor: PermisosAdmin;
};

// Solo el turno de mañana (hasta las 12:00) se compara contra la hora límite de entrada.
const esTardia = (ms: number) => {
  const d = new Date(ms);
  return d.getHours() < 12 && d.getHours() * 60 + d.getMinutes() > HORA_LIMITE * 60;
};

export const horasDe = (m: MarcajeTiempo, ahora: number) => Math.max(0, ((m.salida ?? ahora) - m.entrada) / 3_600_000);

function semillas(): Datos {
  const inicio = inicioDelDia();
  const ahora = Date.now();
  const minutos = (n: number) => n * 60_000;
  const reloj = (h: number, m: number, k: number) => Math.min(Math.max(inicio + minutos(h * 60 + m), ahora - minutos(540)), ahora - minutos(k));
  const evento = (h: number, m: number) => Math.min(inicio + minutos(h * 60 + m), ahora - minutos(5));
  const dias = (n: number) => inicio - n * 86_400_000 + 9 * 3_600_000;
  const emp = (n: number, nombre: string, puesto: string, proyectoId: string, salario: number, ingreso: string, vehiculoId?: string): Empleado => ({
    id: `e${n}`, nombre, puesto, proyectoId, salario, ingreso, vehiculoId, activo: true,
    pin: String(((n * 2713 + 1234) % 9000) + 1000),
    dispositivo: ["SM-A546E", "SM-A236M", "SM-A155M", "Redmi 12", "SM-A346M", "Moto G54", "SM-A057M", "Redmi 13C", "SM-A245M", "Moto E14"][n - 1],
    gps: true,
    telefono: `+502 4${100 + n * 37}-0${180 + n * 11}`.slice(0, 15),
    dpi: `2${950 + n * 13} ${40000 + n * 1317} 010${n % 10}`,
    emergencia: `${["María", "José", "Ana", "Pedro", "Rosa"][n % 5]} ${nombre.split(" ")[1]}, +502 5${200 + n * 29}-0${300 + n * 7}`.slice(0, 40),
  });
  const empleados = [
    emp(1, "Carlos Ruiz", "Técnico Senior CCTV", "p1", 5200, "2021-03-15", "v3"),
    emp(2, "Luis Morales", "Instalador de Redes", "p2", 4300, "2022-06-01", "v1"),
    emp(3, "Jorge Castro", "Soporte y Fibra", "p3", 4600, "2022-01-10", "v2"),
    emp(4, "Byron Ajanel", "Técnico CCTV", "p1", 4100, "2023-02-20"),
    emp(5, "Silvia Cabrera", "Coordinadora de Obra", "p2", 5600, "2020-09-07"),
    emp(6, "Wilfredo Chávez", "Bodeguero", "p2", 3400, "2021-11-02"),
    emp(7, "Josué Tzul", "Instalador de Redes", "p2", 3900, "2023-05-15"),
    emp(8, "Marlon Gómez", "Técnico de Control de Acceso", "p3", 4400, "2022-08-22"),
    emp(9, "Daniela Ramírez", "Instaladora", "p3", 3800, "2024-01-08"),
    emp(10, "Estuardo López", "Auxiliar de Campo", "p1", 3300, "2024-04-29"),
  ];
  const marca = (n: number, h: number, m: number, k: number, origen: OrigenMarcaje = "Llegada automática por geocerca", tarde = false): MarcajeTiempo => {
    const e = empleados[n - 1];
    const p = buscarProyecto(e.proyectoId);
    return { empleadoId: e.id, proyectoId: p.id, entrada: reloj(h, m, k), lat: p.lat + (n % 5) * 0.00007, lon: p.lon - (n % 4) * 0.00008, origen, tarde };
  };
  const ev = (n: number, e: number, h: number, m: number, nota: string, f: (typeof FOTOS_MUESTRA)[number]): EvidenciaTrabajo => ({ id: `ev${n}`, empleadoId: `e${e}`, proyectoId: empleados[e - 1].proyectoId, ts: evento(h, m), nota, foto: f.foto, tipo: f.nombre });
  const uso = (n: number, e: number, materialId: string, cantidad: number, h: number, m: number): MaterialUtilizado => ({ id: `u${n}`, empleadoId: `e${e}`, proyectoId: empleados[e - 1].proyectoId, materialId, cantidad, ts: evento(h, m) });
  const serv = (n: number, tipo: TipoServicio, descripcion: string, taller: string, costo: number, antes: number): ServicioVehiculo => ({ id: `s${n}`, tipo, descripcion, taller, costo, ts: dias(antes) });
  const mov = (n: number, e: number, tipo: TipoMovimiento, monto: number, motivo: string, antes: number, autor: string): MovimientoNomina => ({ id: `mv${n}`, empleadoId: `e${e}`, tipo, monto, motivo, ts: dias(antes), autor });
  const alerta = (n: number, tipo: TipoAlerta, texto: string, ts: number, leida: boolean): NotificacionDirecta => ({ id: `n${n}`, destino: "admin", tipo, texto, ts, leida });
  return {
    sembrado: hoyIso(),
    empleados,
    marcajes: [
      marca(2, 7, 41, 130), marca(3, 7, 52, 118), marca(4, 7, 25, 150), marca(5, 7, 5, 170),
      marca(6, 7, 18, 160), marca(7, 7, 32, 140), marca(8, 8, 24, 100, "Entrada manual", true), marca(9, 7, 40, 125),
    ],
    evidencias: [
      ev(1, 4, 7, 48, "Cámaras bala del perímetro norte instaladas y orientadas.", FOTOS_MUESTRA[2]),
      ev(2, 4, 10, 22, "Pruebas de enlace de 12 cámaras aprobadas.", FOTOS_MUESTRA[1]),
      ev(3, 2, 8, 35, "Ponchado de 24 puntos del patch panel principal.", FOTOS_MUESTRA[1]),
      ev(4, 2, 10, 10, "Rack de 42U ordenado y etiquetado.", FOTOS_MUESTRA[0]),
      ev(5, 7, 9, 15, "Tendido de cable en el pasillo oeste.", FOTOS_MUESTRA[0]),
      ev(6, 9, 8, 25, "Canaleta lista para los lectores de la entrada principal.", FOTOS_MUESTRA[2]),
      ev(7, 3, 9, 40, "Empalme de fibra monomodo, 6 hilos probados.", FOTOS_MUESTRA[1]),
    ],
    vehiculos: [
      { id: "v1", nombre: "Toyota Hilux", placa: "P-482JKL", km: 14820, kmSalida: 14702, proximo: 15000, intervalo: 5000, estado: "Operativo", ultimoMantenimiento: dias(70), ruta: "Calzada Roosevelt", velocidad: 48, historial: [serv(1, "Mantenimiento preventivo", "Servicio de 10,000 km: aceite, filtros y frenos", "Taller Aliado Zona 12", 1150, 70), serv(2, "Reparación mecánica", "Cambio de pastillas delanteras", "Frenos y Suspensión Mixco", 680, 120)] },
      { id: "v2", nombre: "Panel Hyundai H100", placa: "C-819BTR", km: 41200, kmSalida: 41132, proximo: 45000, intervalo: 5000, estado: "Operativo", ultimoMantenimiento: dias(95), ruta: "Carretera a El Salvador", velocidad: 62, historial: [serv(3, "Mantenimiento preventivo", "Servicio de 40,000 km y cambio de banda", "Taller Aliado Zona 12", 1900, 95), serv(4, "Incidente / choque", "Rozón en parqueo de bodega, defensa trasera", "Enderezado y Pintura Villa Nueva", 1450, 160)] },
      { id: "v3", nombre: "Pickup Nissan NP300", placa: "P-215KLP", km: 24310, kmSalida: 24310, proximo: 25000, intervalo: 5000, estado: "Operativo", ultimoMantenimiento: dias(48), ruta: "Calzada Roosevelt", velocidad: 48, historial: [serv(5, "Mantenimiento preventivo", "Servicio de 20,000 km", "Taller Aliado Zona 12", 1050, 48)] },
    ],
    inventario: [
      { id: "utp", nombre: "Bobina cable UTP Cat6", unidad: "bobinas", stock: 14, minimo: 4 },
      { id: "domo", nombre: "Cámara domo PoE 4MP", unidad: "unidades", stock: 22, minimo: 6 },
      { id: "rj45", nombre: "Conector RJ45 blindado", unidad: "unidades", stock: 380, minimo: 100 },
      { id: "switch", nombre: "Switch PoE 16 puertos", unidad: "unidades", stock: 5, minimo: 2 },
      { id: "panel", nombre: "Patch panel de 24 puertos", unidad: "unidades", stock: 7, minimo: 2 },
    ],
    usos: [uso(1, 4, "domo", 4, 9, 30), uso(2, 2, "utp", 2, 9, 5), uso(3, 7, "rj45", 12, 9, 50), uso(4, 3, "rj45", 6, 10, 15)],
    movimientos: [
      mov(1, 4, "bono", 150, "Bono instalación rápida", 6, "Dueño"),
      mov(2, 8, "descuento", 60, "Descuento por herramienta extraviada", 4, "Dueño"),
      mov(3, 2, "bono", 100, "Bono por rack certificado sin observaciones", 2, "Supervisor"),
    ],
    notificaciones: [
      alerta(4, "flota", "Toyota Hilux P-482JKL: faltan 180 km para el servicio de 15,000 km.", ahora - minutos(35), false),
      alerta(3, "material", "Quedan 5 switches PoE de 16 puertos en bodega.", ahora - minutos(70), false),
      alerta(2, "tardanza", "Marlon Gómez registró entrada manual a las 08:24 en PRJ-03, después del límite de las 08:00.", evento(8, 24), true),
      alerta(1, "evidencia", "Byron Ajanel subió evidencia en PRJ-01.", evento(10, 22), true),
    ],
    permisosSupervisor: { personal: false, marcar: true, bonos: false, ubicaciones: true },
  };
}

const LLAVE = "jzet-climatec-5";

function leer(): Datos {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Datos | null;
    if (guardado?.sembrado === hoyIso()) return guardado;
  } catch {
    return semillas();
  }
  return semillas();
}

export const ubicacionVehiculo = (a: { activos: Empleado[]; marcajeDe: (id: string) => MarcajeTiempo | undefined }, v: VehiculoAsignado) => {
  const quien = a.activos.find((e) => e.vehiculoId === v.id);
  if (!quien) return "En bodega central, Zona 12 · Motor apagado";
  const m = a.marcajeDe(quien.id);
  if (m && !m.salida) return `En sitio: ${buscarProyecto(quien.proyectoId).cliente} · Motor apagado`;
  return `En ruta: ${v.ruta} · ${v.velocidad} km/h`;
};

export const restantes = (v: VehiculoAsignado) => v.proximo - v.km;
export const proximoAServicio = (v: VehiculoAsignado) => restantes(v) < ALERTA_KM;

export const calcularPago = (e: Empleado, m: MarcajeTiempo | undefined, evidencias: EvidenciaTrabajo[], movimientos: MovimientoNomina[]) => {
  const propias = evidencias.filter((x) => x.empleadoId === e.id).length;
  const manuales = movimientos.filter((x) => x.empleadoId === e.id);
  const puntualidad = m && m.origen === "Llegada automática por geocerca" && !m.tarde ? BONO_PUNTUALIDAD : 0;
  const porEvidencia = propias * BONO_EVIDENCIA + (propias >= EVIDENCIAS_PARA_META ? BONO_CUMPLIMIENTO : 0);
  const bonosManuales = manuales.filter((x) => x.tipo === "bono").reduce((s, x) => s + x.monto, 0);
  const descuentoTardanza = m?.tarde ? DESCUENTO_TARDANZA : 0;
  const descuentosManuales = manuales.filter((x) => x.tipo === "descuento").reduce((s, x) => s + x.monto, 0);
  const bonosAuto = puntualidad + porEvidencia;
  const descuentos = descuentoTardanza + descuentosManuales;
  return { propias, puntualidad, porEvidencia, bonosAuto, bonosManuales, descuentoTardanza, descuentosManuales, descuentos, total: e.salario + bonosAuto + bonosManuales - descuentos };
};

const PERMISOS_TOTALES: PermisosAdmin = { personal: true, marcar: true, bonos: true, ubicaciones: true };
const SIN_PERMISOS: PermisosAdmin = { personal: false, marcar: false, bonos: false, ubicaciones: false };

export function useClimatec(rol: Rol) {
  const [t, setT] = useState(leer);
  const [ahora, setAhora] = useState(Date.now);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(t));
    } catch {
      return;
    }
  }, [t]);

  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const autor = rol === "dueno" ? "Dueño" : "Supervisor";
  const puede = rol === "dueno" ? PERMISOS_TOTALES : rol === "supervisor" ? t.permisosSupervisor : SIN_PERMISOS;
  const activos = t.empleados.filter((e) => e.activo);
  const aviso = (tipo: TipoAlerta, texto: string): NotificacionDirecta => ({ id: `n${Date.now()}${Math.random().toString(36).slice(2, 5)}`, destino: "admin", tipo, texto, ts: Date.now(), leida: false });
  const conAvisos = (x: Datos, n: NotificacionDirecta[]): Datos => ({ ...x, notificaciones: [...n, ...x.notificaciones] });
  const nombreDe = (id: string) => t.empleados.find((e) => e.id === id)!.nombre;
  const marcajeDe = (id: string) => t.marcajes.find((m) => m.empleadoId === id);
  const vehiculoDe = (e: Empleado) => t.vehiculos.find((v) => v.id === e.vehiculoId);
  const ultimaEvidencia = (id: string) => t.evidencias.filter((x) => x.empleadoId === id).sort((a, b) => b.ts - a.ts)[0];
  const usosDe = (id: string) => t.usos.filter((u) => u.empleadoId === id);

  const pagos = activos.map((e) => ({ e, marcaje: marcajeDe(e.id), ...calcularPago(e, marcajeDe(e.id), t.evidencias, t.movimientos) }));
  const enSitio = activos.filter((e) => {
    const m = marcajeDe(e.id);
    return m && !m.salida;
  });
  const horasHoy = activos.reduce((s, e) => {
    const m = marcajeDe(e.id);
    return s + (m ? horasDe(m, ahora) : 0);
  }, 0);
  const vehiculosEnUso = new Set(activos.filter((e) => marcajeDe(e.id) && e.vehiculoId).map((e) => e.vehiculoId)).size;
  const unidadesHoy = t.usos.filter((u) => activos.some((e) => e.id === u.empleadoId)).reduce((s, u) => s + u.cantidad, 0);

  const resumen = {
    enSitio: enSitio.length,
    total: activos.length,
    horasHoy,
    vehiculosEnUso,
    unidadesHoy,
    nomina: pagos.reduce((s, p) => s + p.total, 0),
    alertasFlota: t.vehiculos.filter(proximoAServicio).length,
    noLeidasAdmin: t.notificaciones.filter((n) => n.destino === "admin" && !n.leida).length,
  };

  const alMarcarEntrada = (empleadoId: string, origen: OrigenMarcaje) => {
    const e = t.empleados.find((x) => x.id === empleadoId)!;
    const p = buscarProyecto(e.proyectoId);
    const entrada = Date.now();
    const nuevo: MarcajeTiempo = {
      empleadoId, proyectoId: p.id, entrada, origen, tarde: esTardia(entrada),
      lat: p.lat + (Math.random() - 0.5) * 0.0006, lon: p.lon + (Math.random() - 0.5) * 0.0006,
    };
    const avisos = [aviso("llegada", `${e.nombre} llegó a ${p.codigo}, ${p.cliente}. ${origen}.`)];
    if (nuevo.tarde) avisos.unshift(aviso("tardanza", `${e.nombre} marcó después de las 0${HORA_LIMITE}:00 en ${p.codigo}.`));
    setT((x) => conAvisos({ ...x, marcajes: [...x.marcajes.filter((m) => m.empleadoId !== empleadoId), nuevo] }, avisos));
    return nuevo;
  };

  return {
    ...t,
    ahora,
    puede,
    autor,
    activos,
    pagos,
    resumen,
    marcajeDe,
    vehiculoDe,
    ultimaEvidencia,
    usosDe,
    nombreDe,
    marcarEntrada: alMarcarEntrada,
    marcarSalida(empleadoId: string) {
      const m = marcajeDe(empleadoId);
      if (!m || m.salida) return null;
      const salida = Date.now();
      setT((x) => ({ ...x, marcajes: x.marcajes.map((y) => (y.empleadoId === empleadoId ? { ...y, salida } : y)) }));
      return horasDe({ ...m, salida }, salida);
    },
    enviarEvidencia(empleadoId: string, nota: string, foto: string, tipo: string) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const ev: EvidenciaTrabajo = { id: `ev${Date.now()}`, empleadoId, proyectoId: e.proyectoId, ts: Date.now(), nota, foto, tipo };
      setT((x) => conAvisos({ ...x, evidencias: [...x.evidencias, ev] }, [aviso("evidencia", `${e.nombre} subió evidencia en ${buscarProyecto(e.proyectoId).codigo}.`)]));
    },
    registrarVehiculo(empleadoId: string, vehiculoId: string, kmFinal: number | null) {
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      const despues = { ...v, km: Math.max(v.km, kmFinal ?? v.km) };
      const cruza = !proximoAServicio(v) && proximoAServicio(despues);
      const avisos = cruza ? [aviso("flota", `${v.nombre} ${v.placa}: faltan ${Math.max(0, restantes(despues)).toLocaleString("en-US")} km para el servicio de ${v.proximo.toLocaleString("en-US")} km.`)] : [];
      setT((x) => conAvisos({ ...x, vehiculos: x.vehiculos.map((y) => (y.id === vehiculoId ? despues : y)), empleados: x.empleados.map((e) => (e.id === empleadoId ? { ...e, vehiculoId } : e)) }, avisos));
      return cruza;
    },
    registrarMaterial(empleadoId: string, materialId: string, cantidad: number) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const m = t.inventario.find((y) => y.id === materialId)!;
      const usado = Math.min(cantidad, m.stock);
      const stock = m.stock - usado;
      const u: MaterialUtilizado = { id: `u${Date.now()}`, empleadoId, proyectoId: e.proyectoId, materialId, cantidad: usado, ts: Date.now() };
      const avisos = stock <= m.minimo && m.stock > m.minimo ? [aviso("material", `Quedan ${stock} ${m.unidad} de ${m.nombre} en bodega.`)] : [];
      setT((x) => conAvisos({ ...x, usos: [...x.usos, u], inventario: x.inventario.map((y) => (y.id === materialId ? { ...y, stock } : y)) }, avisos));
      return usado;
    },
    aplicarMovimiento(empleadoId: string, tipo: TipoMovimiento, monto: number, motivo: string) {
      const mv: MovimientoNomina = { id: `mv${Date.now()}`, empleadoId, tipo, monto, motivo, ts: Date.now(), autor };
      setT((x) => ({ ...x, movimientos: [mv, ...x.movimientos] }));
    },
    enviarAlerta(empleadoId: string, texto: string) {
      const n: NotificacionDirecta = { id: `n${Date.now()}`, destino: "empleado", empleadoId, tipo: "aviso", texto, ts: Date.now(), leida: false };
      setT((x) => ({ ...x, notificaciones: [n, ...x.notificaciones] }));
    },
    confirmarAlerta(id: string) {
      const n = t.notificaciones.find((y) => y.id === id);
      if (!n) return;
      setT((x) => conAvisos({ ...x, notificaciones: x.notificaciones.map((y) => (y.id === id ? { ...y, leida: true } : y)) }, [aviso("aviso", `${nombreDe(n.empleadoId!)} confirmó enterado: ${n.texto}`)]));
    },
    agregarEmpleado(datos: Omit<Empleado, "id" | "activo" | "ingreso" | "pin" | "dispositivo" | "gps">) {
      const nuevo: Empleado = { ...datos, pin: String(1000 + Math.floor(Math.random() * 9000)), dispositivo: "Sin vincular", gps: true, id: `e${Date.now()}`, activo: true, ingreso: hoyIso() };
      setT((x) => ({ ...x, empleados: [...x.empleados, nuevo] }));
    },
    cambiarActivo: (id: string, activo: boolean) => setT((x) => ({ ...x, empleados: x.empleados.map((e) => (e.id === id ? { ...e, activo } : e)) })),
    cambiarPermiso: (clave: ClavePermiso, valor: boolean) => setT((x) => ({ ...x, permisosSupervisor: { ...x.permisosSupervisor, [clave]: valor } })),
    registrarServicioVehiculo(id: string, tipo: TipoServicio, descripcion: string, taller: string, costo: number, kmActual: number | null) {
      const nuevo: ServicioVehiculo = { id: `s${Date.now()}`, tipo, descripcion, taller, costo, ts: Date.now() };
      setT((x) => ({
        ...x,
        vehiculos: x.vehiculos.map((v) => {
          if (v.id !== id) return v;
          const kmNuevo = Math.max(v.km, kmActual ?? v.km);
          const base = { ...v, km: kmNuevo, historial: [nuevo, ...v.historial] };
          if (tipo === "Incidente / choque") return { ...base, estado: "Con incidente" as const };
          return { ...base, estado: "Operativo" as const, ultimoMantenimiento: nuevo.ts, proximo: tipo === "Mantenimiento preventivo" ? kmNuevo + v.intervalo : v.proximo };
        }),
      }));
    },
    ingresarCompra: (id: string, cantidad: number) => setT((x) => ({ ...x, inventario: x.inventario.map((m) => (m.id === id ? { ...m, stock: m.stock + cantidad } : m)) })),
    editarEmpleado: (id: string, cambios: Partial<Empleado>) => setT((x) => ({ ...x, empleados: x.empleados.map((e) => (e.id === id ? { ...e, ...cambios } : e)) })),
    simularFraude(atacanteId: string, victimaId: string) {
      const atacante = t.empleados.find((e) => e.id === atacanteId)!;
      const ts = Date.now();
      setT((x) => conAvisos({ ...x, empleados: x.empleados.map((e) => (e.id === victimaId ? { ...e, intentoBloqueado: ts } : e)) }, [aviso("fraude", `Alerta: Intento de marcaje para ${nombreDe(victimaId)} desde dispositivo no autorizado (${atacante.dispositivo}).`)]));
    },
    cambiarGps(id: string, activo: boolean) {
      setT((x) => conAvisos({ ...x, empleados: x.empleados.map((e) => (e.id === id ? { ...e, gps: activo } : e)) }, [aviso(activo ? "aviso" : "gps", activo ? `${nombreDe(id)} reactivó su ubicación GPS.` : `Alerta: ${nombreDe(id)} desactivó su ubicación GPS.`)]));
    },
    marcarLeida: (id: string) => setT((x) => ({ ...x, notificaciones: x.notificaciones.map((n) => (n.id === id ? { ...n, leida: true } : n)) })),
    marcarTodasAdmin: () => setT((x) => ({ ...x, notificaciones: x.notificaciones.map((n) => (n.destino === "admin" ? { ...n, leida: true } : n)) })),
    restablecer: () => setT(semillas()),
  };
}

export type Almacen = ReturnType<typeof useClimatec>;
