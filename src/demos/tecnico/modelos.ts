export type EstadoCotizacion = "Enviada" | "En revisión" | "Aprobada";
export type EstadoProveedor = "A tiempo" | "Por confirmar" | "Entregado";
export type EstadoVehiculo = "Operativo" | "Próximo a servicio" | "En taller";

export interface Proyecto {
  id: string;
  nombre: string;
  lat: number;
  lon: number;
}

export interface ProyectoCotizacion {
  codigo: string;
  cliente: string;
  proyecto: string;
  monto: number;
  estado: EstadoCotizacion;
  creada: number;
}

export interface ProveedorOrden {
  id: string;
  proveedor: string;
  material: string;
  fecha: string;
  estado: EstadoProveedor;
  recibida?: number;
}

export interface ColaboradorCampo {
  id: string;
  nombre: string;
  cargo: string;
  proyectoId: string;
  pctGeocerca: number;
  entrada?: number;
  tarde?: boolean;
  lat?: number;
  lon?: number;
}

export interface VehiculoTaller {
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
  servicioPendiente: string;
  enTaller: boolean;
  ultimoServicio?: number;
}

export interface ReporteEvidencia {
  id: string;
  colaboradorId: string;
  proyectoId: string;
  ts: number;
  nota: string;
  foto: string;
  tipo: string;
}

export const ALERTA_KM = 300;
export const BONO_PUNTUALIDAD = 350;
export const BONO_CUMPLIMIENTO = 200;
export const BONO_EVIDENCIA = 50;
export const DESCUENTO = 75;
export const EVIDENCIAS_PARA_META = 2;
export const HORA_LIMITE = 8;
export const PRECIO_GALON = 32;
export const FACTURACION_BASE = 121300;

export const q = (n: number) => `${n < 0 ? "-" : ""}Q${Math.abs(n).toLocaleString("en-US")}`;
export const km = (n: number) => `${n.toLocaleString("en-US")} km`;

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
export const hora = (ms: number) => `${dos(new Date(ms).getHours())}:${dos(new Date(ms).getMinutes())}`;
export const momentoDe = (ms: number) => {
  const d = new Date(ms);
  return `${hora(ms)}, ${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const coordenadas = (lat: number, lon: number) => `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
