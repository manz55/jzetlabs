import { Droplets, Gauge, Refrigerator, Snowflake, WashingMachine, Zap, type LucideIcon } from "lucide-react";

export type Servicio = {
  id: string;
  nombre: string;
  desde: number;
  fijo: boolean;
  incluye: string;
  Icono: LucideIcon;
  repuestoId?: string;
};

export const SERVICIOS: Servicio[] = [
  { id: "diagnostico-aire", nombre: "Aire acondicionado que no enfría", desde: 150, fijo: false, incluye: "Revisamos el equipo en su casa y le damos el presupuesto antes de tocar nada. Los Q150 se descuentan si aprueba la reparación.", Icono: Snowflake },
  { id: "mantenimiento-aire", nombre: "Mantenimiento de aire acondicionado", desde: 275, fijo: true, incluye: "Limpieza de unidad interior y exterior, drenaje y presión. Equipos de hasta 24,000 BTU.", Icono: Snowflake },
  { id: "recarga-gas", nombre: "Recarga de gas R410A", desde: 450, fijo: true, incluye: "Detección de fuga y recarga de hasta 2 libras, con prueba de temperatura al terminar.", Icono: Gauge, repuestoId: "gas-r410a" },
  { id: "instalacion-split", nombre: "Instalación de mini split", desde: 850, fijo: true, incluye: "Soporte, tubería de hasta 3 metros, vacío del sistema y puesta en marcha.", Icono: Zap },
  { id: "diagnostico-refri", nombre: "Refrigeradora que no enfría", desde: 150, fijo: false, incluye: "Diagnóstico a domicilio de compresor, termostato y sellos. Repuestos con garantía de 3 meses.", Icono: Refrigerator },
  { id: "diagnostico-lavadora", nombre: "Lavadora o secadora con falla", desde: 150, fijo: false, incluye: "Revisamos motor, bomba de drenaje y tarjeta. Si el repuesto está en bodega, se repara en la misma visita.", Icono: WashingMachine },
  { id: "calentador", nombre: "Calentador de agua o ducha eléctrica", desde: 175, fijo: false, incluye: "Cambio de resistencia, termostato o válvula, con revisión de la instalación eléctrica.", Icono: Droplets },
];

export const buscarServicio = (id: string) => SERVICIOS.find((s) => s.id === id)!;

export const FRANJAS = ["8:00 a 10:00", "10:00 a 12:00", "14:00 a 16:00", "16:00 a 18:00"] as const;
export type Franja = (typeof FRANJAS)[number];

export const METODOS = ["Efectivo", "Transferencia BI", "Transferencia BAC", "Tarjeta con Visanet"] as const;
export type Metodo = (typeof METODOS)[number];

export const ZONAS = ["Zona 4", "Zona 9", "Zona 10", "Zona 11", "Zona 13", "Zona 14", "Zona 15, Vista Hermosa", "Zona 16, Cayalá", "Mixco, Zona 1", "Villa Nueva, Zona 4", "Carretera a El Salvador"] as const;

export type Tecnico = { id: string; nombre: string; cobertura: string };

export const TECNICOS: Tecnico[] = [
  { id: "edwin", nombre: "Edwin Pérez", cobertura: "Zonas 9, 10, 13, 14 y 15" },
  { id: "marvin", nombre: "Marvin Tzoc", cobertura: "Mixco, Zona 11 y Zona 16" },
  { id: "luis", nombre: "Luis Ajú", cobertura: "Villa Nueva y Carretera a El Salvador" },
];

export const nombreTecnico = (id?: string) => TECNICOS.find((t) => t.id === id)?.nombre;

export type Repuesto = { id: string; nombre: string; unidad: string; existencia: number; costo: number };

export const REPUESTOS_INICIALES: Repuesto[] = [
  { id: "gas-r410a", nombre: "Gas refrigerante R410A", unidad: "lb", existencia: 14, costo: 85 },
  { id: "capacitor", nombre: "Capacitor de arranque 35 µF", unidad: "unidades", existencia: 9, costo: 95 },
  { id: "sensor", nombre: "Sensor de temperatura", unidad: "unidades", existencia: 12, costo: 60 },
  { id: "bomba-drenaje", nombre: "Bomba de drenaje para lavadora", unidad: "unidades", existencia: 6, costo: 210 },
  { id: "motor-ventilador", nombre: "Motor de ventilador exterior", unidad: "unidades", existencia: 3, costo: 520 },
  { id: "tarjeta-inverter", nombre: "Tarjeta inverter para mini split", unidad: "unidades", existencia: 2, costo: 1150 },
];

export const EXISTENCIA_BAJA = 4;
export const CAPACIDAD_FRANJA = TECNICOS.length;

export const q = (n: number) => `Q${n.toLocaleString("en-US")}`;

const dos = (n: number) => String(n).padStart(2, "0");
export const isoDia = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoyIso = () => isoDia(new Date());
export const diaDesdeHoy = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return isoDia(d);
};
export const inicioDelDia = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();
export const fechaDe = (iso: string) => iso.split("-").reverse().join("/");
export const momentoDe = (ms: number) => {
  const d = new Date(ms);
  return `${dos(d.getHours())}:${dos(d.getMinutes())}, ${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const etiquetaDia = (iso: string) => (iso === diaDesdeHoy(0) ? "Hoy" : iso === diaDesdeHoy(1) ? "Mañana" : fechaDe(iso));
export const horaInicio = (f: Franja) => Number(f.split(":")[0]);

export const FILTROS_SOLICITUD = ["Por atender", "Por aprobar", "Terminadas", "Todas"] as const;
export type FiltroSolicitud = (typeof FILTROS_SOLICITUD)[number];
