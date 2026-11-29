import type { ReactNode } from "react";
import { ArrowRight, Minus, Plus } from "lucide-react";

export function Llamada({ funcion, argumentos }: { funcion: string; argumentos: string }) {
  return (
    <p className="jz-codigo truncate border-t border-zinc-800 bg-[#09090B] px-4 py-2.5 text-[0.72rem] text-zinc-400">
      <span className="text-white">{funcion}</span>({argumentos})
    </p>
  );
}

const ESTILOS_ESTADO = ["border-slate-200 bg-[#F8FAFC] text-slate-700", "border-blue-200 bg-blue-50 text-[#1D4ED8]", "border-emerald-200 bg-emerald-50 text-[#047857]"];

export function Estado({ paso, nombres }: { paso: number; nombres: string[] }) {
  return <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[0.72rem] font-bold transition-colors duration-300 ${ESTILOS_ESTADO[paso]}`}>{nombres[paso]}</span>;
}

export function BotonPaso({ paso, acciones, alAvanzar, desactivado = false }: { paso: number; acciones: string[]; alAvanzar: () => void; desactivado?: boolean }) {
  return (
    <button type="button" disabled={desactivado} onClick={alAvanzar} className="jz-boton jz-boton-chico jz-boton-cobalto w-full">
      {acciones[paso]} <ArrowRight size={16} aria-hidden />
    </button>
  );
}

export function Opciones<Id extends string>({ etiqueta, opciones, activa, alElegir }: { etiqueta: string; opciones: Record<Id, string>; activa: Id; alElegir: (id: Id) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-[0.75rem] font-bold text-slate-500">{etiqueta}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {(Object.keys(opciones) as Id[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={activa === id}
            onClick={() => alElegir(id)}
            className={`min-h-9 rounded-lg border px-2.5 text-[0.8rem] font-bold transition-colors ${activa === id ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]" : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"}`}
          >
            {opciones[id]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Cantidad({ valor, minimo = 0, maximo, nombre, alCambiar }: { valor: number; minimo?: number; maximo: number; nombre: string; alCambiar: (valor: number) => void }) {
  const boton = "grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-[#09090B] hover:border-slate-400 disabled:text-slate-300";
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      <button type="button" className={boton} disabled={valor <= minimo} onClick={() => alCambiar(valor - 1)} aria-label={`Quitar: ${nombre}`}>
        <Minus size={15} aria-hidden />
      </button>
      <output className="w-7 text-center text-[0.9rem] font-extrabold tabular-nums text-[#09090B]">{valor}</output>
      <button type="button" className={boton} disabled={valor >= maximo} onClick={() => alCambiar(valor + 1)} aria-label={`Agregar: ${nombre}`}>
        <Plus size={15} aria-hidden />
      </button>
    </span>
  );
}

export function Cuerpo({ titulo, subtitulo, estado, children }: { titulo: string; subtitulo: string; estado: ReactNode; children: ReactNode }) {
  return (
    <div className="grid content-start gap-3.5 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.95rem] font-extrabold text-[#09090B]">{titulo}</p>
          <p className="text-[0.78rem] text-slate-500">{subtitulo}</p>
        </div>
        {estado}
      </div>
      {children}
    </div>
  );
}
