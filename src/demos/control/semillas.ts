import { SITIOS, TECNICOS, sitioDe, usuarioDe } from "./catalogo";
import { DIA, HORA, MINUTO, alertasDe, diaISO, evaluarZona, programadaDeHoy } from "./reglas";
import type { ActividadId, Estado, Jornada, Marca, Posicion, Segmento, Vehiculo } from "./tipos";

const hash = (texto: string) => {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return h >>> 0;
};

const desplazar = (lat: number, lng: number, norte: number, este: number) => ({
  lat: lat + norte / 111_320,
  lng: lng + este / (111_320 * Math.cos((lat * Math.PI) / 180)),
});

const cercaDe = (sitioId: string, clave: string, maximo: number, en: number, precision = 12): Posicion => {
  const sitio = sitioDe(sitioId);
  const h = hash(clave);
  const norte = ((h % 200) / 100 - 1) * maximo;
  const este = (((h >>> 8) % 200) / 100 - 1) * maximo;
  return { ...desplazar(sitio.lat, sitio.lng, norte, este), precision, en };
};

const lejosDe = (sitioId: string, metros: number, en: number): Posicion => {
  const sitio = sitioDe(sitioId);
  return { ...desplazar(sitio.lat, sitio.lng, metros * 0.8, metros * 0.6), precision: 14, en };
};

const marca = (en: number, sitioId: string, posicion: Posicion | null, motivo: string | null = null): Marca => ({
  en,
  posicion,
  sinGps: posicion === null,
  motivo,
  ...evaluarZona(posicion, sitioId),
});

type Tramo = { actividad: ActividadId; sitioId: string; minutos: number };

const armarSegmentos = (jornadaId: string, desde: number, hasta: number | null, tramos: Tramo[]): Segmento[] => {
  let cursor = desde;
  return tramos.map((t, i) => {
    const ultimo = i === tramos.length - 1;
    const fin = ultimo ? hasta : cursor + t.minutos * MINUTO;
    const segmento: Segmento = { id: `${jornadaId}-${i + 1}`, actividad: t.actividad, sitioId: t.sitioId, desde: cursor, hasta: fin };
    cursor = fin ?? cursor;
    return segmento;
  });
};

const vehiculos = (ahora: number): Vehiculo[] => [
  { id: "v1", placa: "P-482KDF", modelo: "Toyota Hilux 2022", tipo: "pickup", odometro: 48230, servicio: "Cambio de aceite y filtros", servicioKm: 45100, intervaloKm: 5000, servicioFecha: ahora - 62 * DIA, intervaloDias: 180, tarjetaVence: ahora + 203 * DIA, enTaller: false },
  { id: "v2", placa: "P-315LMB", modelo: "Toyota Hilux 2021", tipo: "pickup", odometro: 86940, servicio: "Cambio de aceite y filtros", servicioKm: 82100, intervaloKm: 5000, servicioFecha: ahora - 141 * DIA, intervaloDias: 180, tarjetaVence: ahora + 88 * DIA, enTaller: false },
  { id: "v3", placa: "P-908NRC", modelo: "Toyota Hiace 2020", tipo: "panel", odometro: 121515, servicio: "Cambio de aceite y filtros", servicioKm: 116300, intervaloKm: 5000, servicioFecha: ahora - 171 * DIA, intervaloDias: 180, tarjetaVence: ahora + 45 * DIA, enTaller: false },
  { id: "v4", placa: "P-227QTS", modelo: "Nissan NP300 Frontier 2023", tipo: "pickup", odometro: 21880, servicio: "Primer servicio de garantía", servicioKm: 20000, intervaloKm: 5000, servicioFecha: ahora - 48 * DIA, intervaloDias: 180, tarjetaVence: ahora + 300 * DIA, enTaller: false },
  { id: "v5", placa: "P-641HZD", modelo: "Mitsubishi L200 2019", tipo: "pickup", odometro: 134060, servicio: "Revisión de frenos y suspensión", servicioKm: 129500, intervaloKm: 10000, servicioFecha: ahora - 190 * DIA, intervaloDias: 180, tarjetaVence: ahora + 120 * DIA, enTaller: true },
  { id: "v6", placa: "M-318GBX", modelo: "Honda XR150L", tipo: "moto", odometro: 15420, servicio: "Cambio de aceite y cadena", servicioKm: 13000, intervaloKm: 3000, servicioFecha: ahora - 60 * DIA, intervaloDias: 90, tarjetaVence: ahora + 170 * DIA, enTaller: false },
  { id: "v7", placa: "P-774VCM", modelo: "Isuzu D-Max 2022", tipo: "pickup", odometro: 39870, servicio: "Cambio de aceite y filtros", servicioKm: 36000, intervaloKm: 5000, servicioFecha: ahora - 90 * DIA, intervaloDias: 180, tarjetaVence: ahora + 12 * DIA, enTaller: false },
];

