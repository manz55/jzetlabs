import { useEffect, useState } from "react";
import {
  PRODUCTOS,
  STOCK_BAJO,
  claveStock,
  entrega,
  fechasDe,
  horaActual,
  hoyIso,
  producto,
  servicio,
  sumarDias,
  type EntregaId,
  type Pago,
  type ServicioId,
} from "./datos";

export type Linea = { productoId: string; tonoId: string; cantidad: number };
export type Reserva = { servicioId: ServicioId; fecha: string; hora: string; cupos: number };
export type Cita = Reserva & { confirmada: boolean };
export type EstadoPedido = "nuevo" | "preparado" | "enviado";

export type Cliente = { nombre: string; whatsapp: string; nit: string; direccion: string; entregaId: EntregaId; pago: Pago };

export type Pedido = Cliente & {
  codigo: string;
  fecha: string;
  hora: string;
  lineas: (Linea & { precio: number })[];
  citas: Cita[];
  estado: EstadoPedido;
};

type Ambar = { sembrado: string; stock: Record<string, number>; bolsa: Linea[]; reservas: Reserva[]; pedidos: Pedido[] };

export const subtotalLineas = (lineas: Linea[]) => lineas.reduce((s, l) => s + producto(l.productoId).precio * l.cantidad, 0);
export const subtotalReservas = (reservas: Reserva[]) => reservas.reduce((s, r) => s + servicio(r.servicioId).precio * r.cupos, 0);
export const costoEnvio = (lineas: Linea[], id: EntregaId) => (lineas.length ? entrega(id).costo : 0);
export const totalPedido = (p: Pedido) =>
  p.lineas.reduce((s, l) => s + l.precio * l.cantidad, 0) + subtotalReservas(p.citas) + costoEnvio(p.lineas, p.entregaId);

function semillas(hoy: string): Ambar {
  const agotados = ["base:c3", "base:o2", "corrector:f1", "balsamo:cereza"];
  const pocos = ["base:n2", "corrector:c2", "rubor:ciruela"];
  const stock: Record<string, number> = {};
  PRODUCTOS.forEach((p) =>
    p.tonos.forEach((t, i) => {
      const clave = claveStock(p.id, t.id);
      stock[clave] = agotados.includes(clave) ? 0 : pocos.includes(clave) ? 2 : 5 + ((i * 5 + p.precio) % 11);
    }),
  );
  const sabado = fechasDe("curso", hoy)[0];
  const base = { nit: "CF", direccion: "", pago: "Transferencia BI" as Pago, entregaId: "estudio" as EntregaId, fecha: hoy };
  const pedidos: Pedido[] = [
    {
      ...base,
      codigo: "AM-1043",
      hora: "10:42",
      nombre: "Andrea Morales",
      whatsapp: "5544 1290",
      entregaId: "capital",
      direccion: "12 calle 4-35, zona 14",
      lineas: [
        { productoId: "base", tonoId: "c2", cantidad: 1, precio: 245 },
        { productoId: "balsamo", tonoId: "rosate", cantidad: 2, precio: 89 },
      ],
      citas: [],
      estado: "nuevo",
    },
    {
      ...base,
      codigo: "AM-1042",
      hora: "09:15",
      nombre: "María José Castillo",
      whatsapp: "4478 3321",
      nit: "4829175-3",
      pago: "Tarjeta con Visanet",
      lineas: [],
      citas: [{ servicioId: "social", fecha: hoy, hora: "16:00", cupos: 1, confirmada: false }],
      estado: "nuevo",
    },
    {
      ...base,
      codigo: "AM-1041",
      hora: "08:30",
      nombre: "Lucía Herrera",
      whatsapp: "5021 9087",
      pago: "Transferencia BAC",
      lineas: [{ productoId: "serum", tonoId: "unico", cantidad: 1, precio: 195 }],
      citas: [{ servicioId: "social", fecha: hoy, hora: "11:00", cupos: 1, confirmada: true }],
      estado: "preparado",
    },
    {
      ...base,
      codigo: "AM-1040",
      hora: "17:05",
      fecha: sumarDias(hoy, -1),
      nombre: "Sofía Recinos",
      whatsapp: "3012 6648",
      entregaId: "departamento",
      direccion: "4a avenida 2-18, zona 3, Quetzaltenango",
      lineas: [{ productoId: "rubor", tonoId: "terracota", cantidad: 1, precio: 135 }],
      citas: [],
      estado: "enviado",
    },
    {
      ...base,
      codigo: "AM-1039",
      hora: "12:20",
      fecha: sumarDias(hoy, -1),
      nombre: "Paola Estrada",
      whatsapp: "4120 7753",
      lineas: [],
      citas: [{ servicioId: "curso", fecha: sabado, hora: "09:00", cupos: 5, confirmada: true }],
      estado: "nuevo",
    },
  ];
  return { sembrado: hoy, stock, bolsa: [], reservas: [], pedidos };
}

