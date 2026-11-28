import { useState } from "react";
import { Banknote, CalendarClock, CheckCircle2, FileDown, Inbox, Play, RotateCcw, ShieldCheck, UserPlus, Users, X } from "lucide-react";
import {
  AREAS,
  MAXIMO_HORAS_QUINCENA,
  PERIODO,
  aporteIgssDelMes,
  calcularQuincena,
  fechaCorta,
  qz,
  sumar,
  ultimoDiaDeVacaciones,
  type Area,
  type Colaborador,
  type Solicitud,
} from "./datos";
import { DialogoDispersion, DialogoNuevoColaborador, DialogoQuincena } from "./DialogosPlanilla";
import type { Planilla } from "./estado";

type Filtro = "Todos" | Area;
type Accion = "procesar" | "archivo" | "registrar" | null;

function EstadoPago({ colaborador }: { colaborador: Colaborador }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[0.7rem] font-bold ${
        colaborador.pagadaEl ? "bg-[#0F766E]/10 text-[#0F766E]" : "bg-amber-100 text-amber-800"
      }`}
    >
      {colaborador.pagadaEl ? "Pagada" : "Lista para pago"}
    </span>
  );
}

function HorasExtra({ colaborador, alCambiar }: { colaborador: Colaborador; alCambiar: (horas: number) => void }) {
  const [borrador, setBorrador] = useState<string | null>(null);
  return (
    <input
      type="number"
      inputMode="decimal"
      min={0}
      max={MAXIMO_HORAS_QUINCENA}
      step={0.5}
      aria-label={`Horas extras de ${colaborador.nombre}`}
      title={colaborador.pagadaEl ? "Quincena pagada" : undefined}
      disabled={Boolean(colaborador.pagadaEl)}
      value={borrador ?? String(colaborador.horasExtra)}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        setBorrador(e.target.value);
        alCambiar(Number(e.target.value));
      }}
      onBlur={() => setBorrador(null)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className="h-8 w-16 rounded-lg border border-slate-300 bg-white px-2 text-center text-[0.85rem] font-bold tabular-nums disabled:border-transparent disabled:bg-transparent disabled:text-slate-500"
    />
  );
}

function Nomina({ planilla, alDispersar }: { planilla: Planilla; alDispersar: () => void }) {
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const visibles = planilla.colaboradores.filter((c) => filtro === "Todos" || c.area === filtro);
  const filas = visibles.map((c) => ({ c, ...calcularQuincena(c.salario, c.horasExtra) }));
  const pendientes = planilla.colaboradores.filter((c) => !c.pagadaEl).length;

  return (
    <section aria-labelledby="titulo-nomina" className="cn-tarjeta min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <div>
          <h2 id="titulo-nomina" className="text-lg font-extrabold">
            Nómina Activa del Período
          </h2>
          <p className="text-[0.82rem] text-slate-500">
            {PERIODO.rango} · pago el {fechaCorta(PERIODO.pago)}
          </p>
        </div>
        <button type="button" onClick={alDispersar} disabled={pendientes === 0} className="cn-boton cn-primario">
          <CheckCircle2 size={16} aria-hidden />
          {pendientes === 0 ? "Quincena dispersada" : "Marcar quincena como dispersada"}
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto border-y border-slate-200 bg-[#F1F5F9]/60 px-5 py-3 sm:px-6">
        {(["Todos", ...AREAS] as const).map((area) => (
          <button key={area} type="button" aria-pressed={filtro === area} onClick={() => setFiltro(area)} className="cn-pildora">
            {area}
            <span className="tabular-nums opacity-70">
              {area === "Todos" ? planilla.colaboradores.length : planilla.colaboradores.filter((c) => c.area === area).length}
            </span>
          </button>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-[0.82rem] tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 text-[0.68rem] uppercase tracking-wide text-slate-500">
              <th scope="col" className="py-3 pr-2 pl-6 text-left font-bold">Colaborador y puesto</th>
              <th scope="col" className="px-2 py-3 text-left font-bold">Banco</th>
              <th scope="col" className="px-2 py-3 text-right font-bold">Salario base</th>
              <th scope="col" className="px-2 py-3 text-right font-bold">Bonif.</th>
              <th scope="col" className="px-2 py-3 text-center font-bold">Horas extra</th>
              <th scope="col" className="px-2 py-3 text-right font-bold">Deducc.</th>
              <th scope="col" className="px-2 py-3 text-right font-bold">Líquido</th>
              <th scope="col" className="py-3 pr-6 pl-2 text-left font-bold">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filas.map(({ c, base, bonificacion, extra, igss, liquido }) => (
              <tr key={c.id} className="hover:bg-[#F1F5F9]/50">
                <th scope="row" className="min-w-40 py-1.5 pr-2 pl-6 text-left">
                  <span className="block font-bold leading-snug">{c.nombre}</span>
                  <span className="block text-[0.72rem] font-medium leading-snug text-slate-500">{c.puesto}</span>
                </th>
                <td className="px-2 py-1.5 font-bold text-[#1E3A8A]">{c.banco}</td>
                <td className="whitespace-nowrap px-2 py-1.5 text-right">
                  {qz(base)}
                  <span className="block text-[0.68rem] text-slate-400">de {qz(c.salario)}</span>
                </td>
                <td className="whitespace-nowrap px-2 py-1.5 text-right">{qz(bonificacion)}</td>
                <td className="px-2 py-1.5 text-center">
                  <HorasExtra colaborador={c} alCambiar={(h) => planilla.cambiarHoras(c.id, h)} />
                  <span className="block whitespace-nowrap text-[0.68rem] leading-tight text-slate-500">+ {qz(extra)}</span>
                </td>
                <td className="whitespace-nowrap px-2 py-1.5 text-right text-rose-700">− {qz(igss)}</td>
                <td className="whitespace-nowrap px-2 py-1.5 text-right text-[0.9rem] font-extrabold">{qz(liquido)}</td>
                <td className="py-1.5 pr-6 pl-2">
                  <EstadoPago colaborador={c} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-slate-100 md:hidden">
        {filas.map(({ c, base, bonificacion, extra, igss, liquido }) => (
          <li key={c.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold">{c.nombre}</p>
                <p className="text-xs text-slate-500">
                  {c.puesto} · {c.banco}
                </p>
              </div>
              <EstadoPago colaborador={c} />
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-xs tabular-nums">
              {[
                ["Salario base", qz(base)],
                ["Bonificación", qz(bonificacion)],
                ["Deducciones", `− ${qz(igss)}`],
              ].map(([etiqueta, valor]) => (
                <div key={etiqueta} className="min-w-0">
                  <dt className="text-slate-500">{etiqueta}</dt>
                  <dd className="font-bold">{valor}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                <HorasExtra colaborador={c} alCambiar={(h) => planilla.cambiarHoras(c.id, h)} />
                <span>h extra · + {qz(extra)}</span>
              </div>
              <p className="text-base font-extrabold tabular-nums">{qz(liquido)}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#F1F5F9] px-5 py-3.5 text-sm sm:px-6">
        <p className="font-bold text-slate-600">
          {filtro === "Todos" ? "Toda la planilla" : filtro} · {filas.length} {filas.length === 1 ? "colaborador" : "colaboradores"}
        </p>
        <p className="font-extrabold tabular-nums">Líquido: {qz(sumar(filas.map((f) => f.liquido)))}</p>
      </div>
    </section>
  );
}

function Bandeja({ planilla }: { planilla: Planilla }) {
  const [pestana, setPestana] = useState<"pendientes" | "resueltas">("pendientes");
  const pendientes = planilla.solicitudes.filter((s) => s.estado === "pendiente");
  const resueltas = planilla.solicitudes.filter((s) => s.estado !== "pendiente");
  const lista = pestana === "pendientes" ? pendientes : resueltas;

  const detalle = (s: Solicitud) =>
    s.tipo === "vacaciones"
      ? `${s.dias} ${s.dias === 1 ? "día hábil" : "días hábiles"} · ${fechaCorta(s.desde)} al ${fechaCorta(ultimoDiaDeVacaciones(s.desde, s.dias))}`
      : `Dirigida a: ${s.dirigida}`;

  return (
    <section aria-labelledby="titulo-bandeja" className="cn-tarjeta flex flex-col overflow-hidden xl:max-h-[calc(100dvh-6.5rem)]">
      <div className="border-b border-slate-200 p-5">
        <h2 id="titulo-bandeja" className="flex items-center gap-2 text-lg font-extrabold">
          <Inbox size={18} aria-hidden className="text-[#1E3A8A]" />
          Bandeja de Solicitudes RR.HH.
        </h2>
        <div className="mt-3 flex gap-2">
          <button type="button" aria-pressed={pestana === "pendientes"} onClick={() => setPestana("pendientes")} className="cn-pildora">
            Pendientes <span className="tabular-nums opacity-70">{pendientes.length}</span>
          </button>
          <button type="button" aria-pressed={pestana === "resueltas"} onClick={() => setPestana("resueltas")} className="cn-pildora">
            Resueltas <span className="tabular-nums opacity-70">{resueltas.length}</span>
          </button>
        </div>
      </div>

      {lista.length === 0 ? (
        <p className="p-6 text-center text-sm text-slate-500">
          {pestana === "pendientes" ? "No hay solicitudes por revisar." : "Todavía no hay solicitudes resueltas."}
        </p>
      ) : (
        <ul className="min-h-0 divide-y divide-slate-100 overflow-y-auto">
          {lista.map((s) => {
            const colaborador = planilla.colaboradores.find((c) => c.id === s.colaboradorId);
            if (!colaborador) return null;
            const sinSaldo = s.tipo === "vacaciones" && s.estado === "pendiente" && s.dias > colaborador.vacaciones;
            return (
              <li key={s.id} className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md px-2 py-1 text-[0.68rem] font-bold uppercase tracking-wide ${
                      s.tipo === "vacaciones" ? "bg-[#0F766E]/10 text-[#0F766E]" : "bg-[#1E3A8A]/10 text-[#1E3A8A]"
                    }`}
                  >
                    {s.tipo === "vacaciones" ? "Vacaciones" : "Constancia"}
                  </span>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {s.id} · {fechaCorta(s.creada)}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-bold">{colaborador.nombre}</p>
                <p className="mt-0.5 text-[0.82rem] text-slate-600 tabular-nums">{detalle(s)}</p>
                {s.tipo === "vacaciones" && (
                  <p className={`mt-1 text-xs font-bold tabular-nums ${sinSaldo ? "text-rose-700" : "text-slate-500"}`}>
                    Disponibles hoy: {colaborador.vacaciones} {colaborador.vacaciones === 1 ? "día" : "días"}
                  </p>
                )}
                {s.estado === "pendiente" ? (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={sinSaldo}
                      onClick={() => planilla.resolver(s.id, "aprobada")}
                      aria-label={`Aprobar ${s.id} de ${colaborador.nombre}`}
                      className="cn-boton cn-primario"
                    >
                      <CheckCircle2 size={15} aria-hidden />
                      Aprobar
                    </button>
                    <button
                      type="button"
                      onClick={() => planilla.resolver(s.id, "rechazada")}
                      aria-label={`Rechazar ${s.id} de ${colaborador.nombre}`}
                      className="cn-boton cn-borde"
                    >
                      <X size={15} aria-hidden />
                      Rechazar
                    </button>
                  </div>
                ) : (
                  <p className={`mt-2 text-xs font-bold ${s.estado === "aprobada" ? "text-[#0F766E]" : "text-rose-700"}`}>
                    {s.estado === "aprobada" ? "Aprobada" : "Rechazada"} el {fechaCorta(s.resuelta ?? s.creada)}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function PanelPlanilla({ planilla }: { planilla: Planilla }) {
  const [accion, setAccion] = useState<Accion>(null);
  const { colaboradores } = planilla;
  const quincena = colaboradores.map((c) => ({ ...calcularQuincena(c.salario, c.horasExtra), pagada: Boolean(c.pagadaEl) }));
  const total = sumar(quincena.map((q) => q.liquido));
  const porPagar = sumar(quincena.filter((q) => !q.pagada).map((q) => q.liquido));
  const igss = colaboradores.map(aporteIgssDelMes);
  const laboral = sumar(igss.map((a) => a.laboral));
  const patronal = sumar(igss.map((a) => a.patronal));
  const pendientes = planilla.solicitudes.filter((s) => s.estado === "pendiente");
  const vacaciones = pendientes.filter((s) => s.tipo === "vacaciones").length;
  const constancias = pendientes.length - vacaciones;

  const indicadores = [
    { titulo: "Total planilla quincenal", valor: qz(total), nota: porPagar > 0 ? `Por dispersar: ${qz(porPagar)}` : "Dispersada por completo", icono: Banknote },
    { titulo: "Colaboradores activos", valor: String(colaboradores.length), nota: AREAS.map((a) => `${colaboradores.filter((c) => c.area === a).length} en ${a === "Administración" ? "admón." : a.toLowerCase()}`).join(" · "), icono: Users },
    { titulo: "Aporte IGSS del mes", valor: qz(sumar([laboral, patronal])), nota: `Laboral ${qz(laboral)} · Patronal ${qz(patronal)}`, icono: ShieldCheck },
    {
      titulo: "Solicitudes de vacaciones pendientes",
      valor: String(vacaciones),
      nota: constancias === 0 ? "Sin constancias en espera" : `Además, ${constancias} ${constancias === 1 ? "constancia" : "constancias"} en espera`,
      icono: CalendarClock,
    },
  ];

  return (
    <div className="cn-entra mx-auto grid max-w-[90rem] gap-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Cierre de quincena</h1>
          <p className="mt-1 text-sm text-slate-600">{PERIODO.nombre}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => setAccion("procesar")} className="cn-boton cn-primario">
            <Play size={16} aria-hidden />
            Procesar quincena actual
          </button>
          <button type="button" onClick={() => setAccion("archivo")} className="cn-boton cn-marino">
            <FileDown size={16} aria-hidden />
            Generar archivo ACH (BI / BAC)
          </button>
          <button type="button" onClick={() => setAccion("registrar")} className="cn-boton cn-borde">
            <UserPlus size={16} aria-hidden />
            Registrar nuevo colaborador
          </button>
        </div>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {indicadores.map(({ titulo, valor, nota, icono: Icono }) => (
          <li key={titulo} className="cn-tarjeta min-w-0 p-5">
            <p className="flex items-start justify-between gap-2 text-[0.8rem] font-bold text-slate-500">
              {titulo}
              <Icono size={17} aria-hidden className="shrink-0 text-[#0F766E]" />
            </p>
            <p className="mt-2 break-words text-[1.65rem] font-extrabold leading-tight tabular-nums">{valor}</p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">{nota}</p>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <Nomina planilla={planilla} alDispersar={() => setAccion("procesar")} />
        </div>
        <div className="min-w-0 xl:sticky xl:top-20 xl:col-span-4">
          <Bandeja planilla={planilla} />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="button" onClick={planilla.restablecer} className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0F172A]">
          <RotateCcw size={13} aria-hidden />
          Restablecer la quincena
        </button>
      </div>

      {accion === "procesar" && <DialogoQuincena planilla={planilla} alCerrar={() => setAccion(null)} />}
      {accion === "archivo" && <DialogoDispersion planilla={planilla} alCerrar={() => setAccion(null)} />}
      {accion === "registrar" && <DialogoNuevoColaborador planilla={planilla} alCerrar={() => setAccion(null)} />}
    </div>
  );
}
