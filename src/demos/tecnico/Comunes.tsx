import type { ReactNode } from "react";
import type { Estado } from "./estado";

export function Pildoras<T extends string>({ nombre, opciones, actual, alElegir, deshabilitada }: { nombre: string; opciones: readonly T[]; actual: T; alElegir: (v: T) => void; deshabilitada?: (v: T) => boolean }) {
  return (
    <div className="tc-pildoras" role="group" aria-label={nombre}>
      {opciones.map((o) => (
        <button key={o} type="button" aria-pressed={actual === o} disabled={deshabilitada?.(o)} onClick={() => alElegir(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

const TONO_ESTADO: Record<Estado, "aviso" | "ruta" | "bien" | "neutro"> = {
  Nueva: "aviso",
  Agendada: "neutro",
  "En camino": "ruta",
  Cotizada: "aviso",
  Aprobada: "ruta",
  Terminada: "bien",
};

export function SelloEstado({ estado }: { estado: Estado }) {
  return <span className={`tc-sello tc-sello-${TONO_ESTADO[estado]}`}>{estado}</span>;
}

export function Campo({ rotulo, error, children }: { rotulo: string; error?: string; children: ReactNode }) {
  return (
    <label className="tc-campo">
      <span>{rotulo}</span>
      {children}
      {error && <span className="tc-error">{error}</span>}
    </label>
  );
}
