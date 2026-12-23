export type Rol = "dueno" | "supervisor" | "colaborador";
export type ClavePermiso = "personal" | "marcar" | "bonos" | "ubicaciones" | "finanzas";
export type OrigenMarcaje = "Llegada automática por geocerca" | "Entrada manual" | "Marcado desde oficina";
export type TipoMovimiento = "bono" | "descuento" | "extra";
export type TipoAlerta = "llegada" | "tardanza" | "evidencia" | "material" | "flota" | "aviso" | "fraude" | "gps";

export type PermisosAdmin = Record<ClavePermiso, boolean>;

export interface Proyecto {
  id: string;
  codigo: string;
  nombre: string;
  cliente: string;
  direccion: string;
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
  nit: string;
  direccion: string;
  banco: string;
  cuenta: string;
  tipoCuenta: "Monetaria" | "Ahorro";
  igssAfiliacion: string;
  igssActivo: boolean;
  igssPct: number;
  isrActivo: boolean;
  ubicacion: UbicacionVivo;
  gps: boolean;
  intentoBloqueado?: number;
}

export interface UbicacionVivo {
  estado: "transito" | "parada";
  lat: number;
  lon: number;
  direccion: string;
  velocidad: number;
  trafico: "Tráfico fluido" | "Tráfico moderado" | "Congestión";
  paradaLugar: string;
  paradaMin: number;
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

export type TipoServicio = "Cambio de aceite" | "Frenos" | "Llantas" | "Batería" | "Servicio general";
export type TipoIncidente = "Pinchazo" | "Rayón" | "Multa EMETRA" | "Falla mecánica" | "Percance vial";
export type EstadoIncidente = "Abierto" | "En proceso" | "Resuelto";

export interface ServicioVehiculo {
  id: string;
  tipo: TipoServicio;
  descripcion: string;
  taller: string;
  costo: number;
  ts: number;
  km: number;
}

export interface CargaCombustible {
  id: string;
  gasolinera: string;
  galones: number;
  monto: number;
  odometro: number;
  ts: number;
}

export interface Incidente {
  id: string;
  vehiculoId: string;
  tipo: TipoIncidente;
  descripcion: string;
  responsable: string;
  estado: EstadoIncidente;
  ts: number;
}

export interface ParadaVehiculo {
  lugar: string;
  minutos: number;
  hora: string;
}

export interface RecorridoVehiculo {
  encendido: string;
  ruta: string;
  paradas: ParadaVehiculo[];
  velocidadMaxima: number;
}

export interface VehiculoAsignado {
  id: string;
  nombre: string;
  placa: string;
  km: number;
  kmSalida: number;
  proximo: number;
  intervalo: number;
  combustible: number;
  ultimoMantenimiento: number;
  recorrido: RecorridoVehiculo;
  historial: ServicioVehiculo[];
  cargas: CargaCombustible[];
}

export interface UbicacionMaterial {
  lugar: string;
  cantidad: number;
}

export interface Proveedor {
  id: string;
  nombre: string;
  contacto: string;
  telefono: string;
  credito: number;
  entrega: number;
  ordenes: number;
  rubro: string;
}

export interface Material {
  id: string;
  nombre: string;
  unidad: string;
  ubicaciones: UbicacionMaterial[];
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

export type TipoChecklist = "instalacion" | "migracion";

export interface TareaObra {
  id: string;
  proyectoId: string;
  tipo: TipoChecklist;
  titulo: string;
  hechaTs?: number;
  hechaPor?: string;
  firmante?: string;
}

export type EstadoEncargo = "pendiente" | "en_ruta" | "completado";

export interface Encargo {
  id: string;
  descripcion: string;
  responsableId: string;
  origen: string;
  destino: string;
  creado: number;
  limite: number;
  estado: EstadoEncargo;
  confirmadoTs?: number;
  completadoTs?: number;
  validado: boolean;
  exigidoTs?: number;
}

export type TipoSolicitud = "Material urgente" | "Falla de vehículo" | "Adelanto de sueldo" | "Permiso" | "Viáticos";
export type EstadoSolicitud = "Pendiente" | "Aprobada" | "Rechazada";

export interface Solicitud {
  id: string;
  empleadoId: string;
  tipo: TipoSolicitud;
  detalle: string;
  monto?: number;
  ts: number;
  estado: EstadoSolicitud;
  resueltaPor?: string;
}

export interface Mensaje {
  id: string;
  empleadoId: string;
  de: "empleado" | "oficina";
  texto: string;
  ts: number;
}

export type EstadoCotizacion = "Emitida" | "Pendiente de firma" | "Aprobada" | "Rechazada";

export interface LineaCotizacion {
  itemId: string;
  cantidad: number;
}

export interface Cotizacion {
  id: string;
  numero: string;
  cliente: string;
  lineas: LineaCotizacion[];
  margen: number;
  costo: number;
  subtotal: number;
  ts: number;
  estado: EstadoCotizacion;
}

export type ConceptoViatico = "Combustible" | "Alimentación" | "Hospedaje";

export interface Viatico {
  id: string;
  empleadoId: string;
  concepto: ConceptoViatico;
  destino: string;
  monto: number;
  tipo: "Reembolsable" | "Anticipo";
  estado: "Pendiente" | "Liquidado";
  ts: number;
}

export interface Prestamo {
  id: string;
  empleadoId: string;
  motivo: string;
  monto: number;
  saldo: number;
  cuota: number;
  ts: number;
}

export interface PagoPendiente {
  id: string;
  empleadoId: string;
  concepto: string;
  monto: number;
  ts: number;
  pagado: boolean;
}

export interface NotaBitacora {
  id: string;
  empleadoId: string;
  texto: string;
  autor: string;
  ts: number;
}

export interface GestionAlerta {
  estado: "resuelta" | "escalada";
  autor: string;
  ts: number;
}

export interface OrdenTaller {
  id: string;
  vehiculoId: string;
  motivo: string;
  ts: number;
}

export interface PedidoMaterial {
  id: string;
  empleadoId: string;
  proyectoId: string;
  materialId: string;
  cantidad: number;
  ts: number;
  atendido: boolean;
}

export interface MovimientoNomina {
  id: string;
  empleadoId: string;
  tipo: TipoMovimiento;
  monto: number;
  motivo: string;
  ts: number;
  autor: string;
  horas?: number;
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

export const IGSS_PATRONAL = 12.67;
export const PROVISION_MENSUAL = 8.33;
export const ISR_DEDUCCION_PERSONAL = 48000;
export const UMBRAL_FIRMA = 25000;
export const MONTO_ADELANTO_DUENO = 500;
export const IVA = 12;
export const RADIO_PERIMETRO = 100;
export const JORNADA_HORAS = 8;
export const HORA_LIMITE = 8;
export const ALERTA_KM = 300;
export const BONO_PUNTUALIDAD = 350;
export const BONO_CUMPLIMIENTO = 200;
export const BONO_EVIDENCIA = 50;
export const DESCUENTO_TARDANZA = 75;
export const INCENTIVO_LEY = 250;
export const IGSS_LABORAL = 4.83;
export const BODEGA = "Bodega Central Zona 12 · Estante A2";
export const EVIDENCIAS_PARA_META = 2;

export const q = (n: number) => `${n < 0 ? "-" : ""}Q${Math.abs(n).toLocaleString("en-US", Number.isInteger(n) ? undefined : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const km = (n: number) => `${n.toLocaleString("en-US")} km`;

const dos = (n: number) => String(n).padStart(2, "0");
export const isoDia = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoyIso = () => isoDia(new Date());
export const inicioDelDia = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();
export const fechaDe = (iso: string) => iso.split("-").reverse().join("/");
export const hora = (ms: number) => `${dos(new Date(ms).getHours())}:${dos(new Date(ms).getMinutes())}`;
export const stockTotal = (m: { ubicaciones: { cantidad: number }[] }) => m.ubicaciones.reduce((s, u) => s + u.cantidad, 0);
export const momentoDe = (ms: number) => {
  const d = new Date(ms);
  return `${hora(ms)}, ${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const coordenadas = (lat: number, lon: number) => `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
export const duracion = (horas: number) => `${Math.floor(horas)} h ${dos(Math.round((horas % 1) * 60))} min`;
export const iniciales = (nombre: string) => nombre.split(" ").filter((p) => !p.endsWith(".")).slice(0, 2).map((p) => p[0]).join("");

export const EQUIPO_SEGURIDAD = ["Casco", "Chaleco reflectivo", "Botas de seguridad", "Guantes", "Arnés para alturas"];
export const EQUIPO_OBLIGATORIO = EQUIPO_SEGURIDAD.slice(0, 4);
export const PRUEBAS_CIERRE = [
  "Pruebas de enlace y grabación aprobadas",
  "Cableado etiquetado y canalizado",
  "Tierra física y protecciones verificadas",
  "Área limpia y sin herramienta olvidada",
  "Fotos de entrega subidas",
];

export interface RegistroIndumentaria {
  empleadoId: string;
  items: string[];
  foto?: string;
  ts: number;
}

export interface CierreObra {
  id: string;
  proyectoId: string;
  empleadoId: string;
  firmante: string;
  ts: number;
}

export interface ConsultaCliente {
  id: string;
  cliente: string;
  contacto: string;
  detalle: string;
  estimado: number;
  ts: number;
  estado: "Sin atender" | "Atendida";
}
