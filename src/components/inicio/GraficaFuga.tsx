import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { quetzales } from "./formato";

const MESES = 12;
const MES_EN_QUE_ARRANCA = 2;
const ROJO = "#dc2626";
const AZUL = "#1d4ed8";

const compacto = (monto: number) => (monto >= 1000000 ? `Q${(monto / 1000000).toFixed(1)}M` : monto >= 1000 ? `Q${Math.round(monto / 1000)}k` : quetzales(monto));

export function GraficaFuga({ perdidaMensual }: { perdidaMensual: number }) {
  const [mesEncima, setMesEncima] = useState<number | null>(null);
  const meses = Array.from({ length: MESES }, (_, i) => {
    const mes = i + 1;
    return { mes, aMano: perdidaMensual * mes, conSistema: perdidaMensual * Math.max(0, mes - MES_EN_QUE_ARRANCA + 1) };
  });
  const tope = Math.max(meses[MESES - 1].aMano, 1);
  const lineas = [1, 0.5, 0];
  const detalle = mesEncima === null ? meses[MESES - 1] : meses[mesEncima - 1];

  return (
    <figure className="min-w-0">
      <figcaption className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <span>
          <span className="block font-bold text-[#09090B]">Mes a mes, acumulado</span>
          <span className="block text-[0.84rem] text-slate-500">Su sistema empieza a trabajar desde el mes {MES_EN_QUE_ARRANCA}.</span>
        </span>
        <span className="flex flex-wrap gap-x-5 gap-y-1 text-[0.8rem] font-semibold text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-4 rounded-sm" style={{ background: ROJO }} /> Sigue perdiendo a mano
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-4 rounded-sm" style={{ background: AZUL }} /> Deja de perder con su sistema
          </span>
        </span>
      </figcaption>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-3 text-[0.8rem] sm:max-w-md" aria-live="polite">
        <p className="col-span-2 font-bold text-[#09090B]">Mes {detalle.mes}</p>
        <p className="text-slate-500">
          A mano
          <span className="block text-[1.05rem] font-extrabold tabular-nums text-[#09090B]">{quetzales(detalle.aMano)}</span>
        </p>
        <p className="text-slate-500">
          Con su sistema
          <span className="block text-[1.05rem] font-extrabold tabular-nums text-[#09090B]">{quetzales(detalle.conSistema)}</span>
        </p>
      </div>

      <div className="relative mt-5 h-56 pl-12 sm:h-64">
        {lineas.map((fraccion) => (
          <div key={fraccion} aria-hidden className="absolute inset-x-0 flex items-center" style={{ bottom: `calc(${fraccion * 100}% - 0.5px)` }}>
            <span className="w-12 pr-2 text-right text-[0.7rem] tabular-nums text-slate-400">{compacto(tope * fraccion)}</span>
            <span className={`flex-1 border-t ${fraccion === 0 ? "border-slate-300" : "border-dashed border-slate-200"}`} />
          </div>
        ))}

        <div className="relative grid h-full grid-cols-12 gap-1 sm:gap-2" onMouseLeave={() => setMesEncima(null)}>
          {meses.map(({ mes, aMano, conSistema }) => {
            const resaltado = mesEncima === null || mesEncima === mes;
            return (
              <button
                key={mes}
                type="button"
                onMouseEnter={() => setMesEncima(mes)}
                onFocus={() => setMesEncima(mes)}
                onClick={() => setMesEncima(mes)}
                aria-label={`Mes ${mes}: a mano ${quetzales(aMano)}, con su sistema ${quetzales(conSistema)}`}
                className="group relative flex h-full min-w-0 items-end justify-center gap-[2px] rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                <span aria-hidden className={`absolute inset-0 rounded-md transition-colors ${mesEncima === mes ? "bg-slate-100" : ""}`} />
                <motion.span
                  aria-hidden
                  className="relative w-full max-w-3.5 rounded-t-[4px]"
                  style={{ background: ROJO }}
                  initial={false}
                  animate={{ height: `${(aMano / tope) * 100}%`, opacity: resaltado ? 1 : 0.35 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22, delay: mes * 0.012 }}
                />
                <motion.span
                  aria-hidden
                  className="relative w-full max-w-3.5 rounded-t-[4px]"
                  style={{ background: AZUL }}
                  initial={false}
                  animate={{ height: `${(conSistema / tope) * 100}%`, opacity: resaltado ? 1 : 0.35 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22, delay: 0.05 + mes * 0.012 }}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div aria-hidden className="mt-2 grid grid-cols-12 gap-1 pl-12 text-center text-[0.68rem] tabular-nums text-slate-400 sm:gap-2">
        {meses.map(({ mes }) => (
          <span key={mes} className={mesEncima === mes ? "font-bold text-[#09090B]" : ""}>
            <span className="lg:hidden">{mes}</span>
            <span className="hidden lg:inline">Mes {mes}</span>
          </span>
        ))}
      </div>

      <AnimatePresence>
        {perdidaMensual === 0 && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 text-[0.84rem] text-slate-500">
            Escriba su ticket promedio para ver la gráfica.
          </motion.p>
        )}
      </AnimatePresence>
    </figure>
  );
}
