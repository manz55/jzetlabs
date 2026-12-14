import { useEffect, useState } from "react";
import type { TemaPanel } from "../panel";
import trabajo from "@/assets/sistema/obra-cuadrilla.jpg";
import materiales from "@/assets/demo-distribuidora/cajas.jpg";
import {
  ALERTA_KM,
  BONO_CUMPLIMIENTO,
  BONO_EVIDENCIA,
  BONO_PUNTUALIDAD,
  DESCUENTO,
  EVIDENCIAS_PARA_META,
  FACTURACION_BASE,
  HORA_LIMITE,
  PRECIO_GALON,
  diaDesdeHoy,
  hoyIso,
  inicioDelDia,
  type ColaboradorCampo,
  type Proyecto,
  type ProveedorOrden,
  type ProyectoCotizacion,
  type ReporteEvidencia,
  type VehiculoTaller,
} from "./modelos";

export const PROYECTOS: Proyecto[] = [
  { id: "torre", nombre: "Torre Empresarial, Zona 10", lat: 14.5995, lon: -90.5133 },
  { id: "hotel", nombre: "Hotel Casa Naranjo, Zona 9", lat: 14.6064, lon: -90.5173 },
  { id: "colegio", nombre: "Colegio San Ignacio, Carretera a El Salvador", lat: 14.56, lon: -90.47 },
  { id: "bodega", nombre: "Bodega Mixco, Zona 4", lat: 14.6349, lon: -90.6064 },
];

export const FOTOS_MUESTRA = [
  { id: "trabajo", nombre: "Trabajo técnico completado", foto: trabajo },
  { id: "materiales", nombre: "Materiales recibidos en obra", foto: materiales },
] as const;

export const TEMA: TemaPanel = { tinta: "#0f172a", linea: "#e2e8f0", fondo: "#ffffff", radio: "0.5rem" };

export const buscarProyecto = (id: string) => PROYECTOS.find((p) => p.id === id)!;

type Datos = {
  sembrado: string;
  cotizaciones: ProyectoCotizacion[];
  proveedores: ProveedorOrden[];
  colaboradores: ColaboradorCampo[];
  vehiculos: VehiculoTaller[];
  evidencias: ReporteEvidencia[];
};

// Solo el turno de mañana (hasta las 12:00) se compara contra la hora límite de entrada.
const esTardia = (ms: number) => {
  const d = new Date(ms);
  return d.getHours() < 12 && d.getHours() * 60 + d.getMinutes() > HORA_LIMITE * 60;
};

