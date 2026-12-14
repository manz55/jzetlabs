export type OrigenMarcaje = "Llegada automática por geocerca" | "Llegada manual";
export type EstadoCotizacion = "Enviada" | "Aprobada";
export type EstadoOrden = "A tiempo" | "Por confirmar" | "Urgente" | "Entregado";
export type EstadoVehiculo = "Operativo" | "Próximo a servicio" | "En taller";
export type TipoAlerta = "llegada" | "tardanza" | "evidencia" | "material" | "flota";

export interface Proyecto {
  id: string;
  codigo: string;
  nombre: string;
  cliente: string;
  lat: number;
  lon: number;
  presupuesto: number;
  manoDeObra: number;
}

export interface Colaborador {
  id: string;
  nombre: string;
  cargo: string;
  proyectoId: string;
  vehiculoId?: string;
  salario: number;
  horasExtraMes: number;
  telefono: string;
}

export interface MarcajeGPS {
  id: string;
  colaboradorId: string;
  proyectoId: string;
  entrada: number;
  salida?: number;
  lat: number;
  lon: number;
  origen: OrigenMarcaje;
  tarde: boolean;
  horasTrabajadas?: number;
  horasExtra?: number;
}

export interface EvidenciaFoto {
  id: string;
  colaboradorId: string;
  proyectoId: string;
  ts: number;
  nota: string;
  foto: string;
  tipo: string;
}

export interface Cotizacion {
  codigo: string;
  cliente: string;
  sistema: string;
  monto: number;
  estado: EstadoCotizacion;
  creada: number;
}

export interface OrdenMaterial {
  id: string;
  proveedor: string;
  material: string;
  proyectoId: string;
  costo: number;
  fecha: string;
  estado: EstadoOrden;
  solicitante?: string;
  creada: number;
  entregada?: number;
}

export interface VehiculoFlota {
  id: string;
  nombre: string;
  placa: string;
  km: number;
  proximo: number;
  intervalo: number;
  ritmo: number;
  rendimiento: number;
  costoServicio: number;
  servicioPendiente: string;
  combustibleMes: number;
  enTaller: boolean;
  falla?: string;
  ultimoServicio?: number;
}

export interface Notificacion {
  id: string;
  tipo: TipoAlerta;
  texto: string;
  ts: number;
  leida: boolean;
}

export const RADIO_PERIMETRO = 100;
export const JORNADA_HORAS = 8;
export const HORA_LIMITE = 8;
export const ALERTA_KM = 300;
export const BONO_PUNTUALIDAD = 350;
export const BONO_CUMPLIMIENTO = 200;
export const BONO_EVIDENCIA = 50;
export const PAGO_HORA_EXTRA = 35;
export const DESCUENTO = 75;
export const EVIDENCIAS_PARA_META = 2;
export const PRECIO_GALON = 32;
export const INGRESO_RECURRENTE = 66900;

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
export const duracion = (horas: number) => `${Math.floor(horas)} h ${dos(Math.round((horas % 1) * 60))} min`;
