import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, Check, Copy, FileText, Gift, PiggyBank, Printer, Send } from "lucide-react";
import {
  HOY,
  NOMBRE_BANCO,
  PERIODO,
  aguinaldoAcumulado,
  boletasPagadas,
  bono14Acumulado,
  fechaCorta,
  iniciales,
  qz,
  resumenBoleta,
  siguienteDiaHabil,
  sumarDias,
  ultimoDiaDeVacaciones,
  type Colaborador,
  type Solicitud,
  type SolicitudConstancia,
} from "./datos";
import { BoletaOficial, ConstanciaOficial } from "./Documentos";
import type { Planilla } from "./estado";

const DESTINATARIOS = ["Banco Industrial", "BAC Credomatic", "Banco G&T Continental", "A quien interese"];

async function copiarTexto(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = texto;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copiado = document.execCommand("copy");
    area.remove();
    return copiado;
  }
}

function Boletas({ colaborador }: { colaborador: Colaborador }) {
  const boletas = boletasPagadas(colaborador);
  const [periodoId, setPeriodoId] = useState(boletas[0]?.periodo.id ?? "");
  const [abierta, setAbierta] = useState(false);
  const [aviso, setAviso] = useState("");
  const boleta = boletas.find((b) => b.periodo.id === periodoId) ?? boletas[0];
  const ultimaId = boletas[0]?.periodo.id ?? "";

  useEffect(() => {
    setPeriodoId(ultimaId);
  }, [ultimaId]);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(""), 2600);
    return () => window.clearTimeout(t);
  }, [aviso]);

  return (
    <section aria-labelledby="titulo-boletas" className="cn-tarjeta min-w-0 overflow-hidden">
      <div className="border-b border-slate-200 p-5 sm:p-6">
        <h2 id="titulo-boletas" className="text-lg font-extrabold">
          Boletas de Pago Digitales
        </h2>
        {!colaborador.pagadaEl && (
          <p className="mt-2 text-sm text-slate-600">
            La {PERIODO.nombre} se paga el {fechaCorta(PERIODO.pago)}. Su boleta aparece aquí en cuanto planilla la disperse.
          </p>
        )}
      </div>

      {boleta ? (
        <div className="grid md:grid-cols-[15rem_1fr]">
          <ul className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-[#F1F5F9]/60 p-3 md:flex-col md:border-r md:border-b-0">
            {boletas.map((b) => {
              const activa = b.periodo.id === boleta.periodo.id;
              return (
                <li key={b.periodo.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={activa}
                    onClick={() => setPeriodoId(b.periodo.id)}
                    className={`w-56 rounded-xl border px-3.5 py-3 text-left transition md:w-full ${
                      activa ? "border-[#0F766E] bg-white shadow-sm ring-1 ring-[#0F766E]" : "border-transparent hover:bg-white"
                    }`}
                  >
                    <span className="block text-[0.82rem] font-bold">{b.periodo.nombre}</span>
                    <span className="mt-1 flex items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                      {fechaCorta(b.pagadaEl)}
                      <span className="font-bold text-[#0F766E]">{qz(b.liquido)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="min-w-0 p-5 sm:p-6">
            <p className="text-sm font-bold text-slate-500">Líquido recibido</p>
            <p className="mt-1 text-[2.2rem] font-extrabold leading-none text-[#0F766E] tabular-nums">{qz(boleta.liquido)}</p>
            <p className="mt-2 text-[0.82rem] text-slate-500">
              Depositado en {NOMBRE_BANCO[colaborador.banco]} el {fechaCorta(boleta.pagadaEl)}
            </p>
            <dl className="mt-5 divide-y divide-slate-100 border-y border-slate-200">
              {[
                { concepto: "Salario base (quincena)", monto: qz(boleta.base) },
                { concepto: "Bonificación Incentivo (mitad de Q250.00)", monto: `+ ${qz(boleta.bonificacion)}` },
                { concepto: `Horas extras (${boleta.horas})`, monto: `+ ${qz(boleta.extra)}` },
                { concepto: "IGSS laboral (4.83%)", monto: `− ${qz(boleta.igss)}` },
              ].map((f) => (
                <div key={f.concepto} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                  <dt className="min-w-0 text-slate-600">{f.concepto}</dt>
                  <dd className="whitespace-nowrap font-bold tabular-nums">{f.monto}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setAbierta(true)} className="cn-boton cn-primario">
                <Printer size={16} aria-hidden />
                Ver / Imprimir boleta oficial
              </button>
              <button
                type="button"
                onClick={async () => {
                  const copiado = await copiarTexto(resumenBoleta(colaborador, boleta));
                  setAviso(copiado ? "Resumen copiado" : "No se pudo copiar");
                }}
                className="cn-boton cn-borde"
              >
                {aviso === "Resumen copiado" ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
                Copiar resumen
              </button>
              <span role="status" className="text-sm font-bold text-[#0F766E]">
                {aviso}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <p className="p-6 text-sm text-slate-600">Todavía no hay quincenas pagadas. La primera boleta aparecerá aquí.</p>
      )}

      {abierta && boleta && <BoletaOficial colaborador={colaborador} boleta={boleta} alCerrar={() => setAbierta(false)} />}
    </section>
  );
}

function FormularioSolicitud({ colaborador, planilla }: { colaborador: Colaborador; planilla: Planilla }) {
  const manana = sumarDias(HOY, 1);
  const [tipo, setTipo] = useState<"vacaciones" | "constancia">("vacaciones");
  const [desde, setDesde] = useState(() => siguienteDiaHabil(sumarDias(HOY, 14)));
  const [diasTexto, setDiasTexto] = useState("3");
  const [dirigida, setDirigida] = useState(DESTINATARIOS[0]);
  const [enviada, setEnviada] = useState("");
  const reservados = planilla.solicitudes.reduce(
    (total, s) => (s.colaboradorId === colaborador.id && s.tipo === "vacaciones" && s.estado === "pendiente" ? total + s.dias : total),
    0,
  );
  const libres = Math.max(0, colaborador.vacaciones - reservados);
  const dias = Number(diasTexto);
  const diasValidos = Number.isInteger(dias) && dias >= 1 && dias <= libres;
  const fechaValida = desde >= manana;
  const puedeEnviar = tipo === "constancia" || (diasValidos && fechaValida);

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!puedeEnviar) return;
    if (tipo === "vacaciones") {
      planilla.solicitar({ tipo, colaboradorId: colaborador.id, dias, desde: siguienteDiaHabil(desde) });
      setEnviada("Su solicitud de vacaciones ya está en la bandeja de Recursos Humanos.");
    } else {
      planilla.solicitar({ tipo, colaboradorId: colaborador.id, dirigida });
      setEnviada("Su solicitud de constancia ya está en la bandeja de Recursos Humanos.");
    }
  }

  return (
    <section aria-labelledby="titulo-solicitud" className="cn-tarjeta p-5 sm:p-6">
      <h2 id="titulo-solicitud" className="text-lg font-extrabold">
        Solicitar Vacaciones o Constancia Laboral
      </h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            ["vacaciones", "Vacaciones"],
            ["constancia", "Carta de ingresos"],
          ] as const
        ).map(([id, nombre]) => (
          <button
            key={id}
            type="button"
            aria-pressed={tipo === id}
            onClick={() => {
              setTipo(id);
              setEnviada("");
            }}
            className="cn-pildora"
          >
            {nombre}
          </button>
        ))}
      </div>

      <form onSubmit={enviar} onChange={() => setEnviada("")} className="mt-4 grid gap-4">
        {tipo === "vacaciones" ? (
          <>
            <div className="grid grid-cols-[1fr_6rem] gap-3">
              <div className="min-w-0">
                <label htmlFor="sol-desde" className="cn-etiqueta">
                  Primer día
                </label>
                <input id="sol-desde" type="date" required min={manana} value={desde} onChange={(e) => setDesde(e.target.value)} className="cn-campo" />
              </div>
              <div className="min-w-0">
                <label htmlFor="sol-dias" className="cn-etiqueta">
                  Días
                </label>
                <input
                  id="sol-dias"
                  type="number"
                  inputMode="numeric"
                  required
                  min={1}
                  max={libres}
                  value={diasTexto}
                  onChange={(e) => setDiasTexto(e.target.value)}
                  className="cn-campo tabular-nums"
                />
              </div>
            </div>
            <p className={`text-[0.82rem] ${diasValidos && fechaValida ? "text-slate-600" : "font-bold text-rose-700"}`}>
              {libres === 0
                ? "No tiene días libres para solicitar."
                : !diasValidos
                  ? `Puede pedir de 1 a ${libres} días hábiles.`
                  : !fechaValida
                    ? "Elija una fecha a partir de mañana."
                    : `Del ${fechaCorta(siguienteDiaHabil(desde))} al ${fechaCorta(ultimoDiaDeVacaciones(desde, dias))} · ${dias} ${dias === 1 ? "día hábil" : "días hábiles"}. Le quedan ${libres - dias}.`}
            </p>
          </>
        ) : (
          <div>
            <label htmlFor="sol-dirigida" className="cn-etiqueta">
              Dirigida a
            </label>
            <select id="sol-dirigida" value={dirigida} onChange={(e) => setDirigida(e.target.value)} className="cn-campo">
              {DESTINATARIOS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
        )}
        <button type="submit" disabled={!puedeEnviar} className="cn-boton cn-primario">
          <Send size={16} aria-hidden />
          Enviar solicitud
        </button>
      </form>
      <p role="status" className={enviada ? "mt-3 rounded-lg bg-[#0F766E]/10 px-3.5 py-2.5 text-sm font-bold text-[#0F766E]" : "sr-only"}>
        {enviada}
      </p>
    </section>
  );
}

const etiquetaPorEstado: Record<Solicitud["estado"], { texto: string; clase: string }> = {
  pendiente: { texto: "Pendiente", clase: "bg-amber-100 text-amber-800" },
  aprobada: { texto: "Aprobada", clase: "bg-[#0F766E]/10 text-[#0F766E]" },
  rechazada: { texto: "Rechazada", clase: "bg-rose-100 text-rose-700" },
};

function MisSolicitudes({ colaborador, solicitudes }: { colaborador: Colaborador; solicitudes: Solicitud[] }) {
  const [constancia, setConstancia] = useState<SolicitudConstancia | null>(null);
  const propias = solicitudes.filter((s) => s.colaboradorId === colaborador.id);
  return (
    <section aria-labelledby="titulo-mias" className="cn-tarjeta p-5 sm:p-6">
      <h2 id="titulo-mias" className="text-lg font-extrabold">
        Mis solicitudes
      </h2>
      {propias.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">No ha enviado solicitudes.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100">
          {propias.map((s) => (
            <li key={s.id} className="py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    {s.tipo === "vacaciones" ? `Vacaciones · ${s.dias} ${s.dias === 1 ? "día" : "días"}` : "Carta de ingresos"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {s.tipo === "vacaciones" ? `Desde el ${fechaCorta(s.desde)}` : s.dirigida} · {s.id}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[0.72rem] font-bold ${etiquetaPorEstado[s.estado].clase}`}>
                  {etiquetaPorEstado[s.estado].texto}
                </span>
              </div>
              {s.tipo === "constancia" && s.estado === "aprobada" && (
                <button type="button" onClick={() => setConstancia(s)} className="mt-2 inline-flex min-h-9 items-center gap-1.5 text-sm font-bold text-[#1E3A8A] hover:underline">
                  <FileText size={15} aria-hidden />
                  Ver constancia
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {constancia && <ConstanciaOficial colaborador={colaborador} solicitud={constancia} alCerrar={() => setConstancia(null)} />}
    </section>
  );
}

export function PortalColaborador({
  planilla,
  colaboradorId,
  alCambiar,
}: {
  planilla: Planilla;
  colaboradorId: string;
  alCambiar: (id: string) => void;
}) {
  const colaborador = planilla.colaboradores.find((c) => c.id === colaboradorId) ?? planilla.colaboradores[0];
  const saldos = [
    {
      titulo: "Vacaciones disponibles",
      valor: `${colaborador.vacaciones} ${colaborador.vacaciones === 1 ? "día" : "días"}`,
      nota: "Días hábiles que puede solicitar",
      icono: CalendarDays,
      color: "bg-[#0F766E]/10 text-[#0F766E]",
    },
    {
      titulo: "Bono 14 acumulado",
      valor: qz(bono14Acumulado(colaborador)),
      nota: "A la fecha · se paga en julio",
      icono: PiggyBank,
      color: "bg-[#1E3A8A]/10 text-[#1E3A8A]",
    },
    {
      titulo: "Aguinaldo acumulado",
      valor: qz(aguinaldoAcumulado(colaborador)),
      nota: "A la fecha · se paga en diciembre y enero",
      icono: Gift,
      color: "bg-slate-200 text-[#0F172A]",
    },
  ];

  return (
    <div className="cn-entra mx-auto grid max-w-[90rem] gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#0F172A] text-lg font-extrabold text-white">
            {iniciales(colaborador.nombre)}
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold">{colaborador.nombre}</h1>
            <p className="text-sm text-slate-600">
              {colaborador.puesto} · {colaborador.area} · Ingreso {fechaCorta(colaborador.ingreso)}
            </p>
          </div>
        </div>
        <div className="w-full min-w-0 sm:w-80">
          <label htmlFor="colaborador-activo" className="cn-etiqueta">
            Colaborador activo
          </label>
          <select id="colaborador-activo" value={colaborador.id} onChange={(e) => alCambiar(e.target.value)} className="cn-campo">
            {planilla.colaboradores.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} · {c.puesto}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ul className="grid gap-4 md:grid-cols-3">
        {saldos.map(({ titulo, valor, nota, icono: Icono, color }) => (
          <li key={titulo} className="cn-tarjeta flex items-start gap-4 p-5">
            <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${color}`}>
              <Icono size={21} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[0.82rem] font-bold text-slate-500">{titulo}</p>
              <p className="mt-1 break-words text-[1.7rem] font-extrabold leading-tight tabular-nums">{valor}</p>
              <p className="mt-1 text-xs text-slate-500">{nota}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <Boletas key={colaborador.id} colaborador={colaborador} />
        </div>
        <div className="grid min-w-0 gap-6 lg:grid-cols-2 lg:items-start xl:col-span-4 xl:grid-cols-1">
          <FormularioSolicitud key={colaborador.id} colaborador={colaborador} planilla={planilla} />
          <MisSolicitudes key={`mias-${colaborador.id}`} colaborador={colaborador} solicitudes={planilla.solicitudes} />
        </div>
      </div>
    </div>
  );
}
