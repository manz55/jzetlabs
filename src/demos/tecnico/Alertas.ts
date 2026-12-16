import { COSTO_MATERIAL } from "./datos";
import { stockTotal } from "./modelos";
import type { Destino } from "./navegacion";
import { COSTO_TALLER, costoHora, encargoAtrasado, minutosAtraso, proximoAServicio, restantes, type Almacen } from "./store";

export type Prioridad = "Crítica" | "Operativa" | "Preventiva";

export interface AlertaOperativa {
  clave: string;
  prioridad: Prioridad;
  titulo: string;
  detalle: string;
  impacto: number;
  escalada: boolean;
  destino: Destino;
}

const peso: Record<Prioridad, number> = { Crítica: 0, Operativa: 1, Preventiva: 2 };

export function alertasActivas(a: Almacen): AlertaOperativa[] {
  const lista: Omit<AlertaOperativa, "escalada">[] = [];

  a.encargos.filter((x) => encargoAtrasado(x, a.ahora)).forEach((x) => {
    const responsable = a.empleados.find((e) => e.id === x.responsableId)!;
    const minutos = minutosAtraso(x, a.ahora);
    lista.push({
      clave: `enc-${x.id}`,
      prioridad: "Crítica",
      titulo: `Encargo atrasado: ${x.descripcion}`,
      detalle: `${responsable.nombre}, de ${x.origen} a ${x.destino}, ${minutos} min de atraso.`,
      impacto: Math.round(costoHora(responsable) * Math.max(1, Math.ceil(minutos / 60)) * 100) / 100,
      destino: { tab: "monitoreo", id: x.responsableId },
    });
  });

  a.activos.forEach((e) => {
    if (!e.gps) lista.push({ clave: `gps-${e.id}`, prioridad: "Crítica", titulo: `Ubicación desactivada: ${e.nombre}`, detalle: "El teléfono dejó de reportar posición, la jornada no se puede verificar.", impacto: Math.round(costoHora(e) * 2 * 100) / 100, destino: { tab: "monitoreo", id: e.id } });
    if (e.intentoBloqueado) lista.push({ clave: `fraude-${e.id}`, prioridad: "Crítica", titulo: `Intento de marcaje bloqueado: ${e.nombre}`, detalle: "Otro dispositivo intentó marcar entrada a su nombre.", impacto: Math.round(costoHora(e) * 8 * 100) / 100, destino: { tab: "monitoreo", id: e.id } });
    if (a.marcajeDe(e.id)?.tarde) lista.push({ clave: `tarde-${e.id}`, prioridad: "Operativa", titulo: `Llegada tardía: ${e.nombre}`, detalle: "Marcó entrada después de la hora pactada.", impacto: Math.round(costoHora(e) * 0.5 * 100) / 100, destino: { tab: "monitoreo", id: e.id } });
  });

  a.incidentes.filter((i) => i.estado !== "Resuelto" && i.tipo !== "Multa EMETRA").forEach((i) => {
    const v = a.vehiculos.find((x) => x.id === i.vehiculoId)!;
    lista.push({ clave: `inc-${i.id}`, prioridad: "Operativa", titulo: `${i.tipo} en ${v.nombre} ${v.placa}`, detalle: i.descripcion, impacto: COSTO_TALLER[i.tipo] ?? 0, destino: { tab: "flota", sub: "incidentes" } });
  });

  a.vehiculos.filter(proximoAServicio).forEach((v) => {
    lista.push({ clave: `srv-${v.id}`, prioridad: "Preventiva", titulo: `Servicio próximo: ${v.nombre} ${v.placa}`, detalle: restantes(v) < 0 ? `Pasado ${(-restantes(v)).toLocaleString("en-US")} km del servicio.` : `Faltan ${restantes(v).toLocaleString("en-US")} km para el servicio de ${v.proximo.toLocaleString("en-US")} km.`, impacto: COSTO_TALLER.Servicio, destino: { tab: "flota", sub: "vehiculos", id: v.id } });
  });

  a.inventario.filter((m) => stockTotal(m) <= m.minimo).forEach((m) => {
    lista.push({ clave: `mat-${m.id}`, prioridad: "Preventiva", titulo: `Stock bajo: ${m.nombre}`, detalle: `Quedan ${stockTotal(m)} ${m.unidad}, el mínimo es ${m.minimo}.`, impacto: Math.max(0, m.minimo * 2 - stockTotal(m)) * (COSTO_MATERIAL[m.id] ?? 0), destino: { tab: "flota", sub: "materiales", id: m.id } });
  });

  return lista
    .filter((x) => a.gestion[x.clave]?.estado !== "resuelta")
    .map((x) => ({ ...x, escalada: a.gestion[x.clave]?.estado === "escalada", prioridad: a.gestion[x.clave]?.estado === "escalada" ? ("Crítica" as Prioridad) : x.prioridad }))
    .sort((x, y) => peso[x.prioridad] - peso[y.prioridad] || Number(y.escalada) - Number(x.escalada) || y.impacto - x.impacto);
}