function semillas(): Datos {
  const inicio = inicioDelDia();
  const a = (h: number, m: number) => inicio + (h * 60 + m) * 60_000;
  const dias = (n: number) => inicio - n * 86_400_000 + 9 * 3_600_000;
  const cot = (n: number, cliente: string, proyecto: string, monto: number, estado: ProyectoCotizacion["estado"], antes: number): ProyectoCotizacion => ({ codigo: `COT-${n}`, cliente, proyecto, monto, estado, creada: dias(antes) });
  const col = (id: string, nombre: string, cargo: string, proyectoId: string, pctGeocerca: number, entrada?: number): ColaboradorCampo => {
    const p = buscarProyecto(proyectoId);
    const n = Number(id.slice(1));
    return {
      id, nombre, cargo, proyectoId, pctGeocerca, entrada,
      tarde: entrada === undefined ? undefined : esTardia(entrada),
      lat: entrada === undefined ? undefined : p.lat + (n % 5) * 0.00006,
      lon: entrada === undefined ? undefined : p.lon - (n % 4) * 0.00007,
    };
  };
  const ev = (n: number, colaboradorId: string, proyectoId: string, h: number, m: number, nota: string, esMaterial = false): ReporteEvidencia => ({
    id: `e${n}`, colaboradorId, proyectoId, ts: a(h, m), nota,
    foto: esMaterial ? materiales : trabajo,
    tipo: esMaterial ? "Materiales recibidos en obra" : "Trabajo técnico completado",
  });
  const orden = (id: string, proveedor: string, material: string, offset: number, estado: ProveedorOrden["estado"], recibida?: number): ProveedorOrden => ({ id, proveedor, material, fecha: diaDesdeHoy(offset), estado, recibida });
  return {
    sembrado: hoyIso(),
    cotizaciones: [
      cot(102, "Torre Empresarial Zona 10", "Sistema VRF para oficinas, piso 4", 58200, "Aprobada", 9),
      cot(103, "Hotel Casa Naranjo", "Cambio de 14 mini split en habitaciones", 39000, "Aprobada", 7),
      cot(104, "Colegio San Ignacio", "Aire acondicionado para 12 aulas", 38500, "Enviada", 6),
      cot(105, "Plaza Tikal, Mixco", "Mantenimiento anual de 18 equipos", 27400, "En revisión", 5),
      cot(106, "Clínica Dental Sonrisa", "Sistema central para 5 clínicas", 21900, "Enviada", 4),
      cot(107, "Bodegas del Valle", "Cuarto frío de 20 metros cuadrados", 19200, "En revisión", 3),
      cot(108, "Restaurante La Terraza, Zona 15", "Extracción y aire para cocina", 18600, "Enviada", 2),
      cot(109, "Colegio San Ignacio", "Mantenimiento del sistema de ventilación", 17200, "En revisión", 1),
    ],
    proveedores: [
      orden("o1", "Ductos y Láminas del Sur", "Ducto galvanizado 24x12, 40 tramos", 2, "A tiempo"),
      orden("o2", "Refrigeración Industrial GT", "Compresor scroll de 5 TR", 4, "Por confirmar"),
      orden("o3", "Suministros Eléctricos", "Cable THHN 8 AWG, 300 m, y breakers", 0, "A tiempo"),
      orden("o4", "Ductos y Láminas del Sur", "Difusores de techo, 36 unidades", -1, "Entregado", dias(1) + 3_600_000),
      orden("o5", "Refrigeración Industrial GT", "Tubería de cobre de 7/8 pulgada, 60 m", 6, "Por confirmar"),
    ],
    colaboradores: [
      col("c1", "Carlos Ruiz", "Técnico de refrigeración", "torre", 100),
      col("c2", "Luis Morales", "Piloto y soporte", "colegio", 100, a(7, 41)),
      col("c3", "Ing. Roberto Méndez", "Supervisor de proyectos", "torre", 100, a(7, 12)),
      col("c4", "Byron Ajanel", "Técnico de refrigeración", "torre", 100, a(7, 25)),
      col("c5", "Silvia Cabrera", "Coordinadora de compras", "bodega", 100, a(7, 5)),
      col("c6", "Wilfredo Chávez", "Bodeguero", "bodega", 100, a(7, 18)),
      col("c7", "Josué Tzul", "Piloto y soporte", "bodega", 96, a(7, 32)),
      col("c8", "Marlon Gómez", "Técnico eléctrico", "hotel", 91, a(8, 24)),
      col("c9", "Daniela Ramírez", "Instaladora", "hotel", 100, a(7, 40)),
      col("c10", "Kevin Sandoval", "Técnico de refrigeración", "hotel", 100, a(7, 51)),
      col("c11", "Rony Alvarado", "Piloto", "colegio", 100, a(7, 22)),
      col("c12", "Estuardo López", "Técnico eléctrico", "colegio", 100, a(7, 36)),
    ],
    vehiculos: [
      { id: "v1", nombre: "Toyota Hilux", placa: "P-482JKL", pilotoId: "c2", km: 14820, proximo: 15000, intervalo: 5000, ritmo: 85, rendimiento: 24, costoServicio: 1150, servicioPendiente: "Servicio preventivo de 15,000 km (aceite, filtros y frenos)", enTaller: false },
      { id: "v2", nombre: "Panel Hyundai H100", placa: "C-819BTR", pilotoId: "c7", km: 41200, proximo: 45000, intervalo: 5000, ritmo: 110, rendimiento: 22, costoServicio: 3800, servicioPendiente: "Cambio de embrague, vibración al arrancar", enTaller: true },
      { id: "v3", nombre: "Pickup Nissan NP300", placa: "P-215KLP", pilotoId: "c11", km: 24310, proximo: 25000, intervalo: 5000, ritmo: 95, rendimiento: 26, costoServicio: 1050, servicioPendiente: "Servicio preventivo de 25,000 km", enTaller: false },
    ],
    evidencias: [
      ev(1, "c3", "torre", 7, 48, "Tablero eléctrico del piso 4 conectado y rotulado."),
      ev(2, "c3", "torre", 10, 40, "Inspección con el cliente, sin observaciones."),
      ev(3, "c4", "torre", 8, 5, "Soportes de unidades condensadoras instalados."),
      ev(4, "c5", "bodega", 7, 50, "Recepción de tubería de cobre verificada con la orden.", true),
      ev(5, "c6", "bodega", 8, 10, "Ingreso de 36 difusores a bodega.", true),
      ev(6, "c7", "bodega", 8, 40, "Carga de ducto para el hotel, 12 tramos.", true),
      ev(7, "c8", "hotel", 9, 12, "Cableado de control de habitaciones 301 a 306."),
      ev(8, "c9", "hotel", 8, 25, "Montaje de 4 unidades interiores en el piso 3."),
      ev(9, "c9", "hotel", 10, 18, "Retiro de escombro y limpieza del área."),
      ev(10, "c10", "hotel", 8, 55, "Prueba de vacío en línea de refrigerante."),
      ev(11, "c11", "colegio", 8, 20, "Descarga de equipos en el colegio.", true),
      ev(12, "c2", "colegio", 8, 35, "Entrega de herramienta en el aula 5.", true),
    ],
  };
}

