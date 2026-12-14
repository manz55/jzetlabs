import { Cable, Cctv, Headset, ScanSearch, Server, Truck, Utensils, type LucideIcon } from "lucide-react";
import type { ActividadId, Sitio, Usuario } from "./tipos";

export const LETRAS = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";

export const EMPRESA = "Seguritec Guatemala, S.A.";
export const PRODUCTO = "RONDA";
export const TOLERANCIA_MINUTOS = 10;
export const JORNADA_MAXIMA_HORAS = 10;
export const AVISO_KM = 500;
export const AVISO_DIAS = 15;
export const AVISO_DOCUMENTOS_DIAS = 30;
export const TARIFA_HORA_FACTURABLE = 185;

export type Actividad = { id: ActividadId; nombre: string; corto: string; Icono: LucideIcon; facturable: boolean; pausa: boolean };

export const ACTIVIDADES: readonly Actividad[] = [
  { id: "instalacion-camaras", nombre: "Instalación de cámaras", corto: "Cámaras", Icono: Cctv, facturable: true, pausa: false },
  { id: "cableado", nombre: "Cableado estructurado", corto: "Cableado", Icono: Cable, facturable: true, pausa: false },
  { id: "servidores", nombre: "Mantenimiento de servidores", corto: "Servidores", Icono: Server, facturable: true, pausa: false },
  { id: "diagnostico", nombre: "Diagnóstico en sitio", corto: "Diagnóstico", Icono: ScanSearch, facturable: true, pausa: false },
  { id: "soporte-remoto", nombre: "Soporte remoto", corto: "Remoto", Icono: Headset, facturable: true, pausa: false },
  { id: "traslado", nombre: "Traslado entre sitios", corto: "Traslado", Icono: Truck, facturable: false, pausa: false },
  { id: "almuerzo", nombre: "Almuerzo", corto: "Almuerzo", Icono: Utensils, facturable: false, pausa: true },
];

export const actividadDe = (id: ActividadId) => ACTIVIDADES.find((a) => a.id === id) ?? ACTIVIDADES[0];

export const SITIOS: readonly Sitio[] = [
  { id: "sede", nombre: "Oficina central Seguritec", zona: "Zona 9", lat: 14.6061, lng: -90.514, radio: 200 },
  { id: "datacenter", nombre: "Centro de datos corporativo", zona: "Zona 4", lat: 14.6235, lng: -90.5155, radio: 150 },
  { id: "hospital", nombre: "Hospital privado", zona: "Zona 10", lat: 14.5985, lng: -90.5085, radio: 250 },
  { id: "edificio", nombre: "Edificio de oficinas Vista Hermosa", zona: "Zona 15", lat: 14.61, lng: -90.485, radio: 200 },
  { id: "bodega", nombre: "Bodega logística", zona: "Zona 12", lat: 14.58, lng: -90.535, radio: 300 },
  { id: "planta", nombre: "Planta industrial", zona: "Villa Nueva", lat: 14.527, lng: -90.587, radio: 350 },
  { id: "condominio", nombre: "Condominio Carretera a El Salvador", zona: "Km 14.5", lat: 14.556, lng: -90.494, radio: 300 },
  { id: "colegio", nombre: "Colegio privado", zona: "Mixco", lat: 14.633, lng: -90.606, radio: 250 },
];

export const sitioDe = (id: string) => SITIOS.find((s) => s.id === id) ?? SITIOS[0];

export const USUARIOS: readonly Usuario[] = [
  { id: "carlos", nombre: "Carlos Méndez", puesto: "Técnico en videovigilancia", rol: "tecnico", zona: "Zona 10", telefono: "5512-4487", turnoInicio: "07:30", turnoFin: "17:00", licenciaVenceEnDias: 214 },
  { id: "luis", nombre: "Luis Alberto Pérez", puesto: "Técnico en cableado", rol: "tecnico", zona: "Mixco", telefono: "4098-7731", turnoInicio: "07:30", turnoFin: "17:00", licenciaVenceEnDias: 18 },
  { id: "marvin", nombre: "Marvin Hernández", puesto: "Administrador de servidores", rol: "tecnico", zona: "Zona 18", telefono: "5733-1209", turnoInicio: "07:30", turnoFin: "17:00", licenciaVenceEnDias: 402 },
  { id: "josue", nombre: "Josué Ajú", puesto: "Técnico de campo", rol: "tecnico", zona: "Villa Nueva", telefono: "3021-6648", turnoInicio: "07:30", turnoFin: "17:00", licenciaVenceEnDias: 96 },
  { id: "kevin", nombre: "Kevin Barrios", puesto: "Técnico en videovigilancia", rol: "tecnico", zona: "Zona 7", telefono: "4277-9015", turnoInicio: "07:30", turnoFin: "17:00", licenciaVenceEnDias: 310 },
  { id: "andrea", nombre: "Andrea Chután", puesto: "Soporte de infraestructura", rol: "tecnico", zona: "Zona 11", telefono: "5890-3342", turnoInicio: "08:00", turnoFin: "17:30", licenciaVenceEnDias: null },
  { id: "wilmer", nombre: "Wilmer Tzoc", puesto: "Técnico de campo", rol: "tecnico", zona: "Chinautla", telefono: "3355-8120", turnoInicio: "07:30", turnoFin: "17:00", licenciaVenceEnDias: 150 },
  { id: "debora", nombre: "Débora Ixcoy", puesto: "Técnica en redes", rol: "tecnico", zona: "Zona 6", telefono: "4661-2273", turnoInicio: "07:30", turnoFin: "17:00", licenciaVenceEnDias: null },
  { id: "hugo", nombre: "Hugo Estrada", puesto: "Técnico en cableado", rol: "tecnico", zona: "San Miguel Petapa", telefono: "5104-7786", turnoInicio: "07:30", turnoFin: "17:00", licenciaVenceEnDias: 260 },
  { id: "rodrigo", nombre: "Ing. Rodrigo Aldana", puesto: "Gerente de operaciones", rol: "admin", zona: "Zona 9", telefono: "5500-1842", turnoInicio: "08:00", turnoFin: "17:30", licenciaVenceEnDias: null },
  { id: "patricia", nombre: "Licda. Patricia Girón", puesto: "Coordinadora de servicio", rol: "admin", zona: "Zona 9", telefono: "5500-1843", turnoInicio: "08:00", turnoFin: "17:30", licenciaVenceEnDias: null },
];

export const TECNICOS = USUARIOS.filter((u) => u.rol === "tecnico");
export const ADMINISTRADORES = USUARIOS.filter((u) => u.rol === "admin");
export const usuarioDe = (id: string) => USUARIOS.find((u) => u.id === id) ?? USUARIOS[0];

export const MOTIVOS_SIN_GPS = ["Sin señal en el sitio", "Permiso de ubicación bloqueado", "Teléfono sin batería", "Otro motivo"] as const;

export const SECCIONES = [
  { id: "funcionalidades", nombre: "Funcionalidades" },
  { id: "como-funciona", nombre: "Cómo funciona" },
  { id: "alertas", nombre: "Alertas" },
  { id: "retorno", nombre: "Retorno" },
] as const;