const LLAVE = "jzet-ambar-studio";

function leer(): Ambar {
  const hoy = hoyIso();
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Ambar | null;
    if (guardado?.sembrado === hoy) return guardado;
  } catch {
    return semillas(hoy);
  }
  return semillas(hoy);
}

export const cuposTomados = (pedidos: Pedido[], id: ServicioId, fecha: string, hora: string) =>
  pedidos.flatMap((p) => p.citas).reduce((s, c) => (c.servicioId === id && c.fecha === fecha && c.hora === hora ? s + c.cupos : s), 0);

const mismaReserva = (a: Reserva, b: Reserva) => a.servicioId === b.servicioId && a.fecha === b.fecha && a.hora === b.hora;

export function useAmbar() {
  const [ambar, setAmbar] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(ambar));
    } catch {
      return;
    }
  }, [ambar]);

  const existencias = (productoId: string, tonoId: string) => ambar.stock[claveStock(productoId, tonoId)] ?? 0;
  const enBolsa = (productoId: string, tonoId: string) => ambar.bolsa.find((l) => l.productoId === productoId && l.tonoId === tonoId)?.cantidad ?? 0;
  const cuposLibres = (r: Omit<Reserva, "cupos">) => {
    const apartados = ambar.reservas.find((x) => mismaReserva(x, { ...r, cupos: 0 }))?.cupos ?? 0;
    return Math.max(0, servicio(r.servicioId).capacidad - cuposTomados(ambar.pedidos, r.servicioId, r.fecha, r.hora) - apartados);
  };

  const cambiarCantidad = (productoId: string, tonoId: string, cantidad: number) =>
    setAmbar((a) => {
      const resto = a.bolsa.filter((l) => !(l.productoId === productoId && l.tonoId === tonoId));
      if (cantidad <= 0) return { ...a, bolsa: resto };
      const existe = resto.length < a.bolsa.length;
      const nueva = { productoId, tonoId, cantidad };
      return { ...a, bolsa: existe ? a.bolsa.map((l) => (l.productoId === productoId && l.tonoId === tonoId ? nueva : l)) : [...a.bolsa, nueva] };
    });

  const cambiarCupos = (reserva: Reserva, cupos: number) =>
    setAmbar((a) => ({
      ...a,
      reservas: cupos <= 0 ? a.reservas.filter((r) => !mismaReserva(r, reserva)) : a.reservas.map((r) => (mismaReserva(r, reserva) ? { ...r, cupos } : r)),
    }));

  const cambiarPedido = (codigo: string, cambio: (p: Pedido) => Pedido) =>
    setAmbar((a) => ({ ...a, pedidos: a.pedidos.map((p) => (p.codigo === codigo ? cambio(p) : p)) }));

  const hoy = hoyIso();
  const pedidosHoy = ambar.pedidos.filter((p) => p.fecha === hoy);
  const citas = ambar.pedidos.flatMap((p) => p.citas.map((c, indice) => ({ ...c, indice, codigo: p.codigo, nombre: p.nombre, whatsapp: p.whatsapp })));
  const porDespachar = ambar.pedidos.filter((p) => p.lineas.length && p.estado !== "enviado").length;
  const sinConfirmar = citas.filter((c) => !c.confirmada).length;

  return {
    ...ambar,
    existencias,
    enBolsa,
    cuposLibres,
    cambiarCantidad,
    cambiarCupos,
    citas,
    resumen: {
      ventasHoy: pedidosHoy.reduce((s, p) => s + totalPedido(p), 0),
      porDespachar,
      maquillajesHoy: citas.filter((c) => c.fecha === hoy && c.servicioId === "social").length,
      stockBajo: Object.values(ambar.stock).filter((n) => n <= STOCK_BAJO).length,
      pendientes: porDespachar + sinConfirmar,
      enBolsa: ambar.bolsa.reduce((s, l) => s + l.cantidad, 0) + ambar.reservas.reduce((s, r) => s + r.cupos, 0),
    },
    agregar(productoId: string, tonoId: string) {
      const cantidad = enBolsa(productoId, tonoId);
      if (cantidad >= existencias(productoId, tonoId)) return false;
      cambiarCantidad(productoId, tonoId, cantidad + 1);
      return true;
    },
    reservar(r: Omit<Reserva, "cupos">) {
      if (!cuposLibres(r)) return false;
      setAmbar((a) => {
        const nueva = { ...r, cupos: 1 };
        const existe = a.reservas.some((x) => mismaReserva(x, nueva));
        return { ...a, reservas: existe ? a.reservas.map((x) => (mismaReserva(x, nueva) ? { ...x, cupos: x.cupos + 1 } : x)) : [...a.reservas, nueva] };
      });
      return true;
    },
    confirmarPedido(cliente: Cliente) {
      const faltaStock = ambar.bolsa.some((l) => l.cantidad > existencias(l.productoId, l.tonoId));
      const faltaCupo = ambar.reservas.some(
        (r) => cuposTomados(ambar.pedidos, r.servicioId, r.fecha, r.hora) + r.cupos > servicio(r.servicioId).capacidad,
      );
      if (faltaStock || faltaCupo || (!ambar.bolsa.length && !ambar.reservas.length)) return null;
      const ultimo = Math.max(...ambar.pedidos.map((p) => Number(p.codigo.slice(3))));
      const pedido: Pedido = {
        ...cliente,
        codigo: `AM-${ultimo + 1}`,
        fecha: hoyIso(),
        hora: horaActual(),
        lineas: ambar.bolsa.map((l) => ({ ...l, precio: producto(l.productoId).precio })),
        citas: ambar.reservas.map((r) => ({ ...r, confirmada: false })),
        estado: "nuevo",
      };
      const stock = { ...ambar.stock };
      ambar.bolsa.forEach((l) => (stock[claveStock(l.productoId, l.tonoId)] -= l.cantidad));
      setAmbar({ ...ambar, stock, bolsa: [], reservas: [], pedidos: [pedido, ...ambar.pedidos] });
      return pedido;
    },
    ajustarStock: (productoId: string, tonoId: string, paso: number) =>
      setAmbar((a) => {
        const clave = claveStock(productoId, tonoId);
        return { ...a, stock: { ...a.stock, [clave]: Math.max(0, a.stock[clave] + paso) } };
      }),
    avanzarPedido: (codigo: string) => cambiarPedido(codigo, (p) => ({ ...p, estado: p.estado === "nuevo" ? "preparado" : "enviado" })),
    confirmarCita: (codigo: string, indice: number) =>
      cambiarPedido(codigo, (p) => ({ ...p, citas: p.citas.map((c, i) => (i === indice ? { ...c, confirmada: true } : c)) })),
    restablecer: () => setAmbar(semillas(hoyIso())),
  };
}

export type Controles = ReturnType<typeof useAmbar>;
