import { useState } from "react";
import type { Rol } from "./tipos";

const CLAVE = "ronda:sesion:v1";

type Sesiones = Record<Rol, string | null>;

const leer = (): Sesiones => {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE) ?? "null") as Partial<Sesiones> | null;
    return { tecnico: guardado?.tecnico ?? null, admin: guardado?.admin ?? null };
  } catch {
    return { tecnico: null, admin: null };
  }
};

export function useSesion() {
  const [sesiones, setSesiones] = useState(leer);

  const guardar = (siguiente: Sesiones) => {
    setSesiones(siguiente);
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(siguiente));
    } catch {
      return;
    }
  };

  return {
    sesiones,
    entrar: (rol: Rol, usuarioId: string) => guardar({ ...sesiones, [rol]: usuarioId }),
    salir: (rol: Rol) => guardar({ ...sesiones, [rol]: null }),
  };
}

export type Sesion = ReturnType<typeof useSesion>;
