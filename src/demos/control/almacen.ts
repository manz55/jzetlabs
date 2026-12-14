import { useEffect, useState } from "react";
import { usuarioDe } from "./catalogo";
import { diaISO, evaluarZona, jornadaDeHoy, programadaDeHoy, segmentoActual } from "./reglas";
import { sembrar } from "./semillas";
import type { ActividadId, Estado, Jornada, Marca, Posicion } from "./tipos";

const claveDelDia = () => `ronda:v1:${diaISO(Date.now())}`;

const leerEstado = (): Estado => {
  try {
    const guardado = JSON.parse(localStorage.getItem(claveDelDia()) ?? "null") as Estado | null;
    return guardado?.jornadas?.length && guardado.vehiculos?.length ? guardado : sembrar(Date.now());
  } catch {
    return sembrar(Date.now());
  }
};

const marcar = (sitioId: string, posicion: Posicion | null, motivo: string | null): Marca => ({
  en: Date.now(),
  posicion,
  sinGps: posicion === null,
  motivo,
  ...evaluarZona(posicion, sitioId),
});

const actualizarJornada = (estado: Estado, usuarioId: string, cambio: (j: Jornada) => Jornada): Estado => {
  const actual = jornadaDeHoy(estado, usuarioId, Date.now());
  if (!actual) return estado;
  return { ...estado, jornadas: estado.jornadas.map((j) => (j.id === actual.id ? cambio(j) : j)) };
};

export type EntradaNueva = { usuarioId: string; sitioId: string; vehiculoId: string | null; kmInicio: number | null; posicion: Posicion | null; motivo: string | null };
export type SalidaNueva = { usuarioId: string; kmFin: number | null; posicion: Posicion | null; motivo: string | null };

export function useControl() {
  const [estado, setEstado] = useState(leerEstado);
  const [ahora, setAhora] = useState(Date.now);

  useEffect(() => {
    try {
      localStorage.setItem(claveDelDia(), JSON.stringify(estado));
    } catch {
      return;
    }
  }, [estado]);

  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const refrescar = () => setAhora(Date.now());

  function marcarEntrada(n: EntradaNueva) {
    setEstado((e) => {
      const ms = Date.now();
      if (jornadaDeHoy(e, n.usuarioId, ms)) return e;
      const usuario = usuarioDe(n.usuarioId);
      const dia = diaISO(ms);
      const id = `J-${dia}-${n.usuarioId}`;
      const jornada: Jornada = {
        id,
        usuarioId: n.usuarioId,
        dia,
        programada: ms > programadaDeHoy(usuario.turnoFin, ms) ? ms : programadaDeHoy(usuario.turnoInicio, ms),
        entrada: marcar(n.sitioId, n.posicion, n.motivo),
        salida: null,
        sitioId: n.sitioId,
        vehiculoId: n.vehiculoId,
        kmInicio: n.kmInicio,
        kmFin: null,
        segmentos: [{ id: `${id}-1`, actividad: "traslado", sitioId: n.sitioId, desde: ms, hasta: null }],
        gpsPerdidoDesde: null,
      };
      return {
        ...e,
        jornadas: [jornada, ...e.jornadas],
        posiciones: n.posicion ? { ...e.posiciones, [n.usuarioId]: n.posicion } : e.posiciones,
      };
    });
    refrescar();
  }

  function marcarSalida(n: SalidaNueva) {
    setEstado((e) => {
      const ms = Date.now();
      const actual = jornadaDeHoy(e, n.usuarioId, ms);
      if (!actual || actual.salida) return e;
      const sitioId = segmentoActual(actual)?.sitioId ?? actual.sitioId;
      const kmFin = n.kmFin !== null && actual.kmInicio !== null ? Math.max(n.kmFin, actual.kmInicio) : null;
      return {
        ...e,
        jornadas: e.jornadas.map((j) =>
          j.id === actual.id
            ? {
                ...j,
                salida: marcar(sitioId, n.posicion, n.motivo),
                kmFin,
                gpsPerdidoDesde: null,
                segmentos: j.segmentos.map((s) => (s.hasta === null ? { ...s, hasta: ms } : s)),
              }
            : j,
        ),
        vehiculos: e.vehiculos.map((v) => (v.id === actual.vehiculoId && kmFin !== null ? { ...v, odometro: Math.max(v.odometro, kmFin) } : v)),
        posiciones: n.posicion ? { ...e.posiciones, [n.usuarioId]: n.posicion } : e.posiciones,
      };
    });
    refrescar();
  }

  function iniciarActividad(usuarioId: string, actividad: ActividadId, sitioId: string) {
    setEstado((e) =>
      actualizarJornada(e, usuarioId, (j) => {
        const abierto = segmentoActual(j);
        if (j.salida || (abierto && abierto.actividad === actividad && abierto.sitioId === sitioId)) return j;
        const ms = Date.now();
        return {
          ...j,
          segmentos: [
            ...j.segmentos.map((s) => (s.hasta === null ? { ...s, hasta: ms } : s)),
            { id: `${j.id}-${j.segmentos.length + 1}`, actividad, sitioId, desde: ms, hasta: null },
          ],
        };
      }),
    );
    refrescar();
  }

  function actualizarPosicion(usuarioId: string, posicion: Posicion) {
    setEstado((e) => {
      const con = { ...e, posiciones: { ...e.posiciones, [usuarioId]: posicion } };
      return actualizarJornada(con, usuarioId, (j) => (j.gpsPerdidoDesde === null ? j : { ...j, gpsPerdidoDesde: null }));
    });
  }

  function perderGps(usuarioId: string) {
    setEstado((e) => actualizarJornada(e, usuarioId, (j) => (j.salida || j.gpsPerdidoDesde !== null ? j : { ...j, gpsPerdidoDesde: Date.now() })));
    refrescar();
  }

  function atenderAlerta(id: string, por: string, nota: string) {
    setEstado((e) => (e.atenciones[id] ? e : { ...e, atenciones: { ...e.atenciones, [id]: { en: Date.now(), por, nota } } }));
    refrescar();
  }

  function registrarServicio(vehiculoId: string, odometro: number) {
    setEstado((e) => ({
      ...e,
      vehiculos: e.vehiculos.map((v) =>
        v.id === vehiculoId ? { ...v, odometro: Math.max(v.odometro, odometro), servicioKm: Math.max(v.odometro, odometro), servicioFecha: Date.now(), enTaller: false } : v,
      ),
    }));
    refrescar();
  }

  function cambiarTaller(vehiculoId: string, enTaller: boolean) {
    setEstado((e) => ({ ...e, vehiculos: e.vehiculos.map((v) => (v.id === vehiculoId ? { ...v, enTaller } : v)) }));
    refrescar();
  }

  function restablecer() {
    setEstado(sembrar(Date.now()));
    refrescar();
  }

  return { estado, ahora, marcarEntrada, marcarSalida, iniciarActividad, actualizarPosicion, perderGps, atenderAlerta, registrarServicio, cambiarTaller, restablecer };
}

export type Control = ReturnType<typeof useControl>;
