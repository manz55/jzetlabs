import {
  HORA_ENTRADA,
  HORA_SALIDA,
  HOY,
  PUNTOS_BIENVENIDA,
  ULTIMA_FECHA_RESERVABLE,
  type Cupon,
  type DatosSolicitud,
  type Estadia,
  type EstadoEstadia,
  type Inscripcion,
  type Nivel,
  type Pago,
  type Persona,
  type ResortId,
  type Socio,
  type Solicitud,
  type Villa,
} from "./datos";
import { COBROS_INICIALES, ESTADIAS_INICIALES, SOCIOS_INICIALES, SOLICITUDES_INICIALES, VILLAS_INICIALES } from "./semillas";
import { actualizar, beneficioDe, mover, planDeNivel, puntosDe, resortDe, socioDe, type Club } from "./base";
import { diasEntre, fechaCorta, numero, plural, quetzales } from "./formato";
import { cobrar, resolver } from "./solicitudes";

export * from "./base";
export * from "./formato";
export * from "./solicitudes";
export * from "./tarifas";

export type DatosEditables = Pick<Socio, "telefono" | "correo" | "direccion" | "ciudad" | "facturacion" | "emergencia">;

export type Accion =
  | { tipo: "afiliar"; socio: Socio }
  | { tipo: "actualizarDatos"; socioId: string; cambios: Partial<DatosEditables> }
  | { tipo: "agregarFamiliar"; socioId: string; persona: Omit<Persona, "id"> }
  | { tipo: "reservar"; estadia: Estadia; pago?: Pago }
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
  pagos: [],
};

const DIAS_MAXIMOS_DE_CONEXION = 3;
const PRIMER_CORRELATIVO_EN_LINEA = 990;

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
    direccion: "",
    facturacion: { nit: "CF", razonSocial: titular.nombre, direccion: contacto.ciudad },
    emergencia: { nombre: "", parentesco: "", telefono: "" },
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

function reservar(club: Club, estadia: Estadia, pago?: Pago): Club {
  const reservado = mover(
    { ...club, estadias: [...club.estadias, estadia] },
    estadia.socioId,
    `Reserva ${estadia.villa}`,
    -estadia.puntos,
  );
  if (!pago) return reservado;
  const conPago = { ...reservado, pagos: [...reservado.pagos, pago] };
  if (pago.estado === "pagado") {
    return mover(conPago, estadia.socioId, `Puntos ganados · reserva ${estadia.id}`, pago.puntosGanados);
  }
  return solicitar(conPago, estadia.socioId, { tipo: "efectivo", estadiaId: estadia.id, pagoId: pago.id });
}

function solicitar(club: Club, socioId: string, datos: DatosSolicitud): Club {
  const nueva: Solicitud = { ...datos, id: `SOL-${101 + club.solicitudes.length}`, socioId, creada: HOY, estado: "pendiente" };
  return {
    ...club,
    solicitudes: [...club.solicitudes, nueva],
    socios:
      datos.tipo === "pago"
        ? actualizar(club.socios, socioId, (s) => ({ ...s, cuota: { ...s.cuota, estado: "verificacion" } }))
        : club.socios,
  };
}

export function reducirClub(club: Club, accion: Accion): Club {
  switch (accion.tipo) {
    case "afiliar":
      return { ...club, socios: [...club.socios, accion.socio] };
    case "actualizarDatos":
      return { ...club, socios: actualizar(club.socios, accion.socioId, (s) => ({ ...s, ...accion.cambios })) };
    case "agregarFamiliar":
      return {
        ...club,
        socios: actualizar(club.socios, accion.socioId, (s) => ({
          ...s,
          grupo: [...s.grupo, { ...accion.persona, id: `${s.id}-p${s.grupo.length + 1}` }],
        })),
      };
    case "reservar":
      return reservar(club, accion.estadia, accion.pago);
    case "canjear": {
      const { cupon } = accion;
      const beneficio = beneficioDe(cupon.beneficioId);
      if (beneficio.puntos > puntosDe(club, socioDe(club, cupon.socioId)).disponibles) return club;
      return mover({ ...club, cupones: [...club.cupones, cupon] }, cupon.socioId, `Canje: ${beneficio.titulo}`, -beneficio.puntos);
    }
    case "trasladarPuntos": {
      const { disponibles } = puntosDe(club, socioDe(club, accion.socioId));
      if (disponibles <= 0) return club;
      return mover(club, accion.socioId, "Traslado de puntos a 2027", -disponibles, true);
    }
    case "solicitar":
      return solicitar(club, accion.socioId, accion.datos);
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
