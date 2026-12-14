import {
  AVISO_DIAS,
  AVISO_DOCUMENTOS_DIAS,
  AVISO_KM,
  JORNADA_MAXIMA_HORAS,
  TOLERANCIA_MINUTOS,
  USUARIOS,
  actividadDe,
  sitioDe,
  usuarioDe,
} from "./catalogo";
import type { Alerta, Estado, EstadoServicio, Jornada, Posicion, Segmento, Vehiculo } from "./tipos";

export const MINUTO = 60_000;
export const HORA = 60 * MINUTO;
export const DIA = 24 * HORA;

const dos = (n: number) => String(n).padStart(2, "0");

export const diaISO = (ms: number) => {
  const f = new Date(ms);
  return `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
};

export const horaCorta = (ms: number) => {
  const f = new Date(ms);
  return `${dos(f.getHours())}:${dos(f.getMinutes())}`;
};

export const fechaCorta = (ms: number) => {
  const f = new Date(ms);
  return `${dos(f.getDate())}/${dos(f.getMonth() + 1)}/${f.getFullYear()}`;
};

export const fechaHora = (ms: number) => `${horaCorta(ms)}, ${fechaCorta(ms)}`;

export const diaSemana = (ms: number) => new Date(ms).toLocaleDateString("es-GT", { weekday: "short" }).replace(".", "");

export const reloj = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${dos(Math.floor(total / 3600))}:${dos(Math.floor((total % 3600) / 60))}:${dos(total % 60)}`;
};

export const duracion = (ms: number) => {
  const minutos = Math.max(0, Math.round(ms / MINUTO));
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  if (h === 0) return `${m} min`;
  return `${h} h ${dos(m)} min`;
};