const LLAVE = "jzet-climatec-2";

function leer(): Datos {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Datos | null;
    if (guardado?.sembrado === hoyIso()) return guardado;
  } catch {
    return semillas();
  }
  return semillas();
}

export const restantes = (v: VehiculoTaller) => v.proximo - v.km;
export const estadoVehiculo = (v: VehiculoTaller): "Operativo" | "Próximo a servicio" | "En taller" => (v.enTaller ? "En taller" : restantes(v) < ALERTA_KM ? "Próximo a servicio" : "Operativo");
export const avanceServicio = (v: VehiculoTaller) => Math.min(100, Math.max(0, ((v.km - (v.proximo - v.intervalo)) / v.intervalo) * 100));
export const diasParaServicio = (v: VehiculoTaller) => Math.max(0, Math.round(restantes(v) / v.ritmo));
export const gastoCombustible = (v: VehiculoTaller) => Math.round(((v.ritmo * 30) / v.rendimiento) * PRECIO_GALON);
export const gastoTaller = (v: VehiculoTaller) => (v.enTaller || diasParaServicio(v) <= 30 ? v.costoServicio : 0);

export const calcularBono = (c: ColaboradorCampo, evidencias: ReporteEvidencia[]) => {
  const propias = evidencias.filter((e) => e.colaboradorId === c.id).length;
  const presente = c.entrada !== undefined;
  const bonos = (presente && c.pctGeocerca === 100 ? BONO_PUNTUALIDAD : 0) + (propias >= EVIDENCIAS_PARA_META ? BONO_CUMPLIMIENTO : 0) + propias * BONO_EVIDENCIA;
  const descuento = c.tarde || (presente && propias === 0) ? DESCUENTO : 0;
  return { propias, bonos, descuento, neto: bonos - descuento };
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

  const activas = t.cotizaciones.filter((c) => c.estado !== "Aprobada");
  const aprobadas = t.cotizaciones.filter((c) => c.estado === "Aprobada");
  const presentes = t.colaboradores.filter((c) => c.entrada !== undefined);
  const aTiempo = presentes.filter((c) => !c.tarde).length;
  const enTaller = t.vehiculos.filter((v) => estadoVehiculo(v) === "En taller").length;
  const proximos = t.vehiculos.filter((v) => estadoVehiculo(v) === "Próximo a servicio").length;
  const costoFlota = t.vehiculos.reduce((s, v) => s + gastoCombustible(v) + gastoTaller(v), 0);

  const resumen = {
    presentes: presentes.length,
    total: t.colaboradores.length,
    cotizacionesActivas: activas.length,
    montoActivas: activas.reduce((s, c) => s + c.monto, 0),
    montoAprobado: aprobadas.reduce((s, c) => s + c.monto, 0),
    enTaller,
    proximos,
    alertasFlota: enTaller + proximos,
    proyeccion: FACTURACION_BASE + aprobadas.reduce((s, c) => s + c.monto, 0),
    costoFlota,
    cumplimiento: presentes.length ? Math.round((aTiempo / presentes.length) * 100) : 0,
    ordenesPendientes: t.proveedores.filter((p) => p.estado !== "Entregado").length,
  };

  const cambiarVehiculo = (id: string, cambio: (v: VehiculoTaller) => VehiculoTaller) => setT((x) => ({ ...x, vehiculos: x.vehiculos.map((v) => (v.id === id ? cambio(v) : v)) }));
  const nuevaEvidencia = (c: ColaboradorCampo, proyectoId: string, nota: string, foto: string, tipo: string): ReporteEvidencia => ({ id: `e${Date.now()}`, colaboradorId: c.id, proyectoId, ts: Date.now(), nota, foto, tipo });

  return {
    ...t,
    resumen,
    crearCotizacion(cliente: string, proyecto: string, monto: number) {
      const codigo = `COT-${Math.max(100, ...t.cotizaciones.map((c) => Number(c.codigo.slice(4)))) + 1}`;
      setT((x) => ({ ...x, cotizaciones: [{ codigo, cliente, proyecto, monto, estado: "Enviada", creada: Date.now() }, ...x.cotizaciones] }));
      return codigo;
    },
    aprobarCotizacion: (codigo: string) => setT((x) => ({ ...x, cotizaciones: x.cotizaciones.map((c) => (c.codigo === codigo && c.estado !== "Aprobada" ? { ...c, estado: "Aprobada" } : c)) })),
    marcarRecibido: (id: string) => setT((x) => ({ ...x, proveedores: x.proveedores.map((p) => (p.id === id && p.estado !== "Entregado" ? { ...p, estado: "Entregado", recibida: Date.now() } : p)) })),
    marcarLlegada(colaboradorId: string) {
      const c = t.colaboradores.find((y) => y.id === colaboradorId)!;
      const p = buscarProyecto(c.proyectoId);
      const ahora = Date.now();
      setT((x) => ({
        ...x,
        colaboradores: x.colaboradores.map((y) => (y.id === colaboradorId ? { ...y, entrada: ahora, tarde: esTardia(ahora), lat: p.lat + (Math.random() - 0.5) * 0.0004, lon: p.lon + (Math.random() - 0.5) * 0.0004 } : y)),
      }));
    },
    registrarEntradaYEvidencia(colaboradorId: string, proyectoId: string, nota: string, foto: string, tipo: string) {
      const c = t.colaboradores.find((y) => y.id === colaboradorId)!;
      const p = buscarProyecto(proyectoId);
      const ahora = Date.now();
      const lat = p.lat + (Math.random() - 0.5) * 0.0004;
      const lon = p.lon + (Math.random() - 0.5) * 0.0004;
      const yaEstaba = c.entrada !== undefined;
      setT((x) => ({
        ...x,
        colaboradores: x.colaboradores.map((y) => (y.id === colaboradorId ? (yaEstaba ? { ...y, proyectoId } : { ...y, proyectoId, entrada: ahora, tarde: esTardia(ahora), lat, lon }) : y)),
        evidencias: [...x.evidencias, nuevaEvidencia(c, proyectoId, nota, foto, tipo)],
      }));
      return { yaEstaba, ts: yaEstaba ? c.entrada! : ahora, lat: yaEstaba ? c.lat! : lat, lon: yaEstaba ? c.lon! : lon, tarde: yaEstaba ? !!c.tarde : esTardia(ahora) };
    },
    registrarKilometraje(vehiculoId: string, kmFinal: number) {
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      const despues = { ...v, km: kmFinal };
      cambiarVehiculo(vehiculoId, () => despues);
      return { alerta: !v.enTaller && restantes(despues) < ALERTA_KM, restantes: restantes(despues), nombre: v.nombre, placa: v.placa };
    },
    registrarServicio: (id: string) => cambiarVehiculo(id, (v) => ({ ...v, enTaller: false, proximo: v.km + v.intervalo, ultimoServicio: Date.now() })),
    enviarATaller: (id: string) => cambiarVehiculo(id, (v) => ({ ...v, enTaller: true })),
    restablecer: () => setT(semillas()),
  };
}

export type Almacen = ReturnType<typeof useClimatec>;
