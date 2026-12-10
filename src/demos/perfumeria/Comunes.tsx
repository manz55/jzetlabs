import type { ReactNode } from "react";

export function Pildoras<T extends string>({ nombre, opciones, actual, alElegir, enFila = false }: { nombre: string; opciones: readonly T[]; actual: T; alElegir: (v: T) => void; enFila?: boolean }) {
  return (
    <div className={`ae-pildoras ${enFila ? "ae-pildoras-fila" : ""}`} role="group" aria-label={nombre}>
      {opciones.map((o) => (
        <button key={o} type="button" aria-pressed={actual === o} onClick={() => alElegir(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Sello({ tono, children }: { tono: "aviso" | "bien" | "neutro" | "ruta"; children: ReactNode }) {
  return <span className={`ae-sello ae-sello-${tono}`}>{children}</span>;
}

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="ae-campo">
      <span>{rotulo}</span>
      {children}
    </label>
  );
}