export const haceCuanto = (ms: number, ahora: number) => {
  const minutos = Math.max(0, Math.round((ahora - ms) / MINUTO));
  if (minutos < 1) return "ahora";
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h ${dos(minutos % 60)} min`;
  return `hace ${Math.floor(horas / 24)} d`;
};

export const kilometros = (n: number) => `${n.toLocaleString("en-US")} km`;

export const distanciaLegible = (metros: number) => (metros < 1000 ? `${Math.round(metros)} m` : `${(metros / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })} km`);

export const distanciaMetros = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const radio = 6_371_000;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * radio * Math.asin(Math.sqrt(h));
};

export const evaluarZona = (posicion: Posicion | null, sitioId: string) => {
  if (!posicion) return { distancia: null, enZona: null };
  const sitio = sitioDe(sitioId);
  const distancia = distanciaMetros(posicion, sitio);
  return { distancia, enZona: distancia <= sitio.radio + posicion.precision };
};

export const programadaDeHoy = (turnoInicio: string, ahora: number) => {
  const [h, m] = turnoInicio.split(":").map(Number);
  const f = new Date(ahora);
  f.setHours(h, m, 0, 0);
  return f.getTime();
};

export const minutosTarde = (j: Jornada) => Math.max(0, Math.round((j.entrada.en - j.programada) / MINUTO));

export const llegoTarde = (j: Jornada) => minutosTarde(j) > TOLERANCIA_MINUTOS;

export const segmentoActual = (j: Jornada): Segmento | null => j.segmentos.find((s) => s.hasta === null) ?? null;

export const duracionSegmento = (s: Segmento, ahora: number) => Math.max(0, (s.hasta ?? ahora) - s.desde);

export const tiempoTotal = (j: Jornada, ahora: number) => Math.max(0, (j.salida?.en ?? ahora) - j.entrada.en);

export const tiempoTrabajado = (j: Jornada, ahora: number) =>
  j.segmentos.filter((s) => !actividadDe(s.actividad).pausa).reduce((suma, s) => suma + duracionSegmento(s, ahora), 0);

export const tiempoFacturable = (j: Jornada, ahora: number) =>
  j.segmentos.filter((s) => actividadDe(s.actividad).facturable).reduce((suma, s) => suma + duracionSegmento(s, ahora), 0);

export const tiempoPorActividad = (j: Jornada, ahora: number) => {
  const mapa = new Map<string, number>();
  j.segmentos.forEach((s) => mapa.set(s.actividad, (mapa.get(s.actividad) ?? 0) + duracionSegmento(s, ahora)));
  return [...mapa.entries()].map(([id, ms]) => ({ actividad: actividadDe(id as Segmento["actividad"]), ms })).sort((a, b) => b.ms - a.ms);
};

export const enTurno = (j: Jornada) => j.salida === null;

export const jornadaDeHoy = (estado: Estado, usuarioId: string, ahora: number) =>
  estado.jornadas.find((j) => j.usuarioId === usuarioId && j.dia === diaISO(ahora)) ?? null;

export const jornadasDeHoy = (estado: Estado, ahora: number) => estado.jornadas.filter((j) => j.dia === diaISO(ahora));

export const vehiculoEnUso = (estado: Estado, vehiculoId: string, ahora: number) =>
  jornadasDeHoy(estado, ahora).find((j) => j.vehiculoId === vehiculoId && enTurno(j)) ?? null;

export const estadoServicio = (v: Vehiculo, ahora: number): EstadoServicio => {
  const kmRestantes = v.servicioKm + v.intervaloKm - v.odometro;
  const diasRestantes = Math.ceil((v.servicioFecha + v.intervaloDias * DIA - ahora) / DIA);
  const nivel = kmRestantes <= 0 || diasRestantes <= 0 ? "vencido" : kmRestantes <= AVISO_KM || diasRestantes <= AVISO_DIAS ? "proximo" : "aldia";
  const limite = (n: number) => Math.min(100, Math.max(0, n));
  return {
    kmRestantes,
    diasRestantes,
    nivel,
    avanceKm: limite(((v.intervaloKm - kmRestantes) / v.intervaloKm) * 100),
    avanceDias: limite(((v.intervaloDias - diasRestantes) / v.intervaloDias) * 100),
  };
};

export const diasHasta = (ms: number, ahora: number) => Math.ceil((ms - ahora) / DIA);

const numero = (n: number) => n.toLocaleString("en-US");

export function alertasDe(estado: Estado, ahora: number): Alerta[] {
  const alertas: Alerta[] = [];
  const hoy = diaISO(ahora);

  estado.jornadas.forEach((j) => {
    const usuario = usuarioDe(j.usuarioId);
    const sitio = sitioDe(j.sitioId);
    if (llegoTarde(j)) {
      alertas.push({
        id: `tardanza:${j.id}`,
        tipo: "tardanza",
        critica: false,
        titulo: `${usuario.nombre} llegó ${minutosTarde(j)} min tarde`,
        detalle: `Entrada ${horaCorta(j.entrada.en)} con turno programado a las ${horaCorta(j.programada)}.`,
        usuarioId: j.usuarioId,
        vehiculoId: null,
        en: j.entrada.en,
      });
    }
    if (j.entrada.enZona === false && j.entrada.distancia !== null) {
      alertas.push({
        id: `fuera-zona:${j.id}`,
        tipo: "fuera-zona",
        critica: true,
        titulo: `${usuario.nombre} marcó entrada fuera de zona`,
        detalle: `A ${distanciaLegible(j.entrada.distancia)} de ${sitio.nombre}, ${sitio.zona}.`,
        usuarioId: j.usuarioId,
        vehiculoId: null,
        en: j.entrada.en,
      });
    }
    if (j.salida?.enZona === false && j.salida.distancia !== null) {
      alertas.push({
        id: `fuera-zona-salida:${j.id}`,
        tipo: "fuera-zona",
        critica: false,
        titulo: `${usuario.nombre} marcó salida fuera de zona`,
        detalle: `A ${distanciaLegible(j.salida.distancia)} de ${sitio.nombre}, ${sitio.zona}.`,
        usuarioId: j.usuarioId,
        vehiculoId: null,
        en: j.salida.en,
      });
    }
    if (j.entrada.sinGps) {
      alertas.push({
        id: `sin-gps:${j.id}`,
        tipo: "sin-gps",
        critica: false,
        titulo: `${usuario.nombre} marcó entrada sin ubicación`,
        detalle: `Motivo: ${j.entrada.motivo ?? "sin motivo"}. Queda en revisión.`,
        usuarioId: j.usuarioId,
        vehiculoId: null,
        en: j.entrada.en,
      });
    }
    if (j.gpsPerdidoDesde !== null && !j.salida) {
      alertas.push({
        id: `gps-perdido:${j.id}:${j.gpsPerdidoDesde}`,
        tipo: "gps-perdido",
        critica: true,
        titulo: `${usuario.nombre} apagó la ubicación en jornada`,
        detalle: `Sin señal desde las ${horaCorta(j.gpsPerdidoDesde)}. El tiempo sigue corriendo.`,
        usuarioId: j.usuarioId,
        vehiculoId: null,
        en: j.gpsPerdidoDesde,
      });
    }
    if (!j.salida && j.dia === hoy && ahora - j.entrada.en > JORNADA_MAXIMA_HORAS * HORA) {
      alertas.push({
        id: `jornada-larga:${j.id}`,
        tipo: "jornada-larga",
        critica: false,
        titulo: `${usuario.nombre} supera ${JORNADA_MAXIMA_HORAS} horas de jornada`,
        detalle: `Lleva ${duracion(ahora - j.entrada.en)} desde la entrada de las ${horaCorta(j.entrada.en)}.`,
        usuarioId: j.usuarioId,
        vehiculoId: null,
        en: j.entrada.en + JORNADA_MAXIMA_HORAS * HORA,
      });
    }
    if (!j.salida && j.dia !== hoy) {
      alertas.push({
        id: `sin-salida:${j.id}`,
        tipo: "sin-salida",
        critica: true,
        titulo: `${usuario.nombre} no marcó salida el ${fechaCorta(j.entrada.en)}`,
        detalle: `La jornada del ${fechaCorta(j.entrada.en)} sigue abierta desde las ${horaCorta(j.entrada.en)}.`,
        usuarioId: j.usuarioId,
        vehiculoId: null,
        en: j.entrada.en,
      });
    }
  });

  estado.vehiculos.forEach((v) => {
    const s = estadoServicio(v, ahora);
    if (s.nivel !== "aldia" && !v.enTaller) {
      const vencido = s.nivel === "vencido";
      alertas.push({
        id: `mantenimiento:${v.id}:${v.servicioKm}`,
        tipo: "mantenimiento",
        critica: vencido,
        titulo: `${v.placa}, ${v.servicio.toLowerCase()} ${vencido ? "vencido" : "próximo"}`,
        detalle: vencido
          ? `${v.modelo} pasó ${numero(Math.max(0, -s.kmRestantes))} km o ${Math.max(0, -s.diasRestantes)} días del plan de servicio.`
          : `${v.modelo}: faltan ${numero(Math.max(0, s.kmRestantes))} km o ${Math.max(0, s.diasRestantes)} días.`,
        usuarioId: null,
        vehiculoId: v.id,
        en: ahora - 2 * HORA,
      });
    }
    const dias = diasHasta(v.tarjetaVence, ahora);
    if (dias <= AVISO_DOCUMENTOS_DIAS) {
      alertas.push({
        id: `tarjeta:${v.id}:${v.tarjetaVence}`,
        tipo: "tarjeta",
        critica: dias <= 0,
        titulo: `${v.placa}, tarjeta de circulación ${dias <= 0 ? "vencida" : `vence en ${dias} días`}`,
        detalle: `${v.modelo}. Vencimiento el ${fechaCorta(v.tarjetaVence)}.`,
        usuarioId: null,
        vehiculoId: v.id,
        en: ahora - 3 * HORA,
      });
    }
  });

  USUARIOS.forEach((u) => {
    if (u.licenciaVenceEnDias !== null && u.licenciaVenceEnDias <= AVISO_DOCUMENTOS_DIAS) {
      alertas.push({
        id: `licencia:${u.id}`,
        tipo: "licencia",
        critica: false,
        titulo: `Licencia de ${u.nombre} vence en ${u.licenciaVenceEnDias} días`,
        detalle: "Renovarla antes de asignarle vehículo.",
        usuarioId: u.id,
        vehiculoId: null,
        en: ahora - 5 * HORA,
      });
    }
  });

  return alertas.sort((a, b) => Number(b.critica) - Number(a.critica) || b.en - a.en);
}

export const alertasAbiertas = (estado: Estado, ahora: number) => alertasDe(estado, ahora).filter((a) => !estado.atenciones[a.id]);

export const alertasDelTecnico = (estado: Estado, usuarioId: string, ahora: number) => {
  const vehiculoHoy = jornadaDeHoy(estado, usuarioId, ahora)?.vehiculoId ?? null;
  return alertasAbiertas(estado, ahora).filter((a) => a.usuarioId === usuarioId || (vehiculoHoy !== null && a.vehiculoId === vehiculoHoy));
};
