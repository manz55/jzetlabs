import { type Moneda, type Persona } from "./datos";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIA_EN_MS = 86_400_000;

export const numero = (valor: number) => valor.toLocaleString("en-US");
const importe = (valor: number) =>
  valor.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(valor) ? 0 : 2, maximumFractionDigits: 2 });
export const quetzales = (valor: number) => `Q${importe(valor)}`;
export const dolares = (valor: number) => `$${importe(valor)}`;
export const enMoneda = (montos: { usd: number; q: number }, moneda: Moneda) =>
  moneda === "USD" ? `${dolares(montos.usd)} USD` : quetzales(montos.q);

export function fechaCorta(iso: string) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return `${dia} ${MESES[mes - 1]} ${anio}`;
}

export function rangoFechas(entrada: string, salida: string) {
  const [anioEntrada, mesEntrada, diaEntrada] = entrada.split("-").map(Number);
  const [anioSalida, mesSalida] = salida.split("-").map(Number);
  const mismoMes = anioEntrada === anioSalida && mesEntrada === mesSalida;
  const inicio = anioEntrada === anioSalida ? fechaCorta(entrada).replace(` ${anioSalida}`, "") : fechaCorta(entrada);
  return `${mismoMes ? diaEntrada : inicio} – ${fechaCorta(salida)}`;
}

export const diasEntre = (desde: string, hasta: string) => Math.round((Date.parse(hasta) - Date.parse(desde)) / DIA_EN_MS);

export const sumarDias = (iso: string, dias: number) => new Date(Date.parse(iso) + dias * DIA_EN_MS).toISOString().slice(0, 10);

export const plural = (cantidad: number, singular: string, enPlural = `${singular}s`) =>
  `${cantidad} ${cantidad === 1 ? singular : enPlural}`;

export const enumerar = (partes: (string | number)[]) =>
  partes.length < 2 ? partes.join("") : `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}`;

export function tipoDocumento(persona: Pick<Persona, "documento" | "edad">) {
  const esCodigoRenap = /^\d{4}[- ]?\d{5}[- ]?\d{4}$/.test(persona.documento);
  if (!esCodigoRenap) return "Pasaporte";
  return persona.edad >= 18 ? "DPI" : "CUI";
}

export const documentoCompleto = (persona: Pick<Persona, "documento" | "edad">) =>
  `${tipoDocumento(persona)} ${persona.documento}`;

export function composicion(huespedes: Persona[]) {
  const adultos = huespedes.filter((p) => p.edad >= 18).length;
  const menores = huespedes.length - adultos;
  const partes = [adultos && plural(adultos, "adulto"), menores && plural(menores, "menor", "menores")].filter(Boolean);
  return `${plural(huespedes.length, "huésped", "huéspedes")}: ${partes.join(", ")}`;
}

export const edadesDe = (huespedes: Persona[]) => `${enumerar(huespedes.map((p) => p.edad))} años`;
