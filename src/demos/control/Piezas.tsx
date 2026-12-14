import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { PRODUCTO } from "./catalogo";
import { reloj } from "./reglas";
import { TEMA } from "./tema";
import { useReloj } from "./useReloj";

export function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-left">
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border-[3px] border-[#1D4ED8]">
        <span className="size-2 rounded-full bg-[#1D4ED8]" />
      </span>
      <span className="min-w-0 leading-none">
        <span className={`block text-[1.2rem] font-extrabold tracking-[0.12em] ${claro ? "text-white" : "text-[#0E1A2B]"}`}>{PRODUCTO}</span>
        <span className={`mt-1 block whitespace-nowrap text-[0.54rem] font-bold uppercase tracking-[0.16em] ${claro ? "text-slate-400" : "text-slate-500"}`}>
          Control de personal técnico
        </span>
      </span>
    </span>
  );
}

export function Dialogo({
  titulo,
  detalle,
  alCerrar,
  ancho = "34rem",
  children,
}: {
  titulo: string;
  detalle?: string;
  alCerrar: () => void;
  ancho?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (dialogo && !dialogo.open) dialogo.showModal();
    return () => dialogo?.close();
  }, []);

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={idTitulo}
      onCancel={(e) => {
        e.preventDefault();
        alCerrar();
      }}
      onClick={(e) => {
        if (e.target === ref.current) alCerrar();
      }}
      className="rn-dialogo"
      style={{ ...TEMA, "--rn-ancho": ancho } as CSSProperties}
    >
      <div className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id={idTitulo} className="text-xl font-extrabold">
              {titulo}
            </h2>
            {detalle && <p className="mt-1 text-sm text-slate-500">{detalle}</p>}
          </div>
          <button type="button" onClick={alCerrar} aria-label="Cerrar" className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0E1A2B]">
            <X size={19} aria-hidden />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}

export function Cronometro({ desde, hasta = null, className = "" }: { desde: number; hasta?: number | null; className?: string }) {
  const ahora = useReloj(hasta === null);
  return <span className={`tabular-nums ${className}`}>{reloj((hasta ?? ahora) - desde)}</span>;
}

export function Inicial({ nombre, tamano = "size-10" }: { nombre: string; tamano?: string }) {
  const letras = nombre
    .replace(/^(Ing|Licda|Lic)\.\s*/, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  return <span aria-hidden className={`grid ${tamano} shrink-0 place-items-center rounded-full bg-[#0E1A2B] text-[0.78rem] font-extrabold text-white`}>{letras}</span>;
}

export function Contador({ valor, claro = false }: { valor: number; claro?: boolean }) {
  if (valor <= 0) return null;
  return <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.7rem] font-extrabold tabular-nums ${claro ? "bg-white/25" : "bg-[#B91C1C] text-white"}`}>{valor}</span>;
}

export function EstadoVacio({ texto }: { texto: string }) {
  return <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm font-medium text-slate-500">{texto}</p>;
}
