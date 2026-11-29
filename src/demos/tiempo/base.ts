import {
  BENEFICIOS,
  HOY,
  MEMBRESIAS,
  RESORTS,
  type Cobro,
  type Cupon,
  type Estadia,
  type Nivel,
  type Pago,
  type ResortId,
  type Socio,
  type Solicitud,
  type Villa,
} from "./datos";

export type Club = {
  socios: Socio[];
  estadias: Estadia[];
  solicitudes: Solicitud[];
  villas: Villa[];
  cobros: Cobro[];
  cupones: Cupon[];
  pagos: Pago[];
};

export const resortDe = (id: ResortId) => RESORTS.find((r) => r.id === id)!;
export const planDeNivel = (nivel: Nivel) => MEMBRESIAS.find((m) => m.nombre === nivel)!;
export const planDe = (socio: Socio) => planDeNivel(socio.nivel);
export const socioDe = (club: Club, id: string) => club.socios.find((s) => s.id === id)!;
export const titularDe = (socio: Socio) => socio.grupo[0];
export const beneficioDe = (id: string) => BENEFICIOS.find((b) => b.id === id)!;

export const venceCuota = (anio: number) => `${anio}-01-15`;
export const enMora = (socio: Socio) => socio.cuota.estado !== "pagada" && venceCuota(socio.cuota.anio) < HOY;

export function puntosDe(club: Club, socio: Socio) {
  const propias = club.estadias.filter((e) => e.socioId === socio.id);
  const sumar = (lista: { puntos: number }[]) => lista.reduce((total, item) => total + item.puntos, 0);
  const usos = {
    disponibles: sumar(socio.movimientos),
    reservados: sumar(propias.filter((e) => e.estado !== "checkout")),
    utilizados: sumar(propias.filter((e) => e.estado === "checkout")),
    canjeados: club.cupones
      .filter((c) => c.socioId === socio.id)
      .reduce((total, c) => total + beneficioDe(c.beneficioId).puntos, 0),
    trasladados: -sumar(socio.movimientos.filter((m) => m.esTraslado)),
  };
  return { ...usos, asignados: Object.values(usos).reduce((total, valor) => total + valor, 0) };
}

export const actualizar = <T extends { id: string }>(lista: T[], id: string, cambio: (item: T) => T) =>
  lista.map((item) => (item.id === id ? cambio(item) : item));

export function mover(club: Club, socioId: string, concepto: string, puntos: number, esTraslado?: boolean): Club {
  if (puntos === 0) return club;
  return {
    ...club,
    socios: actualizar(club.socios, socioId, (s) => ({
      ...s,
      movimientos: [...s.movimientos, { id: `${s.id}-mov-${s.movimientos.length}`, fecha: HOY, concepto, puntos, esTraslado }],
    })),
  };
}

export const estaVigente = (e: Estadia) => e.estado === "confirmada" || e.estado === "checkin";

const seCruzan = (a: { entrada: string; salida: string }, b: { entrada: string; salida: string }) =>
  a.entrada < b.salida && b.entrada < a.salida;

export function villaOcupadaEn(club: Club, villa: string, entrada: string, salida: string, ignorarId?: string) {
  return club.estadias.some((e) => e.id !== ignorarId && e.villa === villa && estaVigente(e) && seCruzan(e, { entrada, salida }));
}

export const estadiaQueOcupaA = (club: Club, personaId: string, entrada: string, salida: string, ignorarId?: string) =>
  club.estadias.find(
    (e) => e.id !== ignorarId && estaVigente(e) && seCruzan(e, { entrada, salida }) && e.huespedes.some((p) => p.id === personaId),
  );

export const pagoPendienteDe = (club: Club, estadiaId: string) =>
  club.pagos.find((p) => p.estadiaId === estadiaId && p.estado === "pendiente");

export const pasesSinCostoLibres = (club: Club, socio: Socio) =>
  Math.max(0, planDe(socio).pasesSinCosto - club.estadias.filter((e) => e.socioId === socio.id && e.esInvitado).length);
