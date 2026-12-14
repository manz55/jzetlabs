import type { ReactNode } from "react";

export function Pildoras<T extends string>({ nombre, opciones, actual, alElegir }: { nombre: string; opciones: readonly T[]; actual: T; alElegir: (v: T) => void }) {
  return (
    <div className="co-pildoras" role="group" aria-label={nombre}>
      {opciones.map((o) => (
        <button key={o} type="button" aria-pressed={actual === o} onClick={() => alElegir(o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function Sello({ tono, children }: { tono: "verde" | "ambar" | "rojo" | "neutro"; children: ReactNode }) {
  return <span className={`co-sello co-sello-${tono}`}>{children}</span>;
}

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="co-campo">
      <span>{rotulo}</span>
      {children}
    </label>
  );
}

export function Barra({ valor, tono = "verde" }: { valor: number; tono?: "verde" | "ambar" | "rojo" | "azul" | "gris" }) {
  return (
    <div className={tono === "verde" ? "co-barra" : `co-barra co-barra-${tono}`} role="img" aria-label={`${Math.round(valor)}%`}>
      <i style={{ width: `${Math.min(100, Math.max(2, valor))}%` }} />
    </div>
  );
}
