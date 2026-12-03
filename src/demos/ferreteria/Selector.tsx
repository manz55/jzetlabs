import { ClipboardList, HardHat, Warehouse } from "lucide-react";

export const VISTAS = [
  { id: "catalogo", nombre: "Catálogo y Calculadora", corto: "Catálogo", hash: "", Icono: ClipboardList },
  { id: "contratistas", nombre: "Portal de Contratistas", corto: "Contratistas", hash: "#contratistas", Icono: HardHat },
  { id: "bodega", nombre: "Panel de Bodega y Mostrador", corto: "Bodega", hash: "#bodega", Icono: Warehouse },
] as const;

export type Vista = (typeof VISTAS)[number]["id"];

export const vistaDelHash = (): Vista => VISTAS.find((v) => v.hash && v.hash === location.hash)?.id ?? "catalogo";

type Contador = { total: number; detalle: string };

export default function Selector({ actual, contadores, ir }: { actual: Vista; contadores: Record<Vista, Contador>; ir: (v: Vista) => void }) {
  return (
    <nav className="flex justify-center border-b border-slate-200 bg-white px-3 py-2.5" aria-label="Vistas de la plataforma">
      <div className="flex w-full gap-1 rounded-full bg-slate-100 p-1.5 md:w-auto">
        {VISTAS.map(({ id, nombre, corto, Icono }) => {
          const { total, detalle } = contadores[id];
          return (
            <button
              key={id}
              type="button"
              aria-current={id === actual ? "page" : undefined}
              onClick={() => ir(id)}
              className={`relative flex min-h-11 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[0.72rem] font-bold leading-tight md:flex-none md:flex-row md:gap-2 md:px-5 md:text-[0.86rem] ${id === actual ? "bg-[#0F172A] text-white" : "text-slate-600 hover:text-[#0F172A]"}`}
            >
              <Icono size={16} strokeWidth={1.5} aria-hidden className="shrink-0" />
              <span className="max-w-full truncate md:hidden">{corto}</span>
              <span className="hidden md:inline">{nombre}</span>
              {total > 0 && (
                <span className="ik-num absolute -top-1 right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#C81E1E] px-1 text-[0.68rem] text-white md:static" aria-label={`${total} ${detalle}`}>
                  {total}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
