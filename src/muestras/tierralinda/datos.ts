import { useEffect, useState } from "react";

export const WHATSAPP = "50238842078";
export const TELEFONO = "3884 2078";
export const DIRECCION = "Km 32.5 Carretera a la Antigua Guatemala, aldea Zorzoya 1, San Lucas Sacatepéquez";
export const MAPS = "https://www.google.com/maps/search/?api=1&query=Tierra+Linda+Jardin+Para+Eventos+San+Lucas";
export const FACEBOOK = "https://www.facebook.com/TierraLindaJardinEventos";
export const INSTAGRAM = "https://www.instagram.com/jardin_tierra_linda/";

export const foto = (id: string, ancho: number, alto: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=74`;

export const CELEBRACIONES = [
  { nombre: "Bodas", texto: "Ceremonia y recepción en el mismo jardín.", foto: "1772127822525-7eda37383b9f", alt: "Recepción de boda al aire libre con mesas montadas" },
  { nombre: "Quince años", texto: "Montaje, cena y pista para celebrar en familia.", foto: "1763553113391-a659bee36e06", alt: "Mesas de recepción con arreglos florales" },
  { nombre: "Graduaciones y convivios", texto: "Para promociones, empresas y grupos de fin de año.", foto: "1694726361295-6a188bc577b3", alt: "Focos colgantes encendidos de noche" },
  { nombre: "Cumpleaños", texto: "Una tarde al aire libre con los suyos.", foto: "1737131148863-30bdc1f0af49", alt: "Sillas de madera en un jardín" },
];

export const TIPOS = ["Boda", "Quince años", "Graduación", "Convivio", "Cumpleaños"];

export const MESES = [0, 1, 2, 3].map((mes) => ({ anio: 2027, mes }));

export type EstadoFecha = "libre" | "consultar" | "apartada" | "reservada";
export const NOMBRE_ESTADO: Record<EstadoFecha, string> = { libre: "Libre", consultar: "Consultar", apartada: "Apartada", reservada: "Reservada" };

export type Solicitud = { id: number; nombre: string; telefono: string; tipo: string; invitados: number; fecha: string; nota: string; atendida: boolean };

const PUBLICADAS = ["2027-01-23", "2027-01-30", "2027-02-06", "2027-03-06", "2027-04-03", "2027-04-10"];

export const iso = (anio: number, mes: number, dia: number) => `${anio}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
const aFecha = (f: string) => new Date(`${f}T12:00:00`);
export const nombreMes = (anio: number, mes: number) => new Date(anio, mes, 1).toLocaleDateString("es-GT", { month: "long", year: "numeric" });
export const fechaLarga = (f: string) => aFecha(f).toLocaleDateString("es-GT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export function textoPublicacion(libres: string[]) {
  const porMes = new Map<string, number[]>();
  for (const f of libres) {
    const mes = aFecha(f).toLocaleDateString("es-GT", { month: "long" });
    porMes.set(mes, [...(porMes.get(mes) ?? []), aFecha(f).getDate()]);
  }
  const lineas = [...porMes].map(([mes, dias]) => `${mes[0].toUpperCase()}${mes.slice(1)}: ${new Intl.ListFormat("es").format(dias.map(String))}`);
  return `Fechas disponibles en Tierra Linda\n${lineas.join("\n")}\nCotizaciones por WhatsApp: https://wa.me/${WHATSAPP}`;
}

type Datos = { fechas: Record<string, EstadoFecha>; solicitudes: Solicitud[] };
const CLAVE = "muestra-tierralinda-v1";
const INICIAL: Datos = { fechas: Object.fromEntries(PUBLICADAS.map((f) => [f, "libre"])), solicitudes: [] };

function leer(): Datos {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "null") ?? INICIAL;
  } catch {
    return INICIAL;
  }
}

export function useJardin() {
  const [datos, setDatos] = useState(leer);
  useEffect(() => localStorage.setItem(CLAVE, JSON.stringify(datos)), [datos]);
  return {
    ...datos,
    estadoDe: (f: string): EstadoFecha => datos.fechas[f] ?? "consultar",
    marcar: (f: string, estado: EstadoFecha) => setDatos((d) => ({ ...d, fechas: { ...d.fechas, [f]: estado } })),
    solicitar: (s: Omit<Solicitud, "id" | "atendida">) => setDatos((d) => ({ ...d, solicitudes: [{ ...s, id: Date.now(), atendida: false }, ...d.solicitudes] })),
    atender: (id: number) => setDatos((d) => ({ ...d, solicitudes: d.solicitudes.map((s) => (s.id === id ? { ...s, atendida: true } : s)) })),
  };
}

export type Jardin = ReturnType<typeof useJardin>;
