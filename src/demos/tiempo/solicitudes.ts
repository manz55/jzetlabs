import {
  COSTO_UPGRADE_POR_NOCHE,
  HOY,
  PAQUETES_PUNTOS,
  type DatosSolicitud,
  type Estadia,
  type Persona,
  type Solicitud,
} from "./datos";
import {
  actualizar,
  estadiaQueOcupaA,
  estaVigente,
  mover,
  planDe,
  puntosDe,
  resortDe,
  socioDe,
  villaOcupadaEn,
  type Club,
} from "./base";
import { diasEntre, documentoCompleto, enMoneda, enumerar, numero, plural, quetzales, rangoFechas } from "./formato";
import { errorDeFechas, montosDe, tarifaDe } from "./tarifas";

export function diferenciaDeFechas(estadia: Estadia, entrada: string, salida: string) {
  const diferencia =
    tarifaDe(estadia.resortId, entrada, salida).puntos - tarifaDe(estadia.resortId, estadia.entrada, estadia.salida).puntos;
  return Math.max(diferencia, -estadia.puntos);
}

export function villasParaUpgrade(club: Club, estadia: Estadia) {
  const actual = club.villas.find((v) => v.nombre === estadia.villa)!;
  const noches = diasEntre(estadia.entrada, estadia.salida);
  return club.villas
    .filter(
      (v) =>
        v.resortId === estadia.resortId &&
        v.nombre !== actual.nombre &&
        !v.bloqueada &&
        v.huespedes >= estadia.huespedes.length &&
        ((v.premium && !actual.premium) || (v.huespedes > actual.huespedes && v.premium >= actual.premium)) &&
        !villaOcupadaEn(club, v.nombre, estadia.entrada, estadia.salida, estadia.id),
    )
    .map((villa) => ({
      villa,
      costo: noches * COSTO_UPGRADE_POR_NOCHE[villa.premium && !actual.premium ? "premium" : "amplia"],
    }));
}

const faltanPuntos = (club: Club, socioId: string, costo: number) => {
  const falta = costo - puntosDe(club, socioDe(club, socioId)).disponibles;
  return falta > 0 ? `Faltan ${numero(falta)} pts en la billetera. Puede recargar puntos.` : null;
};

export function problemaDe(club: Club, socioId: string, datos: DatosSolicitud): string | null {
  if (datos.tipo === "pago" || datos.tipo === "recarga") return null;
  const estadia = club.estadias.find((e) => e.id === datos.estadiaId);
  if (!estadia) return "La reserva ya no existe.";
  if (datos.tipo === "efectivo") return null;
  if (!estaVigente(estadia)) return "La estadía ya cerró.";
  const restringido = socioDe(club, socioId).restringido;
  if (restringido && datos.tipo !== "transporte" && datos.tipo !== "huesped") return "El contrato tiene las reservas restringidas.";

  switch (datos.tipo) {
    case "pase":
      return estadia.esInvitado ? "La estadía ya tiene un invitado autorizado." : null;
    case "transporte":
      return null;
    case "huesped": {
      const villa = club.villas.find((v) => v.nombre === estadia.villa)!;
      if (estadia.huespedes.length >= villa.huespedes) {
        return `La villa recibe hasta ${villa.huespedes} huéspedes. Solicite antes un upgrade.`;
      }
      const documento = datos.persona.documento.replace(/[\s-]/g, "");
      if (estadia.huespedes.some((p) => p.id === datos.persona.id || p.documento.replace(/[\s-]/g, "") === documento)) {
        return "Esa persona ya está en la reserva.";
      }
      return estadiaQueOcupaA(club, datos.persona.id, estadia.entrada, estadia.salida, estadia.id)
        ? "Esa persona ya tiene otra reserva en esas fechas."
        : null;
    }
    case "upgrade": {
      const opcion = villasParaUpgrade(club, estadia).find((o) => o.villa.nombre === datos.villa);
      return opcion ? faltanPuntos(club, socioId, opcion.costo) : "Esa villa ya no está disponible para estas fechas.";
    }
    case "fecha": {
      if (estadia.estado === "checkin") return "El huésped ya hizo check-in.";
      if (datos.entrada === estadia.entrada && datos.salida === estadia.salida) return "Esas son las fechas actuales.";
      const error = errorDeFechas(datos.entrada, datos.salida);
      if (error) return error;
      if (villaOcupadaEn(club, estadia.villa, datos.entrada, datos.salida, estadia.id)) {
        return "La villa ya está ocupada en esas fechas.";
      }
      if (estadia.huespedes.some((p) => estadiaQueOcupaA(club, p.id, datos.entrada, datos.salida, estadia.id))) {
        return "Un huésped ya tiene otra reserva en esas fechas.";
      }
      return faltanPuntos(club, socioId, diferenciaDeFechas(estadia, datos.entrada, datos.salida));
    }
  }
}

export const impedimento = (club: Club, solicitud: Solicitud) => problemaDe(club, solicitud.socioId, solicitud);

