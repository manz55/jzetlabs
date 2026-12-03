import { sumarDias } from "./cuentas";
import { CUARTOS, FORMAS_DE_PAGO, type EstadoCuarto, type EstadoReserva, type ExtraId, type Reserva, type Solicitud } from "./datos";

export type Hotel = {
  sembrado: string;
  cuartos: Record<string, EstadoCuarto>;
  reservas: Reserva[];
  solicitudes: Solicitud[];
  miReserva: string;
  misReservas: string[];
};

const CON_ESTADO: Record<string, EstadoCuarto> = {
  "101": "limpieza",
  "102": "ocupada",
  "105": "ocupada",
  "107": "mantenimiento",
  "201": "ocupada",
  "203": "limpieza",
  "204": "ocupada",
  "301": "ocupada",
};

export function hotelInicial(hoy: string): Hotel {
  const dia = (n: number) => sumarDias(hoy, n);
  const reserva = (
    codigo: string,
    cuarto: string,
    desde: number,
    hasta: number,
    huespedes: number,
    nombre: string,
    estado: EstadoReserva,
    extras: ExtraId[] = [],
    cobrada: number | null = null,
  ): Reserva => ({
    codigo,
    cuarto,
    entrada: dia(desde),
    salida: dia(hasta),
    huespedes,
    extras,
    nombre,
    correo: `${nombre.split(" ")[0].normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()}@correo.com`,
    telefono: `5${codigo.slice(-3)}-${[...codigo.slice(-4)].reverse().join("")}`,
    pago: FORMAS_DE_PAGO[Number(cuarto) % FORMAS_DE_PAGO.length],
    estado,
    creada: `${dia(Math.min(desde, 0) - 6)}T10:15`,
    cobrada: cobrada === null ? null : dia(cobrada),
    preCheckin: null,
  });

  const reservas: Reserva[] = [
    reserva("CA-4817", "201", -1, 2, 2, "María José Alvarado", "hospedada", ["desayuno"], -1),
    reserva("CA-5032", "301", 0, 3, 2, "Rodrigo Castellanos", "hospedada", ["traslado", "cena"], 0),
    reserva("CA-4650", "102", -2, 1, 2, "Ana Lucía Barrios", "hospedada", [], -2),
    reserva("CA-5108", "105", 0, 2, 3, "Familia Monterroso", "hospedada", ["desayuno"], 0),
    reserva("CA-4902", "204", -1, 3, 2, "Thomas Becker", "hospedada", ["traslado"], -1),
    {
      ...reserva("CA-5216", "202", 0, 2, 2, "Gabriela Orellana", "confirmada", ["desayuno"]),
      preCheckin: { llegada: "17:00 a 19:00", documento: "DPI", numero: "2584 61093 0101", almohada: "Hipoalergénica", alergias: "Alergia al maní", enviado: `${dia(-1)}T20:41` },
    },
    reserva("CA-5240", "103", 0, 1, 1, "Luis Fernando Chacón", "confirmada"),
    reserva("CA-5307", "106", 3, 6, 2, "Sofía Recinos", "nueva", ["traslado"]),
  ];

  const solicitud = (id: string, codigo: string, tipo: Solicitud["tipo"], detalle: string, estado: Solicitud["estado"], hora: string): Solicitud => ({
    id,
    reserva: codigo,
    tipo,
    detalle,
    estado,
    creada: `${hoy}T${hora}`,
    actualizada: `${hoy}T${hora}`,
  });

  return {
    sembrado: hoy,
    cuartos: Object.fromEntries(CUARTOS.map((c) => [c.numero, CON_ESTADO[c.numero] ?? "disponible"])),
    reservas,
    solicitudes: [
      solicitud("s1", "CA-4650", "toallas", "2 juegos de toallas", "solicitado", "08:20"),
      solicitud("s2", "CA-5032", "room-service", "Tabla de quesos y 2 limonadas con rosa de Jamaica", "en-camino", "08:05"),
      solicitud("s3", "CA-4817", "limpieza", "Mientras estamos en el desayuno", "atendido", "07:30"),
    ],
    miReserva: "CA-4817",
    misReservas: ["CA-4817"],
  };
}
