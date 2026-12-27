import type { ReactNode } from "react";

export function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <label className="cb-campo">
      <span>{etiqueta}</span>
      {children}
    </label>
  );
}

export function Opciones({ valores }: { valores: readonly string[] }) {
  return valores.map((v) => <option key={v}>{v}</option>);
}
