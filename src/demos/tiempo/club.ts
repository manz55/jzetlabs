import {
  BENEFICIOS,
  HORA_ENTRADA,
  HORA_SALIDA,
  HOY,
  MEMBRESIAS,
  PUNTOS_BIENVENIDA,
  RESORTS,
  ULTIMA_FECHA_RESERVABLE,
  type Cobro,
  type Cupon,
  type DatosSolicitud,
  type Estadia,
  type EstadoEstadia,
  type Inscripcion,
  type Nivel,
  type Persona,
  type ResortId,
  type Socio,
  type Solicitud,
  type Villa,
} from "./datos";
import { COBROS_INICIALES, ESTADIAS_INICIALES, SOCIOS_INICIALES, SOLICITUDES_INICIALES, VILLAS_INICIALES } from "./semillas";

export type Club = {
  socios: Socio[];
  estadias: Estadia[];
  solicitudes: Solicitud[];
  villas: Villa[];
  cobros: Cobro[];
  cupones: Cupon[];
};

export type Contacto = Pick<Socio, "telefono" | "correo">;

export type Accion =
  | { tipo: "afiliar"; socio: Socio }
  | { tipo: "actualizarContacto"; socioId: string; contacto: Contacto }
  | { tipo: "agregarFamiliar"; socioId: string; persona: Omit<Persona, "id"> }
  | { tipo: "reservar"; estadia: Estadia }
  | { tipo: "canjear"; cupon: Cupon }
  | { tipo: "trasladarPuntos"; socioId: string }
  | { tipo: "solicitar"; socioId: string; datos: DatosSolicitud }
  | { tipo: "resolver"; solicitudId: string; aprobar: boolean }
  | { tipo: "cambiarEstado"; estadiaId: string; estado: EstadoEstadia }
  | { tipo: "confirmarRecepcion"; estadiaId: string }
  | { tipo: "bloquearVilla"; villa: string; bloqueada: boolean }
  | { tipo: "registrarCobro"; socioId: string; metodo: string; referencia: string }
  | { tipo: "restringir"; socioId: string; restringido: boolean };

export const CLUB_INICIAL: Club = {
  socios: SOCIOS_INICIALES,
  estadias: ESTADIAS_INICIALES,
  solicitudes: SOLICITUDES_INICIALES,
  villas: VILLAS_INICIALES,
  cobros: COBROS_INICIALES,
  cupones: [],
};

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DIA_EN_MS = 86_400_000;
const DIAS_MAXIMOS_DE_CONEXION = 3;
const PRIMER_CORRELATIVO_EN_LINEA = 990;
export const NOCHES_MAXIMAS = 14;

export const numero = (valor: number) => valor.toLocaleString("en-US");
export const quetzales = (valor: number) =>
  `Q${valor.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(valor) ? 0 : 2, maximumFractionDigits: 2 })}`;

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

export const resortDe = (id: ResortId) => RESORTS.find((r) => r.id === id)!;
export const planDeNivel = (nivel: Nivel) => MEMBRESIAS.find((m) => m.nombre === nivel)!;
export const planDe = (socio: Socio) => planDeNivel(socio.nivel);
export const socioDe = (club: Club, id: string) => club.socios.find((s) => s.id === id)!;
export const titularDe = (socio: Socio) => socio.grupo[0];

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

export function puntosDe(club: Club, socio: Socio) {
  const propias = club.estadias.filter((e) => e.socioId === socio.id);
  const sumar = (lista: { puntos: number }[]) => lista.reduce((total, item) => total + item.puntos, 0);
  return {
    asignados: sumar(socio.movimientos.filter((m) => m.puntos > 0)),
    disponibles: sumar(socio.movimientos),
    reservados: sumar(propias.filter((e) => e.estado !== "checkout")),
    utilizados: sumar(propias.filter((e) => e.estado === "checkout")),
    canjeados: club.cupones
      .filter((c) => c.socioId === socio.id)
      .reduce((total, c) => total + beneficioDe(c.beneficioId).puntos, 0),
    trasladados: -sumar(socio.movimientos.filter((m) => m.esTraslado)),
  };
}

export const beneficioDe = (id: string) => BENEFICIOS.find((b) => b.id === id)!;

export const venceCuota = (anio: number) => `${anio}-01-15`;
export const enMora = (socio: Socio) => socio.cuota.estado !== "pagada" && venceCuota(socio.cuota.anio) < HOY;

export const pasesSinCostoLibres = (club: Club, socio: Socio) =>
  Math.max(0, planDe(socio).pasesSinCosto - club.estadias.filter((e) => e.socioId === socio.id && e.esInvitado).length);

