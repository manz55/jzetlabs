import { useState, type FormEvent } from "react";
import { CheckCircle2, Download } from "lucide-react";
import {
  AREAS,
  BANCOS,
  NOMBRE_BANCO,
  PERIODO,
  archivoDeDispersion,
  calcularQuincena,
  fechaCorta,
  qz,
  sumar,
  type Area,
  type Banco,
  type Colaborador,
} from "./datos";
import type { Planilla } from "./estado";
import { Dialogo } from "./Piezas";

type Props = { planilla: Planilla; alCerrar: () => void };

const liquidoDe = (c: Colaborador) => calcularQuincena(c.salario, c.horasExtra).liquido;

export function DialogoQuincena({ planilla, alCerrar }: Props) {
  const pendientes = planilla.colaboradores.filter((c) => !c.pagadaEl);
  const cuentas = pendientes.map((c) => calcularQuincena(c.salario, c.horasExtra));
  const [dispersada, setDispersada] = useState(0);

  if (dispersada > 0 || pendientes.length === 0) {
    return (
      <Dialogo titulo="Quincena dispersada" detalle={PERIODO.nombre} alCerrar={alCerrar} ancho="28rem">
        <div role="status" className="text-center">
          <CheckCircle2 size={44} aria-hidden className="mx-auto text-[#0F766E]" />
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {dispersada > 0
              ? `${dispersada} ${dispersada === 1 ? "pago quedó marcado" : "pagos quedaron marcados"} como Pagada. Las boletas ya están en el Portal Colaborador.`
              : "No quedan pagos pendientes en este período. Las boletas ya están en el Portal Colaborador."}
          </p>
          <button type="button" onClick={alCerrar} className="cn-boton cn-primario mt-5 w-full">
            Volver al panel
          </button>
        </div>
      </Dialogo>
    );
  }

  return (
    <Dialogo titulo="Procesar quincena actual" detalle={`${PERIODO.rango} · pago el ${fechaCorta(PERIODO.pago)}`} alCerrar={alCerrar} ancho="32rem">
      <dl className="divide-y divide-slate-100 border-y border-slate-200 text-sm tabular-nums">
        {[
          ["Salarios base", qz(sumar(cuentas.map((q) => q.base)))],
          ["Bonificación Incentivo", `+ ${qz(sumar(cuentas.map((q) => q.bonificacion)))}`],
          ["Horas extras", `+ ${qz(sumar(cuentas.map((q) => q.extra)))}`],
          ["IGSS laboral", `− ${qz(sumar(cuentas.map((q) => q.igss)))}`],
        ].map(([concepto, monto]) => (
          <div key={concepto} className="flex justify-between gap-4 py-2.5">
            <dt className="text-slate-600">{concepto}</dt>
            <dd className="whitespace-nowrap font-bold">{monto}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 py-3 text-base">
          <dt className="font-extrabold">Líquido a dispersar</dt>
          <dd className="whitespace-nowrap font-extrabold text-[#0F766E]">{qz(sumar(cuentas.map((q) => q.liquido)))}</dd>
        </div>
      </dl>
      <ul className="mt-4 grid grid-cols-3 gap-2">
        {BANCOS.map((banco) => {
          const delBanco = pendientes.filter((c) => c.banco === banco);
          return (
            <li key={banco} className="min-w-0 rounded-xl bg-[#F1F5F9] p-3 tabular-nums">
              <p className="text-xs font-bold text-[#1E3A8A]">
                {banco} · {delBanco.length}
              </p>
              <p className="mt-1 break-words text-[0.82rem] font-extrabold">{qz(sumar(delBanco.map(liquidoDe)))}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[0.82rem] leading-relaxed text-slate-500">
        Confirme cuando el banco haya aplicado los pagos. Las horas extras quedan bloqueadas y cada boleta pasa al portal.
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-2.5">
        <button type="button" onClick={alCerrar} className="cn-boton cn-borde">
          Seguir revisando
        </button>
        <button
          type="button"
          onClick={() => {
            setDispersada(pendientes.length);
            planilla.dispersar(pendientes.map((c) => c.id));
          }}
          className="cn-boton cn-primario"
        >
          Marcar quincena como dispersada
        </button>
      </div>
    </Dialogo>
  );
}

export function DialogoDispersion({ planilla, alCerrar }: Props) {
  const [banco, setBanco] = useState<Banco>("BI");
  const [descargados, setDescargados] = useState<Banco[]>([]);
  const delBanco = planilla.colaboradores.filter((c) => c.banco === banco);
  const pendientes = delBanco.filter((c) => !c.pagadaEl);
  const archivo = archivoDeDispersion(banco, pendientes);

  function descargar() {
    const url = URL.createObjectURL(new Blob([`﻿${archivo.contenido}`], { type: "text/csv;charset=utf-8" }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = archivo.nombre;
    enlace.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDescargados((d) => [...d, banco]);
  }

  return (
    <Dialogo titulo="Generar archivo ACH" detalle={`Un archivo por banco con los pagos pendientes · ${PERIODO.nombre}`} alCerrar={alCerrar} ancho="34rem">
      <div className="flex flex-wrap gap-2">
        {BANCOS.map((b) => (
          <button key={b} type="button" aria-pressed={banco === b} onClick={() => setBanco(b)} className="cn-pildora">
            {b}
            <span className="tabular-nums opacity-70">{planilla.colaboradores.filter((c) => c.banco === b && !c.pagadaEl).length}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm font-bold">{NOMBRE_BANCO[banco]}</p>
      {pendientes.length === 0 ? (
        <p role="status" className="mt-2 rounded-xl bg-[#F1F5F9] p-4 text-sm text-slate-600">
          {delBanco.length === 0 ? "No hay colaboradores con cuenta en este banco." : "Los pagos de este banco ya están marcados como dispersados."}
        </p>
      ) : (
        <>
          <ul className="mt-2 max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200">
            {pendientes.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="min-w-0">
                  <span className="block truncate font-bold">{c.nombre}</span>
                  <span className="block text-xs text-slate-500 tabular-nums">Cuenta {c.cuenta}</span>
                </span>
                <span className="whitespace-nowrap font-extrabold tabular-nums">{qz(liquidoDe(c))}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between gap-3 text-sm font-extrabold tabular-nums">
            <span>
              {pendientes.length} {pendientes.length === 1 ? "pago" : "pagos"}
            </span>
            <span>{qz(sumar(pendientes.map(liquidoDe)))}</span>
          </div>
          <p className="mt-2 break-all text-xs text-slate-500">{archivo.nombre}</p>
          <div className="mt-4 flex flex-wrap justify-end gap-2.5">
            <button type="button" onClick={() => planilla.dispersar(pendientes.map((c) => c.id))} disabled={!descargados.includes(banco)} className="cn-boton cn-borde">
              Marcar lote {banco} como pagado
            </button>
            <button type="button" onClick={descargar} className="cn-boton cn-marino">
              <Download size={16} aria-hidden />
              Descargar archivo {banco}
            </button>
          </div>
        </>
      )}
    </Dialogo>
  );
}

export function DialogoNuevoColaborador({ planilla, alCerrar }: Props) {
  const [nombre, setNombre] = useState("");
  const [puesto, setPuesto] = useState("");
  const [area, setArea] = useState<Area>("Administración");
  const [banco, setBanco] = useState<Banco>("BI");
  const [cuenta, setCuenta] = useState("");
  const [salario, setSalario] = useState("");
  const [registrado, setRegistrado] = useState<Colaborador | null>(null);
  const monto = Number(salario);

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!nombre.trim() || !puesto.trim() || !cuenta.trim() || !(monto > 0)) return;
    setRegistrado(
      planilla.registrar({ nombre: nombre.trim(), puesto: puesto.trim(), area, banco, cuenta: cuenta.trim(), salario: monto }),
    );
  }

  return (
    <Dialogo titulo="Registrar nuevo colaborador" detalle={`Entra a la ${PERIODO.nombre}.`} alCerrar={alCerrar} ancho="34rem">
      {registrado ? (
        <div role="status" className="text-center">
          <CheckCircle2 size={44} aria-hidden className="mx-auto text-[#0F766E]" />
          <p className="mt-3 text-lg font-extrabold">{registrado.nombre} ya está en la nómina</p>
          <p className="mt-2 text-sm text-slate-600 tabular-nums">
            Líquido de esta quincena: {qz(liquidoDe(registrado))} · {registrado.banco}
          </p>
          <button type="button" onClick={alCerrar} className="cn-boton cn-primario mt-5 w-full">
            Volver al panel
          </button>
        </div>
      ) : (
        <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="alta-nombre" className="cn-etiqueta">
              Nombre completo
            </label>
            <input id="alta-nombre" required pattern=".*\S.*" value={nombre} onChange={(e) => setNombre(e.target.value)} className="cn-campo" />
          </div>
          <div>
            <label htmlFor="alta-puesto" className="cn-etiqueta">
              Puesto
            </label>
            <input id="alta-puesto" required pattern=".*\S.*" value={puesto} onChange={(e) => setPuesto(e.target.value)} className="cn-campo" />
          </div>
          <div>
            <label htmlFor="alta-area" className="cn-etiqueta">
              Área
            </label>
            <select id="alta-area" value={area} onChange={(e) => setArea(e.target.value as Area)} className="cn-campo">
              {AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="alta-banco" className="cn-etiqueta">
              Banco
            </label>
            <select id="alta-banco" value={banco} onChange={(e) => setBanco(e.target.value as Banco)} className="cn-campo">
              {BANCOS.map((b) => (
                <option key={b} value={b}>
                  {NOMBRE_BANCO[b]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="alta-cuenta" className="cn-etiqueta">
              Número de cuenta
            </label>
            <input
              id="alta-cuenta"
              required
              inputMode="numeric"
              pattern="[0-9][0-9 \-]{5,19}"
              value={cuenta}
              onChange={(e) => setCuenta(e.target.value)}
              className="cn-campo tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="alta-salario" className="cn-etiqueta">
              Salario base mensual (Q)
            </label>
            <input
              id="alta-salario"
              type="number"
              inputMode="decimal"
              required
              min={1}
              step="0.01"
              value={salario}
              onChange={(e) => setSalario(e.target.value)}
              className="cn-campo tabular-nums"
            />
          </div>
          <button type="submit" className="cn-boton cn-primario sm:col-span-2">
            Agregar a la nómina
          </button>
        </form>
      )}
    </Dialogo>
  );
}