export function cobrar(club: Club, socioId: string, metodo: string, referencia: string): Club {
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

function aprobar(club: Club, solicitud: Solicitud): Club {
  const { socioId } = solicitud;
  if (solicitud.tipo === "pago") return cobrar(club, socioId, solicitud.banco, solicitud.boleta);
  if (solicitud.tipo === "recarga") {
    const paquete = PAQUETES_PUNTOS.find((p) => p.puntos === solicitud.puntos)!;
    const conPago: Club = {
      ...club,
      pagos: [
        ...club.pagos,
        {
          id: `PAG-${String(club.pagos.length + 1).padStart(4, "0")}`,
          socioId,
          concepto: `Recarga de ${numero(solicitud.puntos)} puntos`,
          moneda: solicitud.moneda,
          ...montosDe(paquete.usd),
          metodo: `${solicitud.metodo} · ref. ${solicitud.referencia}`,
          estado: "pagado",
          puntosGanados: solicitud.puntos,
          fecha: HOY,
        },
      ],
    };
    return mover(conPago, socioId, "Compra de puntos", solicitud.puntos);
  }
  if (solicitud.tipo === "efectivo") {
    const pago = club.pagos.find((p) => p.id === solicitud.pagoId)!;
    const pagado = { ...club, pagos: actualizar(club.pagos, pago.id, (p) => ({ ...p, estado: "pagado" as const })) };
    return mover(pagado, socioId, `Puntos ganados · reserva ${solicitud.estadiaId}`, pago.puntosGanados);
  }

  const estadia = club.estadias.find((e) => e.id === solicitud.estadiaId)!;
  const cambiarEstadia = (base: Club, cambio: Partial<Estadia>) => ({
    ...base,
    estadias: actualizar(base.estadias, estadia.id, (e) => ({ ...e, ...cambio })),
  });

  switch (solicitud.tipo) {
    case "pase": {
      const invitado: Persona = {
        id: `${solicitud.id}-invitado`,
        nombre: solicitud.invitado,
        parentesco: "Invitado frecuente",
        edad: solicitud.edad,
        documento: solicitud.documento,
      };
      return cambiarEstadia(club, { esInvitado: true, huespedes: [invitado] });
    }
    case "transporte":
      return cambiarEstadia(club, { traslado: `${solicitud.servicio}, ${solicitud.hora}` });
    case "huesped":
      return cambiarEstadia(club, { huespedes: [...estadia.huespedes, solicitud.persona] });
    case "upgrade": {
      const { costo } = villasParaUpgrade(club, estadia).find((o) => o.villa.nombre === solicitud.villa)!;
      const cambiado = cambiarEstadia(club, { villa: solicitud.villa, puntos: estadia.puntos + costo });
      return mover(cambiado, socioId, `Upgrade a ${solicitud.villa}`, -costo);
    }
    case "fecha": {
      const diferencia = diferenciaDeFechas(estadia, solicitud.entrada, solicitud.salida);
      const cambiado = cambiarEstadia(club, {
        entrada: solicitud.entrada,
        salida: solicitud.salida,
        puntos: estadia.puntos + diferencia,
        recepcionConfirmada: false,
      });
      return mover(cambiado, socioId, `Cambio de fechas · ${estadia.id}`, -diferencia);
    }
  }
}

function rechazar(club: Club, solicitud: Solicitud): Club {
  if (solicitud.tipo === "pago") {
    return {
      ...club,
      socios: actualizar(club.socios, solicitud.socioId, (s) => ({ ...s, cuota: { ...s.cuota, estado: "pendiente" } })),
    };
  }
  if (solicitud.tipo !== "efectivo") return club;
  const estadia = club.estadias.find((e) => e.id === solicitud.estadiaId);
  if (!estadia) return club;
  const anulada: Club = {
    ...club,
    estadias: club.estadias.filter((e) => e.id !== estadia.id),
    pagos: actualizar(club.pagos, solicitud.pagoId, (p) => ({ ...p, estado: "anulado" })),
    solicitudes: club.solicitudes.map((s) =>
      "estadiaId" in s && s.estadiaId === estadia.id && s.estado === "pendiente" ? { ...s, estado: "rechazada" } : s,
    ),
  };
  return mover(anulada, solicitud.socioId, `Devolución por reserva anulada ${estadia.id}`, estadia.puntos);
}

export function resolver(club: Club, solicitudId: string, aceptar: boolean): Club {
  const solicitud = club.solicitudes.find((s) => s.id === solicitudId);
  if (!solicitud || solicitud.estado !== "pendiente" || (aceptar && impedimento(club, solicitud))) return club;
  const resuelto: Club = {
    ...club,
    solicitudes: actualizar(club.solicitudes, solicitudId, (s) => ({ ...s, estado: aceptar ? "aprobada" : "rechazada" })),
  };
  return aceptar ? aprobar(resuelto, solicitud) : rechazar(resuelto, solicitud);
}

export function describirSolicitud(club: Club, solicitud: Solicitud) {
  if (solicitud.tipo === "pago") {
    return {
      titulo: `Comprobante de mantenimiento ${solicitud.anio}`,
      detalle: `${solicitud.banco} · boleta ${solicitud.boleta}`,
    };
  }
  if (solicitud.tipo === "recarga") {
    return {
      titulo: `Recarga de ${numero(solicitud.puntos)} puntos`,
      detalle: `${solicitud.metodo} · referencia ${solicitud.referencia}`,
    };
  }
  const estadia = club.estadias.find((e) => e.id === solicitud.estadiaId);
  const referencia = estadia ? `${estadia.villa} · ${estadia.id}` : solicitud.estadiaId;
  switch (solicitud.tipo) {
    case "efectivo": {
      const pago = club.pagos.find((p) => p.id === solicitud.pagoId)!;
      return { titulo: `Pago en efectivo de ${enMoneda(pago, pago.moneda)}`, detalle: `${pago.concepto} · ${pago.metodo}` };
    }
    case "pase":
      return {
        titulo: `Pase de invitado para ${solicitud.invitado}`,
        detalle: `${referencia} · ${documentoCompleto(solicitud)} · ${solicitud.edad} años`,
      };
    case "transporte":
      return { titulo: "Transporte solicitado", detalle: `${solicitud.servicio}, ${solicitud.hora} · ${referencia}` };
    case "huesped":
      return { titulo: `Agregar huésped: ${solicitud.persona.nombre}`, detalle: referencia };
    case "upgrade":
      return { titulo: `Upgrade a ${solicitud.villa}`, detalle: solicitud.estadiaId };
    case "fecha":
      return { titulo: `Cambio de fechas: ${rangoFechas(solicitud.entrada, solicitud.salida)}`, detalle: referencia };
  }
}

export type Comparacion = { etiqueta: string; actual: string; nuevo: string };

export function compararSolicitud(club: Club, solicitud: Solicitud): Comparacion[] {
  const socio = socioDe(club, solicitud.socioId);
  const saldo = puntosDe(club, socio).disponibles;
  const fila = (etiqueta: string, actual: string, nuevo: string): Comparacion => ({ etiqueta, actual, nuevo });
  const billetera = (cambio: number) => fila("Billetera", `${numero(saldo)} pts`, `${numero(saldo + cambio)} pts`);

  if (solicitud.tipo === "pago") {
    return [fila(`Cuota ${solicitud.anio}`, "En verificación", `${quetzales(planDe(socio).mantenimientoQ)} pagada`)];
  }
  if (solicitud.tipo === "recarga") {
    const { usd } = PAQUETES_PUNTOS.find((p) => p.puntos === solicitud.puntos)!;
    return [billetera(solicitud.puntos), fila("Cobro", "Por validar", enMoneda(montosDe(usd), solicitud.moneda))];
  }
  const estadia = club.estadias.find((e) => e.id === solicitud.estadiaId);
  if (!estadia) return [];
  const nombres = (huespedes: Persona[]) =>
    `${plural(huespedes.length, "persona")}: ${enumerar(huespedes.map((p) => p.nombre.split(" ")[0]))}`;

  switch (solicitud.tipo) {
    case "fecha": {
      const diferencia = diferenciaDeFechas(estadia, solicitud.entrada, solicitud.salida);
      return [
        fila("Fechas", rangoFechas(estadia.entrada, estadia.salida), rangoFechas(solicitud.entrada, solicitud.salida)),
        fila("Noches", String(diasEntre(estadia.entrada, estadia.salida)), String(diasEntre(solicitud.entrada, solicitud.salida))),
        billetera(-diferencia),
      ];
    }
    case "upgrade": {
      const opcion = villasParaUpgrade(club, estadia).find((o) => o.villa.nombre === solicitud.villa);
      return [fila("Villa", estadia.villa, solicitud.villa), ...(opcion ? [billetera(-opcion.costo)] : [])];
    }
    case "huesped":
      return [
        fila("Huéspedes", nombres(estadia.huespedes), nombres([...estadia.huespedes, solicitud.persona])),
        fila("Nuevo", "—", `${documentoCompleto(solicitud.persona)} · ${solicitud.persona.edad} años`),
      ];
    case "transporte":
      return [fila("Transporte", estadia.traslado ?? "Sin transporte", `${solicitud.servicio}, ${solicitud.hora}`)];
    case "pase":
      return [fila("Viaja", nombres(estadia.huespedes), `${solicitud.invitado} (invitado)`)];
    case "efectivo": {
      const pago = club.pagos.find((p) => p.id === solicitud.pagoId)!;
      return [fila("Pago", "Pendiente", enMoneda(pago, pago.moneda)), billetera(pago.puntosGanados)];
    }
  }
}

export const destinoDeSolicitud = (club: Club, solicitud: Solicitud) => {
  if (!("estadiaId" in solicitud)) return null;
  const estadia = club.estadias.find((e) => e.id === solicitud.estadiaId);
  return estadia
    ? { resort: resortDe(estadia.resortId), villa: estadia.villa, fechas: rangoFechas(estadia.entrada, estadia.salida) }
    : null;
};
