import { useEffect, useState } from "react";
import {
  COLABORADORES_INICIALES,
  HOY,
  MAXIMO_HORAS_QUINCENA,
  PERIODO,
  SOLICITUDES_INICIALES,
  type Colaborador,
  type NuevaSolicitud,
  type Solicitud,
} from "./datos";

type Estado = { colaboradores: Colaborador[]; solicitudes: Solicitud[] };

export type DatosColaborador = Pick<Colaborador, "nombre" | "puesto" | "area" | "banco" | "cuenta" | "salario">;

const CLAVE = `clave-nomina:v1:${PERIODO.id}`;

const estadoInicial = (): Estado => ({ colaboradores: COLABORADORES_INICIALES, solicitudes: SOLICITUDES_INICIALES });

function leerEstado(): Estado {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? "null") as Estado | null;
    return guardado?.colaboradores?.length && Array.isArray(guardado.solicitudes) ? guardado : estadoInicial();
  } catch {
    return estadoInicial();
  }
}

export function usePlanilla() {
  const [estado, setEstado] = useState(leerEstado);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      return;
    }
  }, [estado]);

  function cambiarHoras(id: string, horas: number) {
    const validas = Number.isFinite(horas) ? Math.min(MAXIMO_HORAS_QUINCENA, Math.max(0, horas)) : 0;
    setEstado((e) => ({
      ...e,
      colaboradores: e.colaboradores.map((c) => (c.id === id && !c.pagadaEl ? { ...c, horasExtra: validas } : c)),
    }));
  }

  function dispersar(ids: string[]) {
    setEstado((e) => ({
      ...e,
      colaboradores: e.colaboradores.map((c) => (ids.includes(c.id) && !c.pagadaEl ? { ...c, pagadaEl: HOY } : c)),
    }));
  }

  function registrar(datos: DatosColaborador) {
    const id = `col-${Date.now().toString(36)}`;
    const nuevo: Colaborador = {
      ...datos,
      id,
      ingreso: PERIODO.inicio,
      vacaciones: 0,
      horasExtra: 0,
      horasPrevias: [],
      pagadaEl: null,
    };
    setEstado((e) => ({ ...e, colaboradores: [...e.colaboradores, nuevo] }));
    return nuevo;
  }

  function solicitar(nueva: NuevaSolicitud) {
    setEstado((e) => {
      const ultimo = e.solicitudes.reduce((max, s) => Math.max(max, Number(s.id.slice(3)) || 0), 1000);
      const solicitud: Solicitud = { ...nueva, id: `RH-${ultimo + 1}`, creada: HOY, estado: "pendiente", resuelta: null };
      return { ...e, solicitudes: [solicitud, ...e.solicitudes] };
    });
  }

  function resolver(id: string, decision: "aprobada" | "rechazada") {
    setEstado((e) => {
      const solicitud = e.solicitudes.find((s) => s.id === id);
      if (!solicitud || solicitud.estado !== "pendiente") return e;
      const descuento = decision === "aprobada" && solicitud.tipo === "vacaciones" ? solicitud.dias : 0;
      const colaborador = e.colaboradores.find((c) => c.id === solicitud.colaboradorId);
      if (!colaborador || descuento > colaborador.vacaciones) return e;
      return {
        colaboradores: e.colaboradores.map((c) =>
          c.id === colaborador.id ? { ...c, vacaciones: c.vacaciones - descuento } : c,
        ),
        solicitudes: e.solicitudes.map((s) => (s.id === id ? { ...s, estado: decision, resuelta: HOY } : s)),
      };
    });
  }

  function restablecer() {
    setEstado(estadoInicial());
  }

  return { ...estado, cambiarHoras, dispersar, registrar, solicitar, resolver, restablecer };
}

export type Planilla = ReturnType<typeof usePlanilla>;
