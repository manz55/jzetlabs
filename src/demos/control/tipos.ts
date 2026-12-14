export type Rol = "tecnico" | "admin";

export type Usuario = {
  id: string;
  nombre: string;
  puesto: string;
  rol: Rol;
  zona: string;
  telefono: string;
  turnoInicio: string;
  turnoFin: string;
  licenciaVenceEnDias: number | null;
};

export type Sitio = {
  id: string;
  nombre: string;
  zona: string;
  lat: number;
  lng: number;
  radio: number;
};

export type ActividadId =
  | "instalacion-camaras"
  | "cableado"
  | "servidores"
  | "diagnostico"
  | "soporte-remoto"
  | "traslado"
  | "almuerzo";

export type Posicion = { lat: number; lng: number; precision: number; en: number };

export type Marca = {
  en: number;
  posicion: Posicion | null;
  distancia: number | null;
  enZona: boolean | null;
  sinGps: boolean;
  motivo: string | null;
};

export type Segmento = {
  id: string;
  actividad: ActividadId;
  sitioId: string;
  desde: number;
  hasta: number | null;
};

export type Jornada = {
  id: string;
  usuarioId: string;
  dia: string;
  programada: number;
  entrada: Marca;
  salida: Marca | null;
  sitioId: string;
  vehiculoId: string | null;
  kmInicio: number | null;
  kmFin: number | null;
  segmentos: Segmento[];
  gpsPerdidoDesde: number | null;
};

export type Vehiculo = {
  id: string;
  placa: string;
  modelo: string;
  tipo: "pickup" | "panel" | "moto";
  odometro: number;
  servicio: string;
  servicioKm: number;
  intervaloKm: number;
  servicioFecha: number;
  intervaloDias: number;
  tarjetaVence: number;
  enTaller: boolean;
};

export type Atencion = { en: number; por: string; nota: string };

export type Estado = {
  jornadas: Jornada[];
  vehiculos: Vehiculo[];
  posiciones: Record<string, Posicion>;
  atenciones: Record<string, Atencion>;
};

export type TipoAlerta =
  | "tardanza"
  | "fuera-zona"
  | "sin-gps"
  | "gps-perdido"
  | "jornada-larga"
  | "sin-salida"
  | "mantenimiento"
  | "tarjeta"
  | "licencia";

export type Alerta = {
  id: string;
  tipo: TipoAlerta;
  critica: boolean;
  titulo: string;
  detalle: string;
  usuarioId: string | null;
  vehiculoId: string | null;
  en: number;
};

export type NivelServicio = "vencido" | "proximo" | "aldia";

export type EstadoServicio = {
  kmRestantes: number;
  diasRestantes: number;
  nivel: NivelServicio;
  avanceKm: number;
  avanceDias: number;
};
