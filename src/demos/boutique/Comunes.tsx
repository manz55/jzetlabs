import type { ReactNode } from "react";
import type { Pieza } from "./datos";
import type { Controles } from "./estado";
import { existencias } from "./estado";

export function Pildoras<T extends string>({ nombre, opciones, actual, alElegir, rotulo, bloqueada }: {
  nombre: string;
  opciones: readonly T[];
  actual: T;
  alElegir: (v: T) => void;
  rotulo?: (v: T) => ReactNode;
  bloqueada?: (v: T) => boolean;
}) {
  return (
    <div className="ms-pildoras" role="group" aria-label={nombre}>
      {opciones.map((o) => (
        <button key={o} type="button" aria-pressed={actual === o} disabled={bloqueada?.(o)} onClick={() => alElegir(o)}>
          {rotulo ? rotulo(o) : o}
        </button>
      ))}
    </div>
  );
}

export type Tono = "aviso" | "bien" | "neutro" | "alerta";

export function Sello({ tono, children }: { tono: Tono; children: ReactNode }) {
  return <span className={`ms-sello ms-sello-${tono}`}>{children}</span>;
}

export function etiquetaDe(b: Controles, p: Pieza) {
  const { estado, disponibles } = existencias(b, p);
  if (estado === "Apartada") return "Apartada";
  if (estado === "Vendida") return "Vendida";
  if (p.origen === "Consignación") return "Consignación verificada";
  if (p.unidades === 1) return "Pieza única";
  return disponibles === 1 ? "Última unidad" : `Últimas ${disponibles} unidades`;
}

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="ms-campo">
      <span>{rotulo}</span>
      {children}
    </label>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return <p className="ms-vacio">{children}</p>;
}
