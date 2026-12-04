import { useEffect, useState } from "react";

export const WHATSAPP = "50238842078";
export const TELEFONO = "3884 2078";
export const DIRECCION = "Km 32.5 Carretera a la Antigua Guatemala, aldea Zorzoya 1, San Lucas Sacatepéquez";
export const MAPS = "https://www.google.com/maps/search/?api=1&query=Tierra+Linda+Jardin+Para+Eventos+San+Lucas";
export const WAZE = "https://waze.com/ul?ll=14.5868788,-90.6545881&navigate=yes";
export const MAPA_INCRUSTADO = "https://maps.google.com/maps?q=14.5868788,-90.6545881&z=15&output=embed";
export const FACEBOOK = "https://www.facebook.com/TierraLindaJardinEventos";
export const INSTAGRAM = "https://www.instagram.com/jardin_tierra_linda/";

export const foto = (id: string, ancho: number, alto: number) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=76`;

export const FOTO_PORTADA = "1707333514312-39cf7658479c";

export const CELEBRACIONES = [
  { nombre: "Bodas al aire libre", tipo: "Boda", texto: "Ceremonia y recepción en el mismo jardín, con luz de tarde y de noche.", foto: "1425421598808-4a22ce59cc97", alt: "Mesas montadas bajo un árbol iluminado con series de luces" },
  { nombre: "XV Años y Graduaciones", tipo: "XV años", texto: "Cena, brindis y pista para celebrar en familia o con la promoción.", foto: "1643066873293-686f7370f9d7", alt: "Mesas largas servidas de noche con velas y lámparas colgantes" },
  { nombre: "Eventos Corporativos y Convivios", tipo: "Evento corporativo", texto: "Reuniones de empresa, premiaciones y convivios de fin de año.", foto: "1780682569879-f271082ae2cd", alt: "Carpa con mesas montadas sobre un jardín" },
];

export const AMENIDADES = ["Parqueo privado", "Área techada", "Jardines iluminados"];

export const RESENAS = [
  { texto: "Elegimos este hermoso jardín para celebrar nuestra boda y no pudimos haber tomado una mejor decisión.", autor: "Maryorith De Leon" },
  { texto: "Un lugar muy agradable, especial, acogedor, el servicio es muy atento.", autor: "Angel Marquez" },
];

export const TIPOS = ["Boda", "XV años", "Graduación", "Evento corporativo", "Convivio", "Cumpleaños"];
export const INVITADOS = ["50", "100", "150", "200+"];
export const HORARIOS = ["Día / Tarde", "Noche"];

export type EstadoFecha = "libre" | "consultar" | "apartada" | "reservada";
export const ESTADOS: EstadoFecha[] = ["libre", "consultar", "apartada", "reservada"];
export const NOMBRE_ESTADO: Record<EstadoFecha, string> = { libre: "Libre", consultar: "Por consultar", apartada: "Apartada", reservada: "Reservada" };
export const OCUPADAS: EstadoFecha[] = ["apartada", "reservada"];

export type Cotizacion = { nombre: string; tipo: string; invitados: string; horario: string; fecha: string };
export type Solicitud = Cotizacion & { id: number; atendida: boolean };

const dosCifras = (n: number) => String(n).padStart(2, "0");
export const iso = (anio: number, mes: number, dia: number) => `${anio}-${dosCifras(mes + 1)}-${dosCifras(dia)}`;
const aFecha = (f: string) => new Date(`${f}T12:00:00`);
const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const AHORA = new Date();
export const HOY = iso(AHORA.getFullYear(), AHORA.getMonth(), AHORA.getDate());

export const MESES = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(AHORA.getFullYear(), AHORA.getMonth() + i, 1);
  return { anio: d.getFullYear(), mes: d.getMonth() };
});

export const prefijoMes = (indice: number) => iso(MESES[indice].anio, MESES[indice].mes, 1).slice(0, 7);
export const soloMes = (indice: number) => new Date(MESES[indice].anio, MESES[indice].mes, 1).toLocaleDateString("es-GT", { month: "long" });
export const nombreMes = (indice: number) => `${mayuscula(soloMes(indice))} ${MESES[indice].anio}`;
export const fechaCorta = (f: string) => f.split("-").reverse().join("/");
export const fechaLarga = (f: string) => mayuscula(aFecha(f).toLocaleDateString("es-GT", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
export const momento = (ms: number) => {
  const d = new Date(ms);
  return `${dosCifras(d.getHours())}:${dosCifras(d.getMinutes())}, ${dosCifras(d.getDate())}/${dosCifras(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const mensajeCotizacion = (c: Cotizacion) =>
  [
    `Hola, soy ${c.nombre || "(su nombre)"}. Quiero cotizar un evento en Tierra Linda.`,
    "",
    `📅 Fecha: ${c.fecha ? `${fechaLarga(c.fecha)} (${fechaCorta(c.fecha)})` : "(elija un día)"}`,
    `🎉 Evento: ${c.tipo}`,
    `👥 Invitados: ${c.invitados}`,
    `🕒 Horario: ${c.horario}`,
  ].join("\n");

export const enlaceWhatsApp = (mensaje: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;

export function textoPublicacion(libres: string[]) {
  if (libres.length === 0) return `🌿 Tierra Linda, San Lucas\n\nEscríbanos para consultar fechas:\n📲 https://wa.me/${WHATSAPP}`;
  const porMes = new Map<string, string[]>();
  for (const f of libres) {
    const d = aFecha(f);
    const mes = mayuscula(`${d.toLocaleDateString("es-GT", { month: "long" })} ${d.getFullYear()}`);
    porMes.set(mes, [...(porMes.get(mes) ?? []), `• ${mayuscula(d.toLocaleDateString("es-GT", { weekday: "long" }))} ${d.getDate()}`]);
  }
  const bloques = [...porMes].map(([mes, dias]) => `📅 ${mes}\n${dias.join("\n")}`);
  return `🌿 Fechas disponibles en Tierra Linda San Lucas\n\n${bloques.join("\n\n")}\n\n📍 Km 32.5 Carretera a la Antigua\n📲 Cotice por WhatsApp: https://wa.me/${WHATSAPP}`;
}

type Datos = { fechas: Record<string, EstadoFecha>; notas: Record<string, string>; solicitudes: Solicitud[] };
const CLAVE = "muestra-tierralinda-v2";
const PUBLICADAS = ["2027-01-23", "2027-01-30", "2027-02-06", "2027-03-06", "2027-04-03", "2027-04-10"];
const INICIAL: Datos = { fechas: Object.fromEntries(PUBLICADAS.map((f) => [f, "libre"])), notas: {}, solicitudes: [] };

function leer(): Datos {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? "null") ?? INICIAL;
  } catch {
    return INICIAL;
  }
}

const mismaCotizacion = (a: Cotizacion, b: Cotizacion) => a.nombre === b.nombre && a.fecha === b.fecha && a.tipo === b.tipo && a.invitados === b.invitados && a.horario === b.horario;

export function useJardin() {
  const [datos, setDatos] = useState(leer);
  useEffect(() => localStorage.setItem(CLAVE, JSON.stringify(datos)), [datos]);
  useEffect(() => {
    const sincronizar = (e: StorageEvent) => e.key === CLAVE && setDatos(leer());
    addEventListener("storage", sincronizar);
    return () => removeEventListener("storage", sincronizar);
  }, []);

  const estadoDe = (f: string): EstadoFecha => datos.fechas[f] ?? "consultar";
  const con = (...estados: EstadoFecha[]) => Object.keys(datos.fechas).filter((f) => f >= HOY && estados.includes(datos.fechas[f])).sort();

  return {
    ...datos,
    estadoDe,
    con,
    pendientes: datos.solicitudes.filter((s) => !s.atendida),
    marcar: (f: string, estado: EstadoFecha) => setDatos((d) => ({ ...d, fechas: { ...d.fechas, [f]: estado } })),
    anotar: (f: string, nota: string) => setDatos((d) => ({ ...d, notas: { ...d.notas, [f]: nota } })),
    solicitar: (c: Cotizacion) =>
      setDatos((d) => (d.solicitudes.some((s) => !s.atendida && mismaCotizacion(s, c)) ? d : { ...d, solicitudes: [{ ...c, id: Date.now(), atendida: false }, ...d.solicitudes] })),
    atender: (id: number) => setDatos((d) => ({ ...d, solicitudes: d.solicitudes.map((s) => (s.id === id ? { ...s, atendida: true } : s)) })),
    apartar: (s: Solicitud) =>
      setDatos((d) => ({
        fechas: { ...d.fechas, [s.fecha]: "apartada" },
        notas: { ...d.notas, [s.fecha]: `${s.tipo} de ${s.nombre}` },
        solicitudes: d.solicitudes.map((x) => (x.id === s.id ? { ...x, atendida: true } : x)),
      })),
  };
}

export type Jardin = ReturnType<typeof useJardin>;

export function mesInicial(libres: string[]) {
  const indice = MESES.findIndex((_, i) => libres[0]?.startsWith(prefijoMes(i)));
  return Math.max(indice, 0);
}