type JornadaDeHoy = {
  usuarioId: string;
  hace: number;
  tarde: number;
  sitioId: string;
  vehiculoId: string | null;
  tramos: Tramo[];
  fueraDeZona?: number;
  sinGps?: string;
  gpsPerdidoHace?: number;
};

const JORNADAS_DE_HOY: JornadaDeHoy[] = [
  { usuarioId: "carlos", hace: 372, tarde: -4, sitioId: "hospital", vehiculoId: "v1", tramos: [{ actividad: "traslado", sitioId: "hospital", minutos: 35 }, { actividad: "instalacion-camaras", sitioId: "hospital", minutos: 190 }, { actividad: "almuerzo", sitioId: "hospital", minutos: 45 }, { actividad: "instalacion-camaras", sitioId: "hospital", minutos: 0 }] },
  { usuarioId: "luis", hace: 345, tarde: 24, sitioId: "edificio", vehiculoId: "v2", tramos: [{ actividad: "traslado", sitioId: "edificio", minutos: 28 }, { actividad: "cableado", sitioId: "edificio", minutos: 175 }, { actividad: "almuerzo", sitioId: "edificio", minutos: 40 }, { actividad: "cableado", sitioId: "edificio", minutos: 0 }] },
  { usuarioId: "marvin", hace: 362, tarde: -6, sitioId: "datacenter", vehiculoId: "v4", tramos: [{ actividad: "servidores", sitioId: "datacenter", minutos: 205 }, { actividad: "almuerzo", sitioId: "datacenter", minutos: 40 }, { actividad: "servidores", sitioId: "datacenter", minutos: 0 }] },
  { usuarioId: "josue", hace: 350, tarde: 12, sitioId: "condominio", vehiculoId: "v3", tramos: [{ actividad: "traslado", sitioId: "planta", minutos: 40 }, { actividad: "diagnostico", sitioId: "planta", minutos: 120 }, { actividad: "almuerzo", sitioId: "planta", minutos: 35 }, { actividad: "traslado", sitioId: "condominio", minutos: 0 }] },
  { usuarioId: "kevin", hace: 300, tarde: 0, sitioId: "colegio", vehiculoId: "v7", fueraDeZona: 2400, tramos: [{ actividad: "traslado", sitioId: "colegio", minutos: 50 }, { actividad: "instalacion-camaras", sitioId: "colegio", minutos: 0 }] },
  { usuarioId: "wilmer", hace: 318, tarde: 3, sitioId: "bodega", vehiculoId: "v6", gpsPerdidoHace: 47, tramos: [{ actividad: "diagnostico", sitioId: "bodega", minutos: 140 }, { actividad: "almuerzo", sitioId: "bodega", minutos: 45 }, { actividad: "cableado", sitioId: "bodega", minutos: 0 }] },
  { usuarioId: "hugo", hace: 285, tarde: 15, sitioId: "planta", vehiculoId: null, sinGps: "Teléfono sin batería", tramos: [{ actividad: "cableado", sitioId: "planta", minutos: 150 }, { actividad: "almuerzo", sitioId: "planta", minutos: 40 }, { actividad: "cableado", sitioId: "planta", minutos: 0 }] },
];

const jornadasDeHoy = (ahora: number, vehiculosBase: Vehiculo[]) => {
  const posiciones: Record<string, Posicion> = {};
  const jornadas = JORNADAS_DE_HOY.map((s): Jornada => {
    const dia = diaISO(ahora);
    const id = `J-${dia}-${s.usuarioId}`;
    const entradaEn = ahora - s.hace * MINUTO;
    const posicionEntrada = s.sinGps ? null : s.fueraDeZona ? lejosDe(s.sitioId, s.fueraDeZona, entradaEn) : cercaDe(s.sitioId, `${id}-in`, 60, entradaEn);
    const vehiculo = vehiculosBase.find((v) => v.id === s.vehiculoId);
    if (!s.sinGps) {
      const hacePosicion = s.gpsPerdidoHace ? s.gpsPerdidoHace * MINUTO : (20 + (hash(id) % 70)) * 1000;
      const sitioActual = s.tramos[s.tramos.length - 1].sitioId;
      posiciones[s.usuarioId] = s.fueraDeZona ? lejosDe(s.sitioId, s.fueraDeZona, ahora - hacePosicion) : cercaDe(sitioActual, `${id}-ahora`, 70, ahora - hacePosicion, 9);
    } else {
      posiciones[s.usuarioId] = cercaDe(s.sitioId, `${id}-ahora`, 70, ahora - 6 * MINUTO, 25);
    }
    return {
      id,
      usuarioId: s.usuarioId,
      dia,
      programada: entradaEn - s.tarde * MINUTO,
      entrada: marca(entradaEn, s.sitioId, posicionEntrada, s.sinGps ?? null),
      salida: null,
      sitioId: s.sitioId,
      vehiculoId: s.vehiculoId,
      kmInicio: vehiculo ? vehiculo.odometro : null,
      kmFin: null,
      segmentos: armarSegmentos(id, entradaEn, null, s.tramos),
      gpsPerdidoDesde: s.gpsPerdidoHace ? ahora - s.gpsPerdidoHace * MINUTO : null,
    };
  });
  return { jornadas, posiciones };
};

