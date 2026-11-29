import {
  COBROS_INICIALES,
  ESTADIAS_INICIALES,
  HOY,
  MEMBRESIAS,
  RESORTS,
  SOCIOS_INICIALES,
  SOLICITUDES_INICIALES,
  VILLAS_INICIALES,
  type Cobro,
  type DatosSolicitud,
  type Estadia,
  type EstadoEstadia,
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
};

export type Accion =
  | { tipo: "reservar"; estadia: Estadia }
  | { tipo: "trasladarPuntos"; socioId: string }
  | { tipo: "solicitar"; socioId: string; datos: DatosSolicitud }
  | { tipo: "resolver"; solicitudId: string; aprobar: boolean }
  | { tipo: "cambiarEstado"; estadiaId: string; estado: EstadoEstadia }
  | { tipo: "bloquearVilla"; villa: string; bloqueada: boolean }
  | { tipo: "registrarCobro"; socioId: string; metodo: string; referencia: string }
  | { tipo: "restringir"; socioId: string; restringido: boolean };

export const CLUB_INICIAL: Club = {
  socios: SOCIOS_INICIALES,
  estadias: ESTADIAS_INICIALES,
  solicitudes: SOLICITUDES_INICIALES,
  villas: VILLAS_INICIALES,
  cobros: COBROS_INICIALES,
};

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIA_EN_MS = 86_400_000;

export const numero = (valor: number) => valor.toLocaleString("en-US");

export function fechaCorta(iso: string) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return `${dia} ${MESES[mes - 1]} ${anio}`;
}

export function rangoFechas(entrada: string, salida: string) {
  const [anioEntrada, mesEntrada, diaEntrada] = entrada.split("-").map(Number);
  const [anioSalida, mesSalida] = salida.split("-").map(Number);
  const mismoMes = anioEntrada === anioSalida && mesEntrada === mesSalida;
  return `${mismoMes ? diaEntrada : fechaCorta(entrada).replace(` ${anioSalida}`, "")} – ${fechaCorta(salida)}`;
}

export const diasEntre = (desde: string, hasta: string) => Math.round((Date.parse(hasta) - Date.parse(desde)) / DIA_EN_MS);

export const sumarDias = (iso: string, dias: number) => new Date(Date.parse(iso) + dias * DIA_EN_MS).toISOString().slice(0, 10);

export const resortDe = (id: ResortId) => RESORTS.find((r) => r.id === id)!;
export const planDe = (socio: Socio) => MEMBRESIAS.find((m) => m.nombre === socio.nivel)!;
export const contratoCorto = (socio: Socio) => `#COR-${socio.contrato.split("-")[2]}`;

export function capacidadDe(club: Club, estadia: Estadia) {
  const villa = club.villas.find((v) => v.nombre === estadia.villa);
  return villa ? `Hasta ${villa.huespedes} huéspedes` : resortDe(estadia.resortId).capacidad;
}

export function puntosDe(club: Club, socio: Socio) {
  const propias = club.estadias.filter((e) => e.socioId === socio.id);
  const sumar = (lista: { puntos: number }[]) => lista.reduce((total, item) => total + item.puntos, 0);
  return {
    anuales: planDe(socio).pts,
    disponibles: sumar(socio.movimientos),
    reservados: sumar(propias.filter((e) => e.estado !== "checkout")),
    utilizados: sumar(propias.filter((e) => e.estado === "checkout")),
    trasladados: -sumar(socio.movimientos.filter((m) => m.esTraslado)),
  };
}

export const venceCuota = (anio: number) => `${anio}-01-15`;
export const enMora = (socio: Socio) => socio.cuota.estado !== "pagada" && venceCuota(socio.cuota.anio) < HOY;

export const pasesSinCostoLibres = (club: Club, socio: Socio) =>
  Math.max(0, planDe(socio).pasesSinCosto - club.estadias.filter((e) => e.socioId === socio.id && e.invitado).length);

const seCruzan = (a: { entrada: string; salida: string }, b: { entrada: string; salida: string }) =>
  a.entrada < b.salida && b.entrada < a.salida;

export function villaOcupadaEn(club: Club, villa: string, entrada: string, salida: string, ignorarId?: string) {
  return club.estadias.some(
    (e) => e.id !== ignorarId && e.villa === villa && e.estado !== "checkout" && seCruzan(e, { entrada, salida }),
  );
}

export const llegaEstaSemana = (e: Estadia) => {
  const dias = diasEntre(HOY, e.entrada);
  return e.estado === "confirmada" && dias >= 0 && dias < 7;
};

const ocupaEstaSemana = (e: Estadia) => e.estado === "checkin" || (e.estado === "confirmada" && diasEntre(HOY, e.entrada) < 7);

