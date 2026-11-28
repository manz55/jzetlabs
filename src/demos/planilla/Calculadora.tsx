import { useState } from "react";
import { Building2, Minus, Plus, Wallet } from "lucide-react";
import { MAXIMO_HORAS_MES, calcularMes, calcularQuincena, qz } from "./datos";

const SALARIOS_RAPIDOS = [4500, 6800, 9500, 15000];

const leerNumero = (texto: string, maximo: number) => Math.min(maximo, Math.max(0, Number(texto) || 0));

function Fila({ concepto, monto, signo = "", tono = "text-[#0F172A]" }: { concepto: string; monto: number; signo?: string; tono?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="min-w-0 text-sm text-slate-600">{concepto}</dt>
      <dd className={`whitespace-nowrap text-[0.95rem] font-bold tabular-nums ${tono}`}>
        {signo && <span aria-hidden>{signo} </span>}
        {qz(monto)}
      </dd>
    </div>
  );
}

export function Calculadora() {
  const [salarioTexto, setSalarioTexto] = useState("6800");
  const [horasTexto, setHorasTexto] = useState("8");
  const salario = leerNumero(salarioTexto, 500_000);
  const horas = leerNumero(horasTexto, MAXIMO_HORAS_MES);
  const mes = calcularMes(salario, horas);
  const quincena = calcularQuincena(salario, horas / 2);

  const ajustarHoras = (paso: number) => setHorasTexto(String(leerNumero(String(horas + paso), MAXIMO_HORAS_MES)));

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={(e) => e.preventDefault()} className="cn-tarjeta min-w-0 p-6 lg:col-span-4">
        <h3 className="text-lg font-extrabold">Datos del colaborador</h3>

        <label htmlFor="calc-salario" className="cn-etiqueta mt-5">
          Salario Base mensual (Q)
        </label>
        <input
          id="calc-salario"
          type="number"
          inputMode="decimal"
          min={0}
          step={50}
          value={salarioTexto}
          onChange={(e) => setSalarioTexto(e.target.value)}
          className="cn-campo text-lg tabular-nums"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {SALARIOS_RAPIDOS.map((s) => (
            <button key={s} type="button" aria-pressed={salario === s} onClick={() => setSalarioTexto(String(s))} className="cn-pildora tabular-nums">
              Q{s.toLocaleString("en-US")}
            </button>
          ))}
        </div>

        <label htmlFor="calc-horas" className="cn-etiqueta mt-6">
          Horas extras en el mes
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={() => ajustarHoras(-1)} disabled={horas <= 0} aria-label="Quitar una hora extra" className="cn-boton cn-borde shrink-0 px-3">
            <Minus size={16} aria-hidden />
          </button>
          <input
            id="calc-horas"
            type="number"
            inputMode="decimal"
            min={0}
            max={MAXIMO_HORAS_MES}
            step={0.5}
            value={horasTexto}
            onChange={(e) => setHorasTexto(e.target.value)}
            onBlur={() => setHorasTexto(String(horas))}
            className="cn-campo text-center text-lg tabular-nums"
          />
          <button type="button" onClick={() => ajustarHoras(1)} disabled={horas >= MAXIMO_HORAS_MES} aria-label="Agregar una hora extra" className="cn-boton cn-borde shrink-0 px-3">
            <Plus size={16} aria-hidden />
          </button>
        </div>
        <p className="mt-3 text-[0.8rem] leading-relaxed text-slate-500">
          Cada hora extra se paga a {qz((salario / 240) * 1.5)}: el salario entre 30 días y 8 horas, con 50% de recargo. Máximo {MAXIMO_HORAS_MES} horas.
        </p>
      </form>

      <div className="cn-tarjeta flex min-w-0 flex-col overflow-hidden lg:col-span-4" aria-live="polite">
        <div className="p-6 pb-2">
          <h3 className="flex items-center gap-2 text-lg font-extrabold">
            <Wallet size={18} aria-hidden className="text-[#0F766E]" />
            Lo que recibe el colaborador
          </h3>
          <dl className="mt-3 divide-y divide-slate-100">
            <Fila concepto="Salario base" monto={mes.salario} />
            <Fila concepto="Bonificación Incentivo" monto={mes.bonificacion} signo="+" tono="text-[#0F766E]" />
            <Fila concepto={`Pago horas extras (${horas})`} monto={mes.extra} signo="+" tono="text-[#0F766E]" />
            <Fila concepto="Descuento IGSS laboral (4.83%)" monto={mes.igss} signo="−" tono="text-rose-700" />
          </dl>
        </div>
        <div className="mt-auto bg-[#0F766E] p-6 text-white">
          <p className="text-sm font-semibold text-teal-50">Líquido a recibir al mes</p>
          <p className="mt-1 break-words text-[2.1rem] font-extrabold leading-none tabular-nums">{qz(mes.liquido)}</p>
          <p className="mt-2 text-[0.82rem] text-teal-50 tabular-nums">
            Cerca de {qz(quincena.liquido)} por quincena. Sin ISR ni descuentos propios de la empresa.
          </p>
        </div>
      </div>

      <div className="cn-tarjeta flex min-w-0 flex-col overflow-hidden lg:col-span-4" aria-live="polite">
        <div className="p-6 pb-2">
          <h3 className="flex items-center gap-2 text-lg font-extrabold">
            <Building2 size={18} aria-hidden className="text-[#1E3A8A]" />
            Lo que aporta la empresa
          </h3>
          <dl className="mt-3 divide-y divide-slate-100">
            <Fila concepto="IGSS patronal (10.67%)" monto={mes.igssPatronal} />
            <Fila concepto="IRTRA (1%)" monto={mes.irtra} />
            <Fila concepto="INTECAP (1%)" monto={mes.intecap} />
            <Fila concepto="Provisión mensual de Aguinaldo" monto={mes.aguinaldo} />
            <Fila concepto="Provisión mensual de Bono 14" monto={mes.bono14} />
          </dl>
        </div>
        <div className="mt-auto bg-[#1E3A8A] p-6 text-white">
          <p className="text-sm font-semibold text-blue-100">Costo mensual para la empresa</p>
          <p className="mt-1 break-words text-[2.1rem] font-extrabold leading-none tabular-nums">{qz(mes.costoTotal)}</p>
          <p className="mt-2 text-[0.82rem] text-blue-100">Salario, extras, bonificación, cuotas y provisiones.</p>
        </div>
      </div>
    </div>
  );
}