const VEHICULO_HABITUAL: Record<string, string> = { carlos: "v1", luis: "v2", josue: "v3", marvin: "v4", kevin: "v7", wilmer: "v6" };

const ACTIVIDAD_HABITUAL: Record<string, ActividadId> = {
  carlos: "instalacion-camaras",
  luis: "cableado",
  marvin: "servidores",
  josue: "diagnostico",
  kevin: "instalacion-camaras",
  andrea: "soporte-remoto",
  wilmer: "diagnostico",
  debora: "cableado",
  hugo: "cableado",
};

const esDiaHabil = (ms: number) => ![0, 6].includes(new Date(ms).getDay());

const jornadasPasadas = (ahora: number, vehiculosBase: Vehiculo[]): Jornada[] => {
  const salida: Jornada[] = [];
  const dias: number[] = [];
  for (let atras = 1; dias.length < 10 && atras < 20; atras++) {
    const ms = ahora - atras * DIA;
    if (esDiaHabil(ms)) dias.push(ms);
  }
  dias.forEach((ms, indice) => {
    TECNICOS.forEach((u) => {
      const dia = diaISO(ms);
      const h = hash(`${dia}-${u.id}`);
      if (h % 23 === 0) return;
      const id = `J-${dia}-${u.id}`;
      const programada = programadaDeHoy(u.turnoInicio, ms);
      const entradaEn = programada + (-12 + (h % 38)) * MINUTO;
      const turnoFin = programadaDeHoy(u.turnoFin, ms);
      const abierta = indice === 0 && u.id === "josue";
      const salidaEn = turnoFin + ((h >>> 4) % 45) * MINUTO;
      const sitioId = SITIOS[(h >>> 6) % SITIOS.length].id;
      const sitioTarde = SITIOS[(h >>> 9) % SITIOS.length].id;
      const mediodia = programadaDeHoy("12:00", ms);
      const actividad = ACTIVIDAD_HABITUAL[u.id];
      const tramos: Tramo[] = [
        { actividad: "traslado", sitioId, minutos: 30 + (h % 15) },
        { actividad, sitioId, minutos: Math.round((mediodia - entradaEn) / MINUTO) - (30 + (h % 15)) },
        { actividad: "almuerzo", sitioId, minutos: 45 },
        { actividad: "traslado", sitioId: sitioTarde, minutos: 25 },
        { actividad: "diagnostico", sitioId: sitioTarde, minutos: 0 },
      ];
      const habitual = VEHICULO_HABITUAL[u.id];
      const vehiculo = vehiculosBase.find((v) => v.id === habitual);
      const recorrido = 28 + (h % 55);
      const kmFin = vehiculo ? vehiculo.odometro - (indice + 1) * 46 : null;
      const cierre = abierta ? Math.min(entradaEn + 8 * HORA + 40 * MINUTO, salidaEn) : salidaEn;
      salida.push({
        id,
        usuarioId: u.id,
        dia,
        programada,
        entrada: marca(entradaEn, sitioId, cercaDe(sitioId, `${id}-in`, 80, entradaEn)),
        salida: abierta ? null : marca(salidaEn, sitioTarde, cercaDe(sitioTarde, `${id}-out`, 80, salidaEn)),
        sitioId,
        vehiculoId: vehiculo ? vehiculo.id : null,
        kmInicio: kmFin === null ? null : kmFin - recorrido,
        kmFin: kmFin === null || abierta ? null : kmFin,
        segmentos: armarSegmentos(id, entradaEn, cierre, tramos),
        gpsPerdidoDesde: null,
      });
    });
  });
  return salida;
};

const NOTAS = ["Justificó tráfico en la Calzada Roosevelt", "Coordinación autorizó reponer las horas", "Falla de señal en el sitio, validado con el cliente", "Visto con gerencia, sin observación"];

export function sembrar(ahora: number): Estado {
  const base = vehiculos(ahora);
  const hoy = jornadasDeHoy(ahora, base);
  const pasadas = jornadasPasadas(ahora, base);
  const estado: Estado = {
    jornadas: [...hoy.jornadas, ...pasadas],
    vehiculos: base,
    posiciones: hoy.posiciones,
    atenciones: {},
  };
  const abiertaAyer = `sin-salida:${pasadas.find((j) => !j.salida)?.id ?? ""}`;
  const dia = diaISO(ahora);
  alertasDe(estado, ahora)
    .filter((a) => a.id !== abiertaAyer && a.usuarioId !== null && a.id.split(":")[1]?.includes("-") && !a.id.includes(dia))
    .forEach((a) => {
      const h = hash(a.id);
      estado.atenciones[a.id] = { en: a.en + (2 + (h % 4)) * HORA, por: usuarioDe(h % 2 ? "patricia" : "rodrigo").nombre, nota: NOTAS[h % NOTAS.length] };
    });
  return estado;
}
