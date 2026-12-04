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
export type Solicitud = Cotizacion & { id: number; monto: number; atendida: boolean };
export type Abono = { id: number; monto: number; metodo: string };
export type Evento = { id: number; cliente: string; tipo: string; invitados: string; horario: string; fecha: string; total: number; abonos: Abono[] };
export type EstadoZona = "Libre" | "En montaje" | "En evento" | "En limpieza";
export type Zona = { nombre: string; estado: EstadoZona; personal: number };

export const ESTADOS_ZONA: EstadoZona[] = ["Libre", "En montaje", "En evento", "En limpieza"];
export const PLANTILLA = 14;
export const METODOS = ["Transferencia BI", "Transferencia BAC", "Visanet", "NeoNet", "Efectivo"];
const PRECIO_ESTIMADO: Record<string, number> = { "50": 9500, "100": 14500, "150": 19500, "200+": 26000 };
export const estimar = (c: Cotizacion) => (PRECIO_ESTIMADO[c.invitados] ?? 14500) + (c.horario === "Noche" ? 1500 : 0);
export const quetzales = (n: number) => `Q${n.toLocaleString("es-GT")}`;
export const pagado = (e: Evento) => e.abonos.reduce((suma, a) => suma + a.monto, 0);
export const saldo = (e: Evento) => e.total - pagado(e);
export const anticipo = (e: Evento) => Math.ceil(e.total / 2);
export const falta = (e: Evento) => Math.max(anticipo(e) - pagado(e), 0);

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

type Datos = { sembrado: string; fechas: Record<string, EstadoFecha>; notas: Record<string, string>; eventos: Evento[]; solicitudes: Solicitud[]; zonas: Zona[] };
const CLAVE = "muestra-tierralinda-v3";
const VIGENCIA_DIAS = 14;
const PUBLICADAS = ["2027-01-23", "2027-01-30", "2027-02-06", "2027-03-06", "2027-04-03", "2027-04-10"];
const RITMO: EstadoFecha[] = ["reservada", "libre", "apartada", "consultar", "reservada", "libre", "reservada", "apartada", "libre", "consultar", "reservada", "libre", "apartada", "consultar", "reservada", "libre"];

const CONTRATOS = [
  { cliente: "Andrea Morales y Luis Pérez", tipo: "Boda", invitados: "150", horario: "Noche", total: 24500, abonado: 18000 },
  { cliente: "Familia Xicará", tipo: "XV años", invitados: "100", horario: "Noche", total: 16000, abonado: 3000 },
  { cliente: "Distribuidora Kaminal", tipo: "Convivio", invitados: "100", horario: "Día / Tarde", total: 13800, abonado: 13800 },
  { cliente: "Promoción Colegio San Lucas", tipo: "Graduación", invitados: "200+", horario: "Noche", total: 27500, abonado: 13750 },
  { cliente: "Gabriela Chacón", tipo: "Cumpleaños", invitados: "50", horario: "Día / Tarde", total: 8500, abonado: 1500 },
  { cliente: "Karla Estrada y José Ajú", tipo: "Boda", invitados: "100", horario: "Día / Tarde", total: 18200, abonado: 9100 },
  { cliente: "Cooperativa Sacatepéquez", tipo: "Evento corporativo", invitados: "150", horario: "Día / Tarde", total: 19500, abonado: 5000 },
  { cliente: "Familia Barrios Lemus", tipo: "XV años", invitados: "150", horario: "Noche", total: 21000, abonado: 12000 },
];

const PEDIDOS = [
  { nombre: "María Fernanda Solís", tipo: "Boda", invitados: "150", horario: "Noche", hace: 3 },
  { nombre: "Rodrigo Cuxil", tipo: "Evento corporativo", invitados: "100", horario: "Día / Tarde", hace: 9 },
  { nombre: "Lucía Marroquín", tipo: "XV años", invitados: "100", horario: "Noche", hace: 22 },
  { nombre: "Edgar Tzunún", tipo: "Cumpleaños", invitados: "50", horario: "Día / Tarde", hace: 30 },
  { nombre: "Paola de León", tipo: "Graduación", invitados: "200+", horario: "Noche", hace: 47 },
];

function proximosFines(cuantos: number) {
  const dias: string[] = [];
  const d = new Date(AHORA.getFullYear(), AHORA.getMonth(), AHORA.getDate(), 12);
  while (dias.length < cuantos) {
    d.setDate(d.getDate() + 1);
    const f = iso(d.getFullYear(), d.getMonth(), d.getDate());
    if ((d.getDay() === 6 || d.getDay() === 0) && !PUBLICADAS.includes(f)) dias.push(f);
  }
  return dias;
}

