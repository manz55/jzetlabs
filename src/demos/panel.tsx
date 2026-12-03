import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import "./panel.css";

export type TemaPanel = { tinta: string; linea?: string; fondo?: string; radio?: string };

const variables = ({ tinta, linea = "#e5e2dd", fondo = "#ffffff", radio = "1rem" }: TemaPanel) =>
  ({ "--pnl-tinta": tinta, "--pnl-linea": linea, "--pnl-fondo": fondo, "--pnl-radio": radio }) as CSSProperties;

export type Kpi = { etiqueta: string; valor: ReactNode; nota: ReactNode };
export type Atajo = { texto: string; Icono: LucideIcon; alTocar: () => void };
export type Modulo<T extends string> = { id: T; nombre: string; cuenta?: number };

export function Kpis({ tema, items }: { tema: TemaPanel; items: Kpi[] }) {
  return (
    <dl className="pnl-kpis grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" style={variables(tema)}>
      {items.map((k) => (
        <div key={k.etiqueta}>
          <dt>{k.etiqueta}</dt>
          <dd className="pnl-valor">{k.valor}</dd>
          <dd className="pnl-nota">{k.nota}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Atajos({ tema, items }: { tema: TemaPanel; items: Atajo[] }) {
  return (
    <div className={`pnl-atajos grid grid-cols-1 gap-3 sm:grid-cols-2 ${items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`} style={variables(tema)} role="group" aria-label="Atajos rápidos">
      {items.map(({ texto, Icono, alTocar }) => (
        <button key={texto} type="button" onClick={alTocar}>
          <Icono size={18} strokeWidth={1.5} aria-hidden />
          <span>{texto}</span>
        </button>
      ))}
    </div>
  );
}

export const mostrarModulos = () => requestAnimationFrame(() => document.getElementById("modulos-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }));

export function Modulos<T extends string>({ tema, items, actual, alCambiar }: { tema: TemaPanel; items: readonly Modulo<T>[]; actual: T; alCambiar: (id: T) => void }) {
  return (
    <nav id="modulos-panel" className="pnl-modulos" style={variables(tema)} aria-label="Módulos del panel">
      {items.map((m) => (
        <button key={m.id} type="button" aria-current={actual === m.id ? "page" : undefined} onClick={() => alCambiar(m.id)}>
          {m.nombre}
          {!!m.cuenta && <span>{m.cuenta}</span>}
        </button>
      ))}
    </nav>
  );
}
