import { useAutoAnimate } from "@formkit/auto-animate/react";
import { RotateCcw } from "lucide-react";
import { quetzales } from "../formato";
import { Contador } from "../piezas";
import { METODOS, type Pedido } from "./negocio";

const sumar = (pedidos: Pedido[]) => pedidos.reduce((total, pedido) => total + pedido.monto, 0);

export function PasoCaja({ pedidos, alRepetir }: { pedidos: Pedido[]; alRepetir: () => void }) {
  const [cobros] = useAutoAnimate<HTMLUListElement>();
  const confirmados = pedidos.filter((pedido) => pedido.confirmado);
  const pendientes = pedidos.filter((pedido) => !pedido.confirmado);

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-[0.84rem] font-bold text-slate-500">Caja de hoy</p>
        <p className="text-[2.6rem] font-extrabold leading-tight tracking-[-0.03em] text-[#059669]">
          <Contador valor={sumar(confirmados)} moneda />
        </p>
        <p className="text-[0.8rem] tabular-nums text-slate-500">
          {confirmados.length} confirmados · {quetzales(sumar(pendientes))} por confirmar
        </p>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {METODOS.map((metodo) => (
          <div key={metodo} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
            <dt className="text-[0.72rem] font-medium leading-tight text-slate-500">{metodo}</dt>
            <dd className="mt-1 text-[1.05rem] font-extrabold tracking-[-0.03em] text-[#09090B]">
              <Contador valor={sumar(confirmados.filter((pedido) => pedido.pago === metodo))} moneda />
            </dd>
          </div>
        ))}
      </dl>
      <ul ref={cobros} className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-4">
        {confirmados.slice(0, 3).map((pedido) => (
          <li key={pedido.id} className="flex justify-between gap-3 py-2.5 text-[0.84rem]">
            <span className="min-w-0 truncate text-slate-600">
              {pedido.cliente} · {pedido.pago}
            </span>
            <span className="font-bold tabular-nums text-[#09090B]">{quetzales(pedido.monto)}</span>
          </li>
        ))}
      </ul>
      <button type="button" onClick={alRepetir} className="jz-boton jz-boton-borde w-full">
        <RotateCcw size={16} aria-hidden /> Hacer otro pedido
      </button>
    </div>
  );
}
