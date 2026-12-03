import { useEffect, useState } from "react";
import { codigoNuevo, disponible, hoyIso, sumarDias, type Material, type Nota, type Oficina, type Orden, type Pendiente } from "./agenda";
import { oferta } from "./datos";
import { oficinaInicial } from "./semillas";

const LLAVE = "jzet-fundadora-oficina";

function leer(): Oficina {
  const hoy = hoyIso();
  try {
    const guardada = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Oficina | null;
    if (guardada && guardada.sembrada >= sumarDias(hoy, -2)) return guardada;
  } catch {
    return oficinaInicial(hoy);
  }
  return oficinaInicial(hoy);
}

export type Pedido = Omit<Orden, "codigo" | "pagadaEl" | "cerrada" | "creada">;

const conKits = (o: Oficina, cantidad: number) => ({ ...o.inventario, libro: o.inventario.libro + cantidad, planner: o.inventario.planner + cantidad });

export function useOficina() {
  const [oficina, setOficina] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(oficina));
    } catch {
      return;
    }
  }, [oficina]);

  const cambiarOrden = (codigo: string, cambios: Partial<Orden>) =>
    setOficina((o) => ({ ...o, ordenes: o.ordenes.map((r) => (r.codigo === codigo ? { ...r, ...cambios } : r)) }));

  return {
    oficina,
    ordenar(pedido: Pedido) {
      if (!disponible(oficina, pedido)) return null;
      const orden: Orden = { ...pedido, codigo: codigoNuevo(oficina.ordenes), pagadaEl: null, cerrada: false, creada: hoyIso() };
      const inventario = oferta(pedido.ofertaId).tipo === "kit" ? conKits(oficina, -pedido.cantidad) : oficina.inventario;
      setOficina({ ...oficina, inventario, ordenes: [orden, ...oficina.ordenes] });
      return orden;
    },
    confirmarPago: (codigo: string) => cambiarOrden(codigo, { pagadaEl: hoyIso() }),
    cerrar: (codigo: string) => cambiarOrden(codigo, { cerrada: true }),
    reprogramar: (codigo: string, fecha: string, hora: string) => cambiarOrden(codigo, { fecha, hora }),
    alternarBloqueo: (fecha: string) =>
      setOficina((o) => ({ ...o, bloqueadas: o.bloqueadas.includes(fecha) ? o.bloqueadas.filter((f) => f !== fecha) : [...o.bloqueadas, fecha] })),
    ajustarStock: (material: Material, paso: number) =>
      setOficina((o) => ({ ...o, inventario: { ...o.inventario, [material]: Math.max(0, o.inventario[material] + paso) } })),
    agregarPendiente: (p: Omit<Pendiente, "id" | "hecho">) => setOficina((o) => ({ ...o, pendientes: [...o.pendientes, { ...p, id: crypto.randomUUID(), hecho: false }] })),
    alternarPendiente: (id: string) => setOficina((o) => ({ ...o, pendientes: o.pendientes.map((p) => (p.id === id ? { ...p, hecho: !p.hecho } : p)) })),
    agregarNota: (n: Pick<Nota, "tipo" | "texto">) => setOficina((o) => ({ ...o, notas: [{ ...n, id: crypto.randomUUID(), fecha: hoyIso(), fijada: false }, ...o.notas] })),
    fijarNota: (id: string) => setOficina((o) => ({ ...o, notas: o.notas.map((n) => (n.id === id ? { ...n, fijada: !n.fijada } : n)) })),
    eliminarNota: (id: string) => setOficina((o) => ({ ...o, notas: o.notas.filter((n) => n.id !== id) })),
    restablecer: () => setOficina(oficinaInicial(hoyIso())),
  };
}

export type Controles = ReturnType<typeof useOficina>;