export type EstadoVilla = "ocupada" | "libre" | "bloqueada";

export function estadoVilla(club: Club, villa: Villa): EstadoVilla {
  if (club.estadias.some((e) => e.villa === villa.nombre && ocupaEstaSemana(e))) return "ocupada";
  return villa.bloqueada ? "bloqueada" : "libre";
}

export function ocupacion(club: Club, resortId?: ResortId) {
  const villas = club.villas.filter((v) => !resortId || v.resortId === resortId);
  const contar = (estado: EstadoVilla) => villas.filter((v) => estadoVilla(club, v) === estado).length;
  const ocupadas = contar("ocupada");
  return {
    total: villas.length,
    ocupadas,
    libres: contar("libre"),
    bloqueadas: contar("bloqueada"),
    porcentaje: villas.length ? Math.round((ocupadas / villas.length) * 100) : 0,
  };
}

export function impedimento(club: Club, solicitud: Solicitud): string | null {
  if (solicitud.tipo === "pago") return null;
  const estadia = club.estadias.find((e) => e.id === solicitud.estadiaId);
  const socio = club.socios.find((s) => s.id === solicitud.socioId);
  if (!estadia || estadia.estado === "checkout") return "La estadía ya cerró.";
  const mueveReserva = solicitud.tipo === "pase" || solicitud.cambio === "fecha";
  if (mueveReserva && socio?.restringido) return "El contrato tiene las reservas restringidas.";
  if (solicitud.tipo === "pase") return estadia.invitado ? "La estadía ya tiene un invitado autorizado." : null;
  if (solicitud.cambio !== "fecha") return null;
  if (estadia.estado === "checkin") return "El huésped ya hizo check-in.";
  const salida = sumarDias(solicitud.valor, diasEntre(estadia.entrada, estadia.salida));
  return villaOcupadaEn(club, estadia.villa, solicitud.valor, salida, estadia.id)
    ? "La villa ya está ocupada en esas fechas."
    : null;
}

export function prepararReserva(club: Club, socioId: string, resortId: ResortId, temporada: string): { error: string } | { estadia: Estadia } {
  const socio = club.socios.find((s) => s.id === socioId)!;
  const resort = resortDe(resortId);
  if (socio.restringido) return { error: "Las reservas de este contrato están restringidas por cuota pendiente." };
  if (puntosDe(club, socio).disponibles < resort.puntosMin) {
    return { error: `No alcanzan los puntos: ${resort.nombre} requiere ${numero(resort.puntosMin)} pts.` };
  }
  const entrada = temporada === "Temporada Alta" ? "2026-12-19" : "2026-12-05";
  const salida = sumarDias(entrada, 7);
  const villa =
    resortId === "cancun"
      ? "Suite Ocean View 9"
      : club.villas.find((v) => v.resortId === resortId && !v.bloqueada && !villaOcupadaEn(club, v.nombre, entrada, salida))?.nombre;
  if (!villa) return { error: `No hay villas libres en ${resort.nombre} para esa semana.` };
  return {
    estadia: {
      id: `RES-2600-${String(club.estadias.length + 1).padStart(2, "0")}`,
      socioId,
      resortId,
      villa,
      entrada,
      salida,
      reservadaEl: HOY,
      puntos: resort.puntosMin,
      estado: "confirmada",
    },
  };
}

const actualizar = <T extends { id: string }>(lista: T[], id: string, cambio: (item: T) => T) =>
  lista.map((item) => (item.id === id ? cambio(item) : item));

function cobrar(club: Club, socioId: string, metodo: string, referencia: string): Club {
  const socio = club.socios.find((s) => s.id === socioId)!;
  if (socio.cuota.estado === "pagada") return club;
  const plan = planDe(socio);
  return {
    ...club,
    socios: actualizar(club.socios, socioId, (s) => ({ ...s, restringido: false, cuota: { ...s.cuota, estado: "pagada" } })),
    solicitudes: club.solicitudes.map((s) =>
      s.tipo === "pago" && s.socioId === socioId && s.estado === "pendiente" ? { ...s, estado: "aprobada" } : s,
    ),
    cobros: [
      ...club.cobros,
      {
        id: `REC-${String(club.cobros.length + 1).padStart(2, "0")}`,
        socioId,
        anio: socio.cuota.anio,
        usd: plan.mantenimientoUSD,
        q: plan.mantenimientoQ,
        metodo,
        referencia,
        fecha: HOY,
      },
    ],
  };
}