const estaVigente = (e: Estadia) => e.estado === "confirmada" || e.estado === "checkin";

const seCruzan = (a: { entrada: string; salida: string }, b: { entrada: string; salida: string }) =>
  a.entrada < b.salida && b.entrada < a.salida;

export function villaOcupadaEn(club: Club, villa: string, entrada: string, salida: string, ignorarId?: string) {
  return club.estadias.some((e) => e.id !== ignorarId && e.villa === villa && estaVigente(e) && seCruzan(e, { entrada, salida }));
}

export const estadiaQueOcupaA = (club: Club, personaId: string, entrada: string, salida: string) =>
  club.estadias.find(
    (e) => estaVigente(e) && seCruzan(e, { entrada, salida }) && e.huespedes.some((p) => p.id === personaId),
  );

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

export function errorDeFechas(entrada: string, salida: string) {
  if (!entrada || !salida) return "Elija la fecha de entrada y la de salida.";
  if (entrada < HOY) return `La entrada no puede ser antes del ${fechaCorta(HOY)}.`;
  if (salida <= entrada) return "La salida debe ser después de la entrada.";
  if (diasEntre(entrada, salida) > NOCHES_MAXIMAS) return `Puede reservar hasta ${NOCHES_MAXIMAS} noches seguidas.`;
  if (salida > ULTIMA_FECHA_RESERVABLE) return `Hay calendario abierto hasta el ${fechaCorta(ULTIMA_FECHA_RESERVABLE)}.`;
  return null;
}

export function cotizar(club: Club, resortId: ResortId, entrada: string, salida: string) {
  const fechas = Array.from({ length: diasEntre(entrada, salida) }, (_, i) => sumarDias(entrada, i));
  const villas = club.villas.filter((v) => v.resortId === resortId);
  return {
    noches: fechas.length,
    nochesAltas: fechas.filter(esTemporadaAlta).length,
    puntos: fechas.reduce((total, f) => total + puntosPorNoche(resortId, f), 0),
    totalVillas: villas.length,
    libres: villas
      .filter((v) => !v.bloqueada && !villaOcupadaEn(club, v.nombre, entrada, salida))
      .sort((a, b) => a.huespedes - b.huespedes),
  };
}

export function nuevaEstadia(
  club: Club,
  datos: Pick<Estadia, "socioId" | "resortId" | "villa" | "entrada" | "salida" | "puntos" | "huespedes">,
): Estadia {
  return { ...datos, id: `RES-2600-${String(club.estadias.length + 1).padStart(2, "0")}`, reservadaEl: HOY, estado: "confirmada" };
}

export type DatosAlta = {
  nivel: Nivel;
  inscripcion: Inscripcion;
  titular: Omit<Persona, "id" | "parentesco">;
  beneficiarios: Omit<Persona, "id">[];
  telefono: string;
  correo: string;
  ciudad: string;
  pais: string;
};

function apellidosDe(nombre: string) {
  const palabras = nombre.trim().split(/\s+/);
  return palabras.slice(palabras.length >= 3 ? -2 : -1).join(" ");
}

export function nuevoSocio(club: Club, { nivel, titular, beneficiarios, inscripcion, ...contacto }: DatosAlta): Socio {
  const correlativo = PRIMER_CORRELATIVO_EN_LINEA + club.socios.filter((s) => s.inscripcion).length;
  const id = `s${club.socios.length + 1}`;
  const anio = Number(HOY.slice(0, 4));
  return {
    ...contacto,
    id,
    contrato: `COR-${anio}-${correlativo}`,
    familia: `Fam. ${apellidosDe(titular.nombre)}`,
    nivel,
    desde: anio,
    cuota: { anio: anio + 1, estado: "pendiente" },
    restringido: false,
    inscripcion,
    puntosVencen: ULTIMA_FECHA_RESERVABLE,
    grupo: [{ ...titular, parentesco: "Titular" }, ...beneficiarios].map((p, i) => ({ ...p, id: `${id}-p${i + 1}` })),
    movimientos: [
      { id: `${id}-asignacion`, fecha: HOY, concepto: `Asignación anual ${nivel}`, puntos: planDeNivel(nivel).pts },
      { id: `${id}-bienvenida`, fecha: HOY, concepto: "Puntos de bienvenida", puntos: PUNTOS_BIENVENIDA },
    ],
  };
}

export const nuevoCupon = (club: Club, socioId: string, beneficioId: string): Cupon => ({
  id: `CUP-${String(club.cupones.length + 1).padStart(4, "0")}`,
  socioId,
  beneficioId,
  fecha: HOY,
});

export const llegaEstaSemana = (e: Estadia) => {
  const dias = diasEntre(HOY, e.entrada);
  return e.estado === "confirmada" && dias >= 0 && dias < 7;
};

