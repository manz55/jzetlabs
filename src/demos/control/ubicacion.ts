import { useCallback, useEffect, useRef, useState } from "react";
import type { Posicion } from "./tipos";

export type EstadoGps = "consultando" | "inactiva" | "activa" | "denegada" | "sin-senal" | "no-disponible";

export type ResultadoGps = { posicion: Posicion } | { error: "denegada" | "sin-senal" | "no-disponible" };

const aPosicion = (p: GeolocationPosition): Posicion => ({
  lat: p.coords.latitude,
  lng: p.coords.longitude,
  precision: Math.round(p.coords.accuracy),
  en: Date.now(),
});

export const obtenerPosicion = (): Promise<ResultadoGps> =>
  new Promise((resolver) => {
    if (!("geolocation" in navigator)) return resolver({ error: "no-disponible" });
    navigator.geolocation.getCurrentPosition(
      (p) => resolver({ posicion: aPosicion(p) }),
      (e) => resolver({ error: e.code === e.PERMISSION_DENIED ? "denegada" : "sin-senal" }),
      { enableHighAccuracy: true, maximumAge: 15_000, timeout: 12_000 },
    );
  });

export function useUbicacion() {
  const disponible = typeof navigator !== "undefined" && "geolocation" in navigator;
  const [estado, setEstado] = useState<EstadoGps>(disponible ? "consultando" : "no-disponible");
  const [posicion, setPosicion] = useState<Posicion | null>(null);
  const [vigilando, setVigilando] = useState(false);
  const permiso = useRef<PermissionStatus | null>(null);

  useEffect(() => {
    if (!disponible) return;
    let vivo = true;
    const aplicar = (p: PermissionStatus) => {
      if (!vivo) return;
      if (p.state === "granted") setVigilando(true);
      else if (p.state === "denied") {
        setVigilando(false);
        setEstado("denegada");
      } else setEstado((e) => (e === "consultando" ? "inactiva" : e));
    };
    if (!navigator.permissions) {
      setEstado("inactiva");
      return;
    }
    navigator.permissions
      .query({ name: "geolocation" })
      .then((p) => {
        permiso.current = p;
        aplicar(p);
        p.onchange = () => aplicar(p);
      })
      .catch(() => vivo && setEstado("inactiva"));
    return () => {
      vivo = false;
      if (permiso.current) permiso.current.onchange = null;
    };
  }, [disponible]);

  useEffect(() => {
    if (!vigilando || !disponible) return;
    const id = navigator.geolocation.watchPosition(
      (p) => {
        setPosicion(aPosicion(p));
        setEstado("activa");
      },
      (e) => setEstado(e.code === e.PERMISSION_DENIED ? "denegada" : "sin-senal"),
      { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [vigilando, disponible]);

  const activar = useCallback(() => {
    if (!disponible) return;
    setEstado("consultando");
    setVigilando(false);
    requestAnimationFrame(() => setVigilando(true));
  }, [disponible]);

  return { estado, posicion, activar };
}