function resolver(club: Club, solicitudId: string, aprobar: boolean): Club {
  const solicitud = club.solicitudes.find((s) => s.id === solicitudId);
  if (!solicitud || solicitud.estado !== "pendiente" || (aprobar && impedimento(club, solicitud))) return club;
  const resuelto: Club = {
    ...club,
    solicitudes: actualizar(club.solicitudes, solicitudId, (s) => ({ ...s, estado: aprobar ? "aprobada" : "rechazada" })),
  };
  if (solicitud.tipo === "pago") {
    if (aprobar) return cobrar(resuelto, solicitud.socioId, solicitud.banco, solicitud.boleta);
    return {
      ...resuelto,
      socios: actualizar(resuelto.socios, solicitud.socioId, (s) => ({ ...s, cuota: { ...s.cuota, estado: "pendiente" } })),
    };
  }
  if (!aprobar) return resuelto;
  return {
    ...resuelto,
    estadias: actualizar(resuelto.estadias, solicitud.estadiaId, (e) => {
      if (solicitud.tipo === "pase") return { ...e, invitado: { nombre: solicitud.invitado, documento: solicitud.documento } };
      if (solicitud.cambio === "late") return { ...e, horaSalida: solicitud.valor };
      if (solicitud.cambio === "traslado") return { ...e, traslado: solicitud.valor };
      return { ...e, entrada: solicitud.valor, salida: sumarDias(solicitud.valor, diasEntre(e.entrada, e.salida)) };
    }),
  };
}

export function reducirClub(club: Club, accion: Accion): Club {
  switch (accion.tipo) {
    case "reservar":
      return {
        ...club,
        estadias: [...club.estadias, accion.estadia],
        socios: actualizar(club.socios, accion.estadia.socioId, (s) => ({
          ...s,
          movimientos: [
            ...s.movimientos,
            { id: `${s.id}-${accion.estadia.id}`, fecha: HOY, concepto: `Reserva ${accion.estadia.villa}`, puntos: -accion.estadia.puntos },
          ],
        })),
      };
    case "trasladarPuntos": {
      const socio = club.socios.find((s) => s.id === accion.socioId)!;
      const { disponibles } = puntosDe(club, socio);
      if (disponibles <= 0) return club;
      return {
        ...club,
        socios: actualizar(club.socios, socio.id, (s) => ({
          ...s,
          movimientos: [
            ...s.movimientos,
            { id: `${s.id}-traslado-${s.movimientos.length}`, fecha: HOY, concepto: "Traslado de puntos a 2027", puntos: -disponibles, esTraslado: true },
          ],
        })),
      };
    }
    case "solicitar": {
      const nueva: Solicitud = {
        ...accion.datos,
        id: `SOL-${101 + club.solicitudes.length}`,
        socioId: accion.socioId,
        creada: HOY,
        estado: "pendiente",
      };
      return {
        ...club,
        solicitudes: [...club.solicitudes, nueva],
        socios:
          accion.datos.tipo === "pago"
            ? actualizar(club.socios, accion.socioId, (s) => ({ ...s, cuota: { ...s.cuota, estado: "verificacion" } }))
            : club.socios,
      };
    }
    case "resolver":
      return resolver(club, accion.solicitudId, accion.aprobar);
    case "cambiarEstado":
      return { ...club, estadias: actualizar(club.estadias, accion.estadiaId, (e) => ({ ...e, estado: accion.estado })) };
    case "bloquearVilla":
      return {
        ...club,
        villas: club.villas.map((v) => (v.nombre === accion.villa ? { ...v, bloqueada: accion.bloqueada } : v)),
      };
    case "registrarCobro":
      return cobrar(club, accion.socioId, accion.metodo, accion.referencia);
    case "restringir":
      return { ...club, socios: actualizar(club.socios, accion.socioId, (s) => ({ ...s, restringido: accion.restringido })) };
  }
}

export function describirSolicitud(club: Club, solicitud: Solicitud) {
  if (solicitud.tipo === "pago") {
    return {
      titulo: `Comprobante de mantenimiento ${solicitud.anio}`,
      detalle: `${solicitud.banco} · boleta ${solicitud.boleta}`,
    };
  }
  const estadia = club.estadias.find((e) => e.id === solicitud.estadiaId);
  const referencia = estadia ? `${estadia.villa} · ${estadia.id}` : solicitud.estadiaId;
  if (solicitud.tipo === "pase") {
    return { titulo: `Pase de invitado para ${solicitud.invitado}`, detalle: `${referencia} · Documento ${solicitud.documento}` };
  }
  if (solicitud.cambio === "late") return { titulo: `Late check-out a las ${solicitud.valor}`, detalle: referencia };
  if (solicitud.cambio === "traslado") return { titulo: "Traslado solicitado", detalle: `${solicitud.valor} · ${referencia}` };
  return { titulo: `Cambio de fecha: entrada el ${fechaCorta(solicitud.valor)}`, detalle: referencia };
}
