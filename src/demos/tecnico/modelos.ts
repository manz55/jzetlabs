export type Rol = "dueno" | "supervisor" | "colaborador";
export type ClavePermiso = "personal" | "marcar" | "bonos" | "ubicaciones";
export type OrigenMarcaje = "Llegada automática por geocerca" | "Entrada manual" | "Marcado desde oficina";
export type TipoMovimiento = "bono" | "descuento";
export type TipoAlerta = "llegada" | "tardanza" | "evidencia" | "material" | "flota" | "aviso" | "fraude" | "gps";
export type TipoServicio = "Mantenimiento preventivo" | "Reparación mecánica" | "Incidente / choque";

export type PermisosAdmin = Record<ClavePermiso, boolean>;

export interface Proyecto {
  id: string;
  codigo: string;
  nombre: string;
  cliente: string;
  lat: number;
  lon: number;
}

export interface Empleado {
  id: string;
  nombre: string;
  puesto: string;
  telefono: string;
  dpi: string;
  emergencia: string;
  ingreso: string;
  salario: number;
  proyectoId: string;
  vehiculoId?: string;
  activo: boolean;
  pin: string;
  dispositivo: string;
  gps: boolean;
  intentoBloqueado?: number;
}

export interface MarcajeTiempo {
  empleadoId: string;
  proyectoId: string;
  entrada: number;
  salida?: number;
  lat: number;
  lon: number;
  origen: OrigenMarcaje;
  tarde: boolean;
}

export interface EvidenciaTrabajo {
  id: string;
  empleadoId: string;
  proyectoId: string;
  ts: number;
  nota: string;
  foto: string;
  tipo: string;
}

export interface ServicioVehiculo {
  id: string;
  tipo: TipoServicio;
  descripcion: string;
  taller: string;
  costo: number;
  ts: number;
}

export interface VehiculoAsignado {
  id: string;
  ultimoMantenimiento: number;
  estado: "Operativo" | "Con incidente";
  ruta: string;
  velocidad: number;
  historial: ServicioVehiculo[];
  nombre: string;
  placa: string;
  km: number;
  kmSalida: number;
  proximo: number;
  intervalo: number;
}

export interface Material {
  id: string;
  nombre: string;
  unidad: string;
  stock: number;
  minimo: number;
}

export interface MaterialUtilizado {
  id: string;
  empleadoId: string;
  proyectoId: string;
  materialId: string;
  cantidad: number;
  ts: number;
}

export interface MovimientoNomina {
  id: string;
  empleadoId: string;
  tipo: TipoMovimiento;
  monto: number;
  motivo: string;
  ts: number;
  autor: string;
}

export interface NotificacionDirecta {
  id: string;
  destino: "admin" | "empleado";
  empleadoId?: string;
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
export const DESCUENTO_TARDANZA = 75;
export const EVIDENCIAS_PARA_META = 2;

export const q = (n: number) => `${n < 0 ? "-" : ""}Q${Math.abs(n).toLocaleString("en-US")}`;
export const km = (n: number) => `${n.toLocaleString("en-US")} km`;

const dos = (n: number) => String(n).padStart(2, "0");
export const isoDia = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoyIso = () => isoDia(new Date());
export const inicioDelDia = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();
export const fechaDe = (iso: string) => iso.split("-").reverse().join("/");
export const hora = (ms: number) => `${dos(new Date(ms).getHours())}:${dos(new Date(ms).getMinutes())}`;
export const momentoDe = (ms: number) => {
  const d = new Date(ms);
  return `${hora(ms)}, ${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const coordenadas = (lat: number, lon: number) => `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
export const duracion = (horas: number) => `${Math.floor(horas)} h ${dos(Math.round((horas % 1) * 60))} min`;
export const iniciales = (nombre: string) => nombre.split(" ").filter((p) => !p.endsWith(".")).slice(0, 2).map((p) => p[0]).join("");
