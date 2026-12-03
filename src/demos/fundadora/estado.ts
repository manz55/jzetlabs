import { useCallback, useEffect, useState } from "react";
import { aIso, agendaInicial, codigoNuevo, disponible, sumarDias, type Agenda, type Reserva } from "./agenda";

const LLAVE = "jzet-fundadora-agenda";

function leer(): Agenda {
  const hoy = aIso(new Date());
  try {
    const guardada = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Agenda | null;
    if (guardada && guardada.sembrada >= sumarDias(hoy, -2)) return guardada;
  } catch {
    return agendaInicial(hoy);
  }
  return agendaInicial(hoy);
}

export type Pedido = Omit<Reserva, "codigo" | "pagada">;

export function useAgenda() {
  const [agenda, setAgenda] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(agenda));
    } catch {
      return;
    }
  }, [agenda]);

  const reservar = useCallback(
    (pedido: Pedido) => {
      if (!disponible(agenda, pedido.servicioId, pedido.fecha, pedido.hora)) return null;
      const reserva: Reserva = { ...pedido, codigo: codigoNuevo(agenda.reservas), pagada: false };
      setAgenda({ ...agenda, reservas: [...agenda.reservas, reserva] });
      return reserva;
    },
    [agenda],
  );

  const cambiar = (codigo: string, cambios: Partial<Reserva>) =>
    setAgenda((a) => ({ ...a, reservas: a.reservas.map((r) => (r.codigo === codigo ? { ...r, ...cambios } : r)) }));

  return {
    agenda,
    reservar,
    confirmarPago: (codigo: string) => cambiar(codigo, { pagada: true }),
    reprogramar: (codigo: string, fecha: string, hora: string) => cambiar(codigo, { fecha, hora }),
    alternarBloqueo: (fecha: string) =>
      setAgenda((a) => ({ ...a, bloqueadas: a.bloqueadas.includes(fecha) ? a.bloqueadas.filter((f) => f !== fecha) : [...a.bloqueadas, fecha] })),
    restablecer: () => setAgenda(agendaInicial(aIso(new Date()))),
  };
}

export type Controles = ReturnType<typeof useAgenda>;