const ocupaEstaSemana = (e: Estadia) => e.estado === "checkin" || llegaEstaSemana(e);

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

export function destinoConectado(club: Club, origen: Estadia) {
  if (origen.esInvitado) return undefined;
  return club.estadias.find((destino) => {
    const espera = diasEntre(origen.salida, destino.entrada);
    return (
      destino.socioId === origen.socioId &&
      destino.resortId !== origen.resortId &&
      destino.estado === "confirmada" &&
      !destino.esInvitado &&
      espera >= 0 &&
      espera <= DIAS_MAXIMOS_DE_CONEXION
    );
  });
}

export function conexionesInterSede(club: Club) {
  const urgencia: Record<EstadoEstadia, number> = { transito: 0, checkout: 1, checkin: 2, confirmada: 3 };
  return club.estadias
    .flatMap((origen) => {
      const destino = origen.estado === "confirmada" ? undefined : destinoConectado(club, origen);
      return destino ? [{ origen, destino }] : [];
    })
    .sort((a, b) => urgencia[a.origen.estado] - urgencia[b.origen.estado]);
}

export function estadosPermitidos(club: Club, estadia: Estadia): EstadoEstadia[] {
  switch (estadia.estado) {
    case "confirmada":
      return estadia.entrada <= HOY ? ["confirmada", "checkin"] : ["confirmada"];
    case "checkin":
      return destinoConectado(club, estadia)
        ? ["confirmada", "checkin", "transito", "checkout"]
        : ["confirmada", "checkin", "checkout"];
    case "transito":
      return ["checkin", "transito", "checkout"];
    case "checkout":
      return ["checkout"];
  }
}

export function ventanaDe(estadia: Estadia) {
  return {
    llegada: `${fechaCorta(estadia.entrada)} · ${HORA_ENTRADA}`,
    regreso: `${fechaCorta(estadia.salida)} · ${estadia.horaSalida ?? HORA_SALIDA}`,
  };
}

export function tiempoRestante(club: Club, estadia: Estadia) {
  if (estadia.estado === "checkout") return "Estadía cerrada";
  if (estadia.estado === "transito") {
    const destino = destinoConectado(club, estadia);
    return destino ? `En camino a ${resortDe(destino.resortId).nombreCorto}` : "En camino";
  }
  if (estadia.estado === "checkin") {
    const noches = diasEntre(HOY, estadia.salida);
    return noches <= 0 ? "Sale hoy" : `${noches === 1 ? "Queda 1 noche" : `Quedan ${noches} noches`} en villa`;
  }
  const dias = diasEntre(HOY, estadia.entrada);
  if (dias === 0) return "Llega hoy";
  if (dias < 0) return "Llegada pendiente de registrar";
  return `Llega en ${plural(dias, "día")}`;
}

export function impedimento(club: Club, solicitud: Solicitud): string | null {
  if (solicitud.tipo === "pago") return null;
  const estadia = club.estadias.find((e) => e.id === solicitud.estadiaId);
  const socio = club.socios.find((s) => s.id === solicitud.socioId);
  if (!estadia || !estaVigente(estadia)) return "La estadía ya cerró.";
  const mueveReserva = solicitud.tipo === "pase" || solicitud.cambio === "fecha";
  if (mueveReserva && socio?.restringido) return "El contrato tiene las reservas restringidas.";
  if (solicitud.tipo === "pase") return estadia.esInvitado ? "La estadía ya tiene un invitado autorizado." : null;
  if (solicitud.cambio !== "fecha") return null;
  if (estadia.estado === "checkin") return "El huésped ya hizo check-in.";
  const salida = sumarDias(solicitud.valor, diasEntre(estadia.entrada, estadia.salida));
  return villaOcupadaEn(club, estadia.villa, solicitud.valor, salida, estadia.id)
    ? "La villa ya está ocupada en esas fechas."
    : null;
}

const actualizar = <T extends { id: string }>(lista: T[], id: string, cambio: (item: T) => T) =>
  lista.map((item) => (item.id === id ? cambio(item) : item));

function cobrar(club: Club, socioId: string, metodo: string, referencia: string): Club {
  const socio = socioDe(club, socioId);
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
      if (solicitud.tipo === "pase") {
        const invitado: Persona = {
          id: `${solicitud.id}-invitado`,
          nombre: solicitud.invitado,
          parentesco: "Invitado frecuente",
          edad: solicitud.edad,
          documento: solicitud.documento,
        };
        return { ...e, esInvitado: true, huespedes: [invitado] };
      }
      if (solicitud.cambio === "late") return { ...e, horaSalida: solicitud.valor };
      if (solicitud.cambio === "traslado") return { ...e, traslado: solicitud.valor };
      return { ...e, entrada: solicitud.valor, salida: sumarDias(solicitud.valor, diasEntre(e.entrada, e.salida)) };
    }),
  };
}

