import { Newspaper, PenLine } from "lucide-react";

export type Espacio = "edicion" | "redaccion";

const ESPACIOS = [
  { id: "edicion", nombre: "Edición del Día", Icono: Newspaper, detalle: "notas activas" },
  { id: "redaccion", nombre: "Sala de Redacción", Icono: PenLine, detalle: "alertas de última hora" },
] as const;

export default function Selector({ actual, contadores, ir }: { actual: Espacio; contadores: Record<Espacio, number>; ir: (e: Espacio) => void }) {
  return (
    <nav className="flex justify-center border-b border-zinc-200 bg-white px-3 py-2.5" aria-label="Vistas del diario">
      <div className="flex w-full gap-1 rounded-full bg-zinc-100 p-1.5 sm:w-auto">
        {ESPACIOS.map(({ id, nombre, Icono, detalle }) => (
          <button
            key={id}
            type="button"
            aria-current={id === actual ? "page" : undefined}
            onClick={() => ir(id)}
            className={`flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 text-[0.76rem] font-bold leading-tight sm:flex-none sm:gap-2 sm:px-5 sm:text-[0.86rem] ${id === actual ? "bg-zinc-950 text-white" : "text-zinc-600 hover:text-zinc-950"}`}
          >
            <Icono size={16} strokeWidth={1.5} aria-hidden className="hidden shrink-0 min-[400px]:block" />
            <span className="truncate">{nombre}</span>
            <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-red-600 px-1 text-[0.68rem] tabular-nums text-white" aria-label={`${contadores[id]} ${detalle}`}>
              {contadores[id]}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
