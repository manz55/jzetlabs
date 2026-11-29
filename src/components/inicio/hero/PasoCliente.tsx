import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { quetzales } from "../formato";
import { CATALOGO, HORAS, type ArticuloId, type Hora } from "./negocio";

export function PasoCliente({ alPedir }: { alPedir: (articulo: ArticuloId, hora: Hora) => void }) {
  const [articulo, setArticulo] = useState<ArticuloId>("corte");
  const [hora, setHora] = useState<Hora>("14:30");
  const elegido = CATALOGO.find((item) => item.id === articulo) ?? CATALOGO[0];

  return (
    <div className="mx-auto w-full max-w-[20rem] rounded-[2rem] border-[6px] border-[#09090B] bg-white p-4">
      <span aria-hidden className="mx-auto mb-3 block h-1.5 w-16 rounded-full bg-slate-200" />
      <p className="text-[1.05rem] font-extrabold text-[#09090B]">Su negocio</p>
      <p className="text-[0.78rem] text-slate-500">El cliente elige desde su teléfono</p>

      <div role="group" aria-label="Servicio o producto" className="mt-3 grid gap-1.5">
        {CATALOGO.map(({ id, nombre, nota, monto, Icono }) => (
          <button
            key={id}
            type="button"
            aria-pressed={articulo === id}
            onClick={() => setArticulo(id)}
            className={`flex min-h-14 items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors ${articulo === id ? "border-[#1D4ED8] bg-blue-50" : "border-slate-200 bg-white hover:border-slate-400"}`}
          >
            <Icono size={18} aria-hidden className={`shrink-0 ${articulo === id ? "text-[#1D4ED8]" : "text-slate-400"}`} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[0.85rem] font-bold text-[#09090B]">{nombre}</span>
              <span className="block text-[0.73rem] text-slate-500">{nota}</span>
            </span>
            <span className="text-[0.85rem] font-extrabold tabular-nums text-[#09090B]">{quetzales(monto)}</span>
          </button>
        ))}
      </div>

      <div role="group" aria-label="Hora" className="mt-3 grid grid-cols-3 gap-1.5">
        {HORAS.map((opcion) => (
          <button
            key={opcion}
            type="button"
            aria-pressed={hora === opcion}
            onClick={() => setHora(opcion)}
            className={`min-h-10 rounded-lg border text-[0.85rem] font-bold tabular-nums transition-colors ${hora === opcion ? "border-[#09090B] bg-[#09090B] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"}`}
          >
            {opcion}
          </button>
        ))}
      </div>

      <button type="button" onClick={() => alPedir(articulo, hora)} className="jz-boton jz-boton-cobalto mt-3 w-full">
        Pedir por {quetzales(elegido.monto)} <ArrowRight size={17} aria-hidden />
      </button>
    </div>
  );
}
