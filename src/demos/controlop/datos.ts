import trabajo from "@/assets/sistema/obra-cuadrilla.jpg";
import entrega from "@/assets/demo-distribuidora/cajas.jpg";

export type Punto = { id: string; nombre: string; lat: number; lon: number; x: number; y: number; etiquetaALaIzquierda?: boolean };

export const PUNTOS: Punto[] = [
  { id: "zona10", nombre: "Proyecto Zona 10", lat: 14.5995, lon: -90.5133, x: 44, y: 40 },
  { id: "mixco", nombre: "Bodega Mixco", lat: 14.6349, lon: -90.6064, x: 18, y: 22 },
  { id: "carretera", nombre: "Ruta Carretera a El Salvador", lat: 14.56, lon: -90.47, x: 86, y: 84, etiquetaALaIzquierda: true },
  { id: "cayala", nombre: "Cliente Cayalá", lat: 14.587, lon: -90.503, x: 72, y: 52 },
];

export const buscarPunto = (id: string) => PUNTOS.find((p) => p.id === id)!;

export const FOTOS_MUESTRA = [
  { id: "trabajo", nombre: "Trabajo técnico completado", foto: trabajo },
  { id: "entrega", nombre: "Entrega verificada", foto: entrega },
] as const;

export const BONO_PUNTUALIDAD = 350;
export const BONO_RUTA = 200;
export const BONO_EVIDENCIA = 50;
export const DESCUENTO = 75;
export const EVIDENCIAS_PARA_META = 2;
export const HORA_LIMITE = 8;
export const ALERTA_KM = 300;
export const CRITICO_KM = 100;
export const PRECIO_GALON = 32;
export const HISTORICO_PUNTUAL = 230;
export const HISTORICO_TOTAL = 250;
export const MES_ANTERIOR = { puntualidad: 88, geocerca: 94, evidencias: 71 };

export const q = (n: number) => `${n < 0 ? "-" : ""}Q${Math.abs(n).toLocaleString("en-US")}`;
export const km = (n: number) => `${n.toLocaleString("en-US")} km`;

const dos = (n: number) => String(n).padStart(2, "0");
export const isoDia = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoyIso = () => isoDia(new Date());
export const inicioDelDia = () => new Date(new Date().setHours(0, 0, 0, 0)).getTime();
export const hora = (ms: number) => `${dos(new Date(ms).getHours())}:${dos(new Date(ms).getMinutes())}`;
export const momentoDe = (ms: number) => {
  const d = new Date(ms);
  return `${hora(ms)}, ${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
};
export const coordenadas = (lat: number, lon: number) => `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