function cambiarEstado(club: Club, estadiaId: string, estado: EstadoEstadia): Club {
  const estadia = club.estadias.find((e) => e.id === estadiaId)!;
  if (!estadosPermitidos(club, estadia).includes(estado)) return club;
  const origenesCompletados =
    estado === "checkin"
      ? conexionesInterSede(club)
          .filter((c) => c.destino.id === estadiaId && c.origen.estado === "transito")
          .map((c) => c.origen.id)
      : [];
  return {
    ...club,
    estadias: club.estadias.map((e) => {
      if (e.id === estadiaId) return { ...e, estado };
      return origenesCompletados.includes(e.id) ? { ...e, estado: "checkout" } : e;
    }),
  };
}

function descontar(club: Club, socioId: string, id: string, concepto: string, puntos: number, esTraslado?: boolean): Club {
  return {
    ...club,
    socios: actualizar(club.socios, socioId, (s) => ({
      ...s,
      movimientos: [...s.movimientos, { id, fecha: HOY, concepto, puntos: -puntos, esTraslado }],
    })),
  };
}

export function reducirClub(club: Club, accion: Accion): Club {
  switch (accion.tipo) {
    case "afiliar":
      return { ...club, socios: [...club.socios, accion.socio] };
    case "actualizarContacto":
      return { ...club, socios: actualizar(club.socios, accion.socioId, (s) => ({ ...s, ...accion.contacto })) };
    case "agregarFamiliar":
      return {
        ...club,
        socios: actualizar(club.socios, accion.socioId, (s) => ({
          ...s,
          grupo: [...s.grupo, { ...accion.persona, id: `${s.id}-p${s.grupo.length + 1}` }],
        })),
      };
    case "reservar": {
      const { estadia } = accion;
      return descontar(
        { ...club, estadias: [...club.estadias, estadia] },
        estadia.socioId,
        `${estadia.socioId}-${estadia.id}`,
        `Reserva ${estadia.villa}`,
        estadia.puntos,
      );
    }
    case "canjear": {
      const { cupon } = accion;
      const beneficio = beneficioDe(cupon.beneficioId);
      if (beneficio.puntos > puntosDe(club, socioDe(club, cupon.socioId)).disponibles) return club;
      const conCupon = { ...club, cupones: [...club.cupones, cupon] };
      return beneficio.puntos === 0
        ? conCupon
        : descontar(conCupon, cupon.socioId, `${cupon.socioId}-${cupon.id}`, `Canje: ${beneficio.titulo}`, beneficio.puntos);
    }
    case "trasladarPuntos": {
      const socio = socioDe(club, accion.socioId);
      const { disponibles } = puntosDe(club, socio);
      if (disponibles <= 0) return club;
      return descontar(club, socio.id, `${socio.id}-traslado-${socio.movimientos.length}`, "Traslado de puntos a 2027", disponibles, true);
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
      return cambiarEstado(club, accion.estadiaId, accion.estado);
    case "confirmarRecepcion":
      return { ...club, estadias: actualizar(club.estadias, accion.estadiaId, (e) => ({ ...e, recepcionConfirmada: true })) };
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
    return {
      titulo: `Pase de invitado para ${solicitud.invitado}`,
      detalle: `${referencia} · ${documentoCompleto(solicitud)} · ${solicitud.edad} años`,
    };
  }
  if (solicitud.cambio === "late") return { titulo: `Late check-out a las ${solicitud.valor}`, detalle: referencia };
  if (solicitud.cambio === "traslado") return { titulo: "Traslado solicitado", detalle: `${solicitud.valor} · ${referencia}` };
  return { titulo: `Cambio de fecha: entrada el ${fechaCorta(solicitud.valor)}`, detalle: referencia };
}

export function describirInscripcion(nivel: Nivel, inscripcion: Inscripcion) {
  const plan = planDeNivel(nivel);
  if (inscripcion.modalidad === "contado") {
    return {
      titulo: inscripcion.moneda === "USD" ? `$${numero(plan.usd)} USD` : quetzales(plan.q),
      detalle: "Pago de contado",
    };
  }
  return {
    titulo: `${inscripcion.meses} cuotas de ${quetzales(Math.ceil((plan.q / inscripcion.meses) * 100) / 100)}`,
    detalle: `${inscripcion.marca} sin intereses · ${inscripcion.banco} · total ${quetzales(plan.q)}`,
  };
}
