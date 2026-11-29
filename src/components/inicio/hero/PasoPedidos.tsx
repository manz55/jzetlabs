import { useAutoAnimate } from "@formkit/auto-animate/react";
import { ArrowRight, Check } from "lucide-react";
import { quetzales } from "../formato";
import type { Pedido } from "./negocio";

export function PasoPedidos({ pedidos, alConfirmar, alSeguir }: { pedidos: Pedido[]; alConfirmar: (id: number) => void; alSeguir: () => void }) {
  const [lista] = useAutoAnimate<HTMLUListElement>();
  const pendientes = pedidos.filter((pedido) => !pedido.confirmado).length;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[1.05rem] font-extrabold text-[#09090B]">Pedidos de hoy</p>
        <p className="text-[0.8rem] font-bold tabular-nums text-slate-500">{pendientes} por confirmar</p>
      </div>
      <ul ref={lista} className="grid grid-cols-1 gap-2">
        {pedidos.slice(0, 4).map((pedido) => (
          <li key={pedido.id} className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-white p-3 transition-colors duration-300 ${pedido.confirmado ? "border-slate-200" : "border-[#1D4ED8]"}`}>
            <span className="min-w-0 flex-1 basis-40 leading-tight">
              <span className="block text-[0.9rem] font-bold text-[#09090B]">{pedido.cliente}</span>
              <span className="block text-[0.78rem] tabular-nums text-slate-500">
                {pedido.detalle} · {pedido.hora}
              </span>
            </span>
            <span className="text-[0.9rem] font-extrabold tabular-nums text-[#09090B]">{quetzales(pedido.monto)}</span>
            {pedido.confirmado ? (
              <span className="inline-flex min-h-10 w-[7.25rem] items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-[0.78rem] font-bold text-[#047857]">
                <Check size={14} aria-hidden /> Confirmado
              </span>
            ) : (
              <button type="button" onClick={() => alConfirmar(pedido.id)} aria-label={`Confirmar el pedido de ${pedido.cliente}`} className="inline-flex min-h-10 w-[7.25rem] flex-col items-center justify-center rounded-lg bg-[#09090B] leading-tight text-white hover:bg-zinc-700">
                <span className="text-[0.66rem] font-medium text-zinc-300">Pendiente</span>
                <span className="text-[0.8rem] font-bold">Confirmar</span>
              </button>
            )}
          </li>
        ))}
      </ul>
      <button type="button" onClick={alSeguir} className="jz-boton jz-boton-cobalto mt-1 w-full">
        Ver cómo queda su caja <ArrowRight size={17} aria-hidden />
      </button>
    </div>
  );
}