function sembrar(): Datos {
  const ahora = Date.now();
  const fines = proximosFines(30);
  const estadoSembrado = (i: number): EstadoFecha => RITMO[i] ?? (i % 2 ? "consultar" : "libre");
  const ocupadas = fines.filter((_, i) => OCUPADAS.includes(estadoSembrado(i)));
  const abiertas = fines.filter((_, i) => !OCUPADAS.includes(estadoSembrado(i)));
  const porEstado = (estado: EstadoFecha) => ocupadas.filter((f) => estadoSembrado(fines.indexOf(f)) === estado);
  const reservadas = porEstado("reservada");
  const apartadas = porEstado("apartada");
  const eventos = CONTRATOS.flatMap(({ abonado, ...c }, i): Evento[] => {
    const fecha = abonado * 2 >= c.total ? reservadas.shift() : apartadas.shift();
    return fecha ? [{ ...c, id: i + 1, fecha, abonos: [{ id: ahora - (i + 2) * 86400000, monto: abonado, metodo: METODOS[i % METODOS.length] }] }] : [];
  });
  return {
    sembrado: HOY,
    fechas: Object.fromEntries([
      ...fines.map((f, i) => [f, estadoSembrado(i)] as const).filter(([, e]) => !OCUPADAS.includes(e)),
      ...PUBLICADAS.map((f) => [f, "libre"] as const),
    ]),
    notas: {},
    eventos,
    solicitudes: PEDIDOS.map(({ hace, ...p }, i) => {
      const c = { ...p, fecha: abiertas[i * 2 + 1] };
      return { ...c, id: ahora - hace * 3600000, monto: estimar(c), atendida: false };
    }),
    zonas: [
      { nombre: "Jardín principal", estado: "En montaje", personal: 5 },
      { nombre: "Área techada", estado: "Libre", personal: 2 },
      { nombre: "Cocina y servicio", estado: "En evento", personal: 3 },
      { nombre: "Parqueo privado", estado: "En limpieza", personal: 2 },
    ],
  };
}

function leer(): Datos {
  try {
    const guardado: Datos | null = JSON.parse(localStorage.getItem(CLAVE) ?? "null");
    const vigente = guardado && Date.parse(HOY) - Date.parse(guardado.sembrado) < VIGENCIA_DIAS * 86400000;
    return vigente ? guardado : sembrar();
  } catch {
    return sembrar();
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

  const eventos = datos.eventos.filter((e) => e.fecha >= HOY).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const eventoDe = (f: string) => eventos.find((e) => e.fecha === f);
  const estadoDe = (f: string): EstadoFecha => {
    const evento = eventoDe(f);
    if (evento) return falta(evento) > 0 ? "apartada" : "reservada";
    return datos.fechas[f] ?? "consultar";
  };
  const con = (...estados: EstadoFecha[]) =>
    [...new Set([...Object.keys(datos.fechas), ...eventos.map((e) => e.fecha)])].filter((f) => f >= HOY && estados.includes(estadoDe(f))).sort();

  return {
    ...datos,
    eventos,
    eventoDe,
    estadoDe,
    con,
    pendientes: datos.solicitudes.filter((s) => !s.atendida),
    marcar: (f: string, estado: EstadoFecha) => setDatos((d) => ({ ...d, fechas: { ...d.fechas, [f]: estado } })),
    anotar: (f: string, nota: string) => setDatos((d) => ({ ...d, notas: { ...d.notas, [f]: nota } })),
    solicitar: (c: Cotizacion) =>
      setDatos((d) =>
        d.solicitudes.some((s) => !s.atendida && mismaCotizacion(s, c)) ? d : { ...d, solicitudes: [{ ...c, id: Date.now(), monto: estimar(c), atendida: false }, ...d.solicitudes] },
      ),
    atender: (id: number) => setDatos((d) => ({ ...d, solicitudes: d.solicitudes.map((s) => (s.id === id ? { ...s, atendida: true } : s)) })),
    apartar: (s: Solicitud, total: number) =>
      setDatos((d) =>
        d.eventos.some((e) => e.fecha === s.fecha)
          ? d
          : {
              ...d,
              eventos: [...d.eventos, { id: s.id, cliente: s.nombre, tipo: s.tipo, invitados: s.invitados, horario: s.horario, fecha: s.fecha, total, abonos: [] }],
              solicitudes: d.solicitudes.map((x) => (x.id === s.id ? { ...x, atendida: true } : x)),
            },
      ),
    abonar: (idEvento: number, monto: number, metodo: string) =>
      setDatos((d) => ({
        ...d,
        eventos: d.eventos.map((e) => (e.id === idEvento && monto > 0 && monto <= saldo(e) ? { ...e, abonos: [...e.abonos, { id: Date.now(), monto, metodo }] } : e)),
      })),
    cambiarZona: (nombre: string, cambio: Partial<Zona>) => setDatos((d) => ({ ...d, zonas: d.zonas.map((z) => (z.nombre === nombre ? { ...z, ...cambio } : z)) })),
    moverPersonal: (nombre: string, paso: 1 | -1) =>
      setDatos((d) => {
        const asignados = d.zonas.reduce((suma, z) => suma + z.personal, 0);
        if (paso > 0 && asignados >= PLANTILLA) return d;
        return { ...d, zonas: d.zonas.map((z) => (z.nombre === nombre ? { ...z, personal: Math.max(z.personal + paso, 0) } : z)) };
      }),
  };
}

export type Jardin = ReturnType<typeof useJardin>;

export function mesInicial(libres: string[]) {
  const indice = MESES.findIndex((_, i) => libres[0]?.startsWith(prefijoMes(i)));
  return Math.max(indice, 0);
}
