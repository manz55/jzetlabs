import { useEffect, useRef, type ReactNode } from "react";

export function Sello({ tono, children }: { tono: "verde" | "ambar" | "acero" | "marino" | "rojo" | "cobalto"; children: ReactNode }) {
  return <span className={`cl-sello cl-sello-${tono}`}>{children}</span>;
}

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="cl-campo">
      <span>{rotulo}</span>
      {children}
    </label>
  );
}

export function Barra({ valor, tono = "verde" }: { valor: number; tono?: "verde" | "ambar" | "marino" | "acero" }) {
  return (
    <div className={tono === "verde" ? "cl-barra" : `cl-barra cl-barra-${tono}`} role="img" aria-label={`${Math.round(valor)}%`}>
      <i style={{ width: `${Math.min(100, Math.max(2, valor))}%` }} />
    </div>
  );
}

export function Dialogo({ abierto, alCerrar, titulo, children }: { abierto: boolean; alCerrar: () => void; titulo: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);
  return (
    <dialog ref={ref} aria-label={titulo} onClose={alCerrar} onClick={(e) => e.target === ref.current && alCerrar()} className="cl-dialogo">
      {children}
    </dialog>
  );
}

export function Foto({ src, titulo, detalle, clase = "" }: { src?: string; titulo: string; detalle: string; clase?: string }) {
  if (src) return <img src={src} alt={titulo} loading="lazy" className={`cl-foto ${clase}`} />;
  return (
    <div className={`cl-foto cl-foto-vacia ${clase}`} role="img" aria-label={titulo}>
      <span className="cl-cifra">{detalle}</span>
    </div>
  );
}
