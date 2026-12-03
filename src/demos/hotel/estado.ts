import { useEffect, useState } from "react";
import { ahora, hoyIso } from "./cuentas";
import { CUARTOS, type EstadoCuarto, type EstadoSolicitud, type PreCheckin, type Reserva, type TipoId, type TipoSolicitud } from "./datos";
import { hotelInicial, type Hotel } from "./semillas";

const LLAVE = "jzet-hotel-casa-anil";

function leer(): Hotel {
  const hoy = hoyIso();
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Hotel | null;
    if (guardado?.sembrado === hoy && guardado.misReservas) return guardado;
  } catch {
    return hotelInicial(hoy);
  }
  return hotelInicial(hoy);
}

export const estaActiva = (r: Reserva) => r.estado === "nueva" || r.estado === "confirmada" || r.estado === "hospedada";

export function cuartosLibres(hotel: Hotel, tipo: TipoId, entrada: string, salida: string) {
  const hoy = hoyIso();
  return CUARTOS.filter((c) => {
    if (c.tipo !== tipo) return false;
    const estado = hotel.cuartos[c.numero];
    if (estado === "mantenimiento") return false;
    if (estado === "ocupada" && entrada <= hoy && salida > hoy) return false;
    return !hotel.reservas.some((r) => r.cuarto === c.numero && estaActiva(r) && r.entrada < salida && r.salida > entrada);
  }).map((c) => c.numero);
}

export function impedimentoDeEntrada(hotel: Hotel, r: Reserva) {
  if (r.entrada > hoyIso()) return "Su fecha de entrada aún no llega";
  const estado = hotel.cuartos[r.cuarto];
  if (estado === "limpieza") return `La ${r.cuarto} sigue en limpieza`;
  if (estado === "mantenimiento") return `La ${r.cuarto} está en mantenimiento`;
  if (estado === "ocupada") return `La ${r.cuarto} todavía está ocupada`;
  return null;
}

function codigoNuevo(reservas: Reserva[]) {
  let codigo = "";
  do codigo = `CA-${1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000)}`;
  while (reservas.some((r) => r.codigo === codigo));
  return codigo;
}

export type Pedido = Pick<Reserva, "entrada" | "salida" | "huespedes" | "extras" | "nombre" | "correo" | "telefono" | "pago"> & { tipo: TipoId };

export function useHotel() {
  const [hotel, setHotel] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(hotel));
    } catch {
      return;
    }
  }, [hotel]);

  useEffect(() => {
    const deOtraPestana = (e: StorageEvent) => {
      if (e.key !== LLAVE || !e.newValue || e.newValue === JSON.stringify(hotel)) return;
      setHotel(JSON.parse(e.newValue) as Hotel);
    };
    addEventListener("storage", deOtraPestana);
    return () => removeEventListener("storage", deOtraPestana);
  }, [hotel]);

  const cambiarReserva = (codigo: string, cambios: Partial<Reserva>, cuarto?: [string, EstadoCuarto]) =>
    setHotel((h) => ({
      ...h,
      cuartos: cuarto ? { ...h.cuartos, [cuarto[0]]: cuarto[1] } : h.cuartos,
      reservas: h.reservas.map((r) => (r.codigo === codigo ? { ...r, ...cambios } : r)),
    }));

  return {
    hotel,
    reservar({ tipo, ...datos }: Pedido) {
      const cuarto = cuartosLibres(hotel, tipo, datos.entrada, datos.salida)[0];
      if (!cuarto) return null;
      const reserva: Reserva = { ...datos, codigo: codigoNuevo(hotel.reservas), cuarto, estado: "nueva", creada: ahora(), cobrada: null, preCheckin: null };
      setHotel((h) => ({ ...h, reservas: [reserva, ...h.reservas], miReserva: reserva.codigo, misReservas: [reserva.codigo, ...h.misReservas] }));
      return reserva;
    },
    verReserva: (codigo: string) => setHotel((h) => ({ ...h, miReserva: codigo, misReservas: h.misReservas.includes(codigo) ? h.misReservas : [codigo, ...h.misReservas] })),
    enviarPreCheckin: (codigo: string, datos: Omit<PreCheckin, "enviado">) => cambiarReserva(codigo, { preCheckin: { ...datos, enviado: ahora() } }),
    confirmar: (codigo: string) => cambiarReserva(codigo, { estado: "confirmada" }),
    cancelar: (codigo: string) => cambiarReserva(codigo, { estado: "cancelada" }),
    registrarEntrada: (r: Reserva) => cambiarReserva(r.codigo, { estado: "hospedada", cobrada: hoyIso() }, [r.cuarto, "ocupada"]),
    registrarSalida: (r: Reserva) => cambiarReserva(r.codigo, { estado: "finalizada" }, [r.cuarto, "limpieza"]),
    cambiarCuarto: (numero: string, estado: EstadoCuarto) => setHotel((h) => ({ ...h, cuartos: { ...h.cuartos, [numero]: estado } })),
    pedir(reserva: string, tipo: TipoSolicitud, detalle: string) {
      const hora = ahora();
      setHotel((h) => ({ ...h, solicitudes: [{ id: crypto.randomUUID(), reserva, tipo, detalle, estado: "solicitado", creada: hora, actualizada: hora }, ...h.solicitudes] }));
    },
    avanzarSolicitud: (id: string, estado: EstadoSolicitud) =>
      setHotel((h) => ({ ...h, solicitudes: h.solicitudes.map((s) => (s.id === id ? { ...s, estado, actualizada: ahora() } : s)) })),
    restablecer: () => setHotel(hotelInicial(hoyIso())),
  };
}

export type Controles = ReturnType<typeof useHotel>;
