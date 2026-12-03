import { EXTRAS, HORA_ENTRADA, HORA_SALIDA, QUETZALES_POR_DOLAR, tipoDeCuarto, type ExtraId, type Reserva, type TipoHabitacion } from "./datos";

const DIA = 86_400_000;
const aTiempo = (iso: string) => {
  const [a, m, d] = iso.split("-").map(Number);
  return Date.UTC(a, m - 1, d);
};

export const sumarDias = (iso: string, n: number) => new Date(aTiempo(iso) + n * DIA).toISOString().slice(0, 10);
export const noches = (entrada: string, salida: string) => Math.round((aTiempo(salida) - aTiempo(entrada)) / DIA);

const dos = (n: number) => String(n).padStart(2, "0");

export function hoyIso() {
  const d = new Date();
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

export function ahora() {
  const d = new Date();
  return `${hoyIso()}T${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

export const fecha = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");
export const horaFecha = (hora: string, dia: string) => `${hora}, ${fecha(dia)}`;
export const momento = (isoConHora: string) => horaFecha(isoConHora.slice(11, 16), isoConHora);
export const entradaTexto = (dia: string) => horaFecha(HORA_ENTRADA, dia);
export const salidaTexto = (dia: string) => horaFecha(HORA_SALIDA, dia);

const DIA_LARGO = new Intl.DateTimeFormat("es-GT", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
export const diaLargo = (iso: string) => DIA_LARGO.format(aTiempo(iso));

export const textoNoches = (n: number) => `${n} ${n === 1 ? "noche" : "noches"}`;
export const textoHuespedes = (n: number) => `${n} ${n === 1 ? "huésped" : "huéspedes"}`;

const NUMERO = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const CENTAVOS = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const quetzales = (n: number) => `Q${NUMERO.format(n)}`;
export const quetzalesExactos = (n: number) => `Q${CENTAVOS.format(n)}`;
export const dolares = (enQuetzales: number) => `US$${NUMERO.format(Math.round(enQuetzales / QUETZALES_POR_DOLAR))}`;

const redondear = (n: number) => Math.round(n * 100) / 100;

export function cuenta(tipo: TipoHabitacion, entrada: string, salida: string, huespedes: number, elegidos: ExtraId[]) {
  const n = noches(entrada, salida);
  const hospedaje = tipo.tarifa * n;
  const extras = EXTRAS.filter((x) => elegidos.includes(x.id)).map((x) => ({ ...x, importe: x.cobro === "persona-noche" ? x.precio * huespedes * n : x.precio }));
  const subtotal = hospedaje + extras.reduce((s, x) => s + x.importe, 0);
  const inguat = redondear(hospedaje * 0.1);
  const iva = redondear(subtotal * 0.12);
  return { noches: n, hospedaje, extras, subtotal, inguat, iva, total: redondear(subtotal + inguat + iva) };
}

export const cuentaDe = (r: Reserva) => cuenta(tipoDeCuarto(r.cuarto), r.entrada, r.salida, r.huespedes, r.extras);
