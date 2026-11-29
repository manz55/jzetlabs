import {
  HOY,
  PUNTOS_POR_DOLAR,
  QUETZALES_POR_DOLAR,
  ULTIMA_FECHA_RESERVABLE,
  USD_POR_PUNTO,
  type Estadia,
  type ModoPago,
  type Moneda,
  type Pago,
  type ResortId,
} from "./datos";
import { resortDe, villaOcupadaEn, type Club } from "./base";
import { diasEntre, fechaCorta, sumarDias } from "./formato";

export const NOCHES_MAXIMAS = 14;

const SEMANA_SANTA = { desde: "2027-03-21", hasta: "2027-03-28" };

function esTemporadaAlta(fecha: string) {
  const mesDia = fecha.slice(5);
  return mesDia >= "12-15" || mesDia <= "01-05" || (fecha >= SEMANA_SANTA.desde && fecha <= SEMANA_SANTA.hasta);
}

function puntosPorNoche(resortId: ResortId, fecha: string) {
  const { puntosMin, puntosMax } = resortDe(resortId);
  const dia = new Date(`${fecha}T00:00:00Z`).getUTCDay();
  const finDeSemana = dia === 5 || dia === 6;
  const semanal = esTemporadaAlta(fecha) ? puntosMax : finDeSemana ? (puntosMin + puntosMax) / 2 : puntosMin;
  return Math.round(semanal / 70) * 10;
}

export function tarifaDe(resortId: ResortId, entrada: string, salida: string) {
  const fechas = Array.from({ length: Math.max(0, diasEntre(entrada, salida)) }, (_, i) => sumarDias(entrada, i));
  return {
    noches: fechas.length,
    nochesAltas: fechas.filter(esTemporadaAlta).length,
    puntos: fechas.reduce((total, f) => total + puntosPorNoche(resortId, f), 0),
  };
}

export const semanaDesde = (resortId: ResortId) => tarifaDe(resortId, "2027-02-01", "2027-02-08").puntos;

export function errorDeFechas(entrada: string, salida: string) {
  if (!entrada || !salida) return "Elija la fecha de entrada y la de salida.";
  if (entrada < HOY) return `La entrada no puede ser antes del ${fechaCorta(HOY)}.`;
  if (salida <= entrada) return "La salida debe ser después de la entrada.";
  if (diasEntre(entrada, salida) > NOCHES_MAXIMAS) return `Puede reservar hasta ${NOCHES_MAXIMAS} noches seguidas.`;
  if (salida > ULTIMA_FECHA_RESERVABLE) return `Hay calendario abierto hasta el ${fechaCorta(ULTIMA_FECHA_RESERVABLE)}.`;
  return null;
}

export function cotizar(club: Club, resortId: ResortId, entrada: string, salida: string) {
  const villas = club.villas.filter((v) => v.resortId === resortId);
  return {
    ...tarifaDe(resortId, entrada, salida),
    totalVillas: villas.length,
    libres: villas
      .filter((v) => !v.bloqueada && !villaOcupadaEn(club, v.nombre, entrada, salida))
      .sort((a, b) => Number(a.premium) - Number(b.premium) || a.huespedes - b.huespedes),
  };
}

export function dineroDe(puntos: number) {
  const usd = Math.round(puntos * USD_POR_PUNTO);
  return { usd, q: Math.round(usd * QUETZALES_POR_DOLAR) };
}

export const montosDe = (usd: number) => ({ usd, q: Math.round(usd * QUETZALES_POR_DOLAR) });

export const puntosGanadosPor = (usd: number) => Math.round((usd * PUNTOS_POR_DOLAR) / 10) * 10;

export function liquidar(total: number, modo: ModoPago, puntosElegidos: number) {
  const puntos = modo === "puntos" ? total : modo === "dinero" ? 0 : Math.min(Math.max(puntosElegidos, 0), total);
  const dinero = dineroDe(total - puntos);
  return { puntos, ...dinero, ganados: puntosGanadosPor(dinero.usd) };
}

export type Liquidacion = ReturnType<typeof liquidar>;

export type CobroDeReserva = { moneda: Moneda; metodo: string; enEfectivo: boolean };

export function nuevaReserva(
  club: Club,
  datos: Pick<Estadia, "socioId" | "resortId" | "villa" | "entrada" | "salida" | "huespedes">,
  liquidacion: Liquidacion,
  cobro: CobroDeReserva,
) {
  const usados = [...club.estadias.map((e) => e.id), ...club.pagos.flatMap((p) => p.estadiaId ?? [])];
  const correlativo = Math.max(0, ...usados.map((id) => Number(id.split("-").at(-1)))) + 1;
  const estadia: Estadia = {
    ...datos,
    id: `RES-2600-${String(correlativo).padStart(2, "0")}`,
    puntos: liquidacion.puntos,
    reservadaEl: HOY,
    estado: "confirmada",
  };
  if (liquidacion.usd === 0) return { estadia };
  const pago: Pago = {
    id: `PAG-${String(club.pagos.length + 1).padStart(4, "0")}`,
    socioId: estadia.socioId,
    estadiaId: estadia.id,
    concepto: `Reserva ${estadia.id} · ${estadia.villa}`,
    moneda: cobro.moneda,
    usd: liquidacion.usd,
    q: liquidacion.q,
    metodo: cobro.metodo,
    estado: cobro.enEfectivo ? "pendiente" : "pagado",
    puntosGanados: liquidacion.ganados,
    fecha: HOY,
  };
  return { estadia, pago };
}
