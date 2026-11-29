import { quetzales } from "@/components/inicio/formato";
import { EXTRAS, MODALIDADES, PLANES, type ExtraId, type Modalidad, type PlanId } from "./catalogo";

export type Eleccion = { plan: PlanId; modalidad: Modalidad; extras: ExtraId[] };

export function calcular({ plan, modalidad, extras }: Eleccion) {
  const base = PLANES.find(({ id }) => id === plan) ?? PLANES[0];
  const agregados = EXTRAS.filter(({ id, incluidoEn }) => extras.includes(id) && !incluidoEn?.includes(base.id));
  const total = agregados.reduce((suma, extra) => suma + extra[modalidad], base[modalidad]);
  return { base, agregados, total };
}

export const precioConUnidad = (monto: number, modalidad: Modalidad) => `${quetzales(monto)} ${MODALIDADES[modalidad].unidad}`;

export function detalleDeCotizacion(eleccion: Eleccion) {
  const { base, agregados, total } = calcular(eleccion);
  const { modalidad } = eleccion;
  return [
    `Proyecto: ${base.nombre}`,
    `Modalidad: ${MODALIDADES[modalidad].nombre}`,
    `Base: desde ${precioConUnidad(base[modalidad], modalidad)}`,
    agregados.length ? "Funciones adicionales:" : "Funciones adicionales: ninguna",
    ...agregados.map((extra) => `- ${extra.nombre}: +${precioConUnidad(extra[modalidad], modalidad)}`),
    `Total calculado: desde ${precioConUnidad(total, modalidad)}, más 5% de factura`,
    `Entrega del proyecto base: ${base.plazo}`,
  ].join("\n");
}

export const mensajeDeCotizacion = (eleccion: Eleccion) => `Hola, Joshua. Quiero cotizar este proyecto:\n${detalleDeCotizacion(eleccion)}`;

export function eleccionInicial(consulta: string): Eleccion {
  const parametros = new URLSearchParams(consulta);
  const plan = PLANES.find(({ id }) => id === parametros.get("proyecto"));
  const extra = EXTRAS.find(({ id }) => id === parametros.get("extra"));
  return { plan: plan?.id ?? "web", modalidad: "unico", extras: extra ? [extra.id] : [] };
}
