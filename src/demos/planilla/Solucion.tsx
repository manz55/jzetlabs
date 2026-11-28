import { useState, type FormEvent } from "react";
import { ArrowRight, Calculator, Check, CheckCircle2, DatabaseBackup, History, Lock, PiggyBank, Timer, UserRound } from "lucide-react";
import { Calculadora } from "./Calculadora";
import { FOTOS, PLANES, type PlanId } from "./datos";
import { Dialogo, Foto } from "./Piezas";

const METRICAS = ["Cálculo exacto IGSS 4.83%", "Archivo ACH para BI, BAC y G&T", "Boletas digitales por WhatsApp o correo"];

const PILARES = [
  {
    titulo: "Cálculo automático de horas extras y descuentos",
    texto: "Anote las horas y la quincena se recalcula: recargo del 50%, IGSS laboral y Bonificación Incentivo quedan aplicados.",
    puntos: ["Edición en línea antes de pagar", "Líquido por banco listo para dispersar"],
    foto: FOTOS.contabilidad,
    alt: "Escritorio de contabilidad con calculadora, gráficas y carpetas",
    icono: Timer,
  },
  {
    titulo: "Provisiones de Aguinaldo y Bono 14 al día",
    texto: "Cada colaborador tiene su acumulado a la fecha, para que diciembre y julio no lleguen de sorpresa a su flujo de caja.",
    puntos: ["Provisión mensual por colaborador", "Periodos de ley ya configurados"],
    foto: FOTOS.analista,
    alt: "Analista revisando documentos frente a su computadora en la oficina",
    icono: PiggyBank,
  },
  {
    titulo: "Portal de autogestión para empleados",
    texto: "Su equipo consulta boletas, revisa sus días de vacaciones y pide constancias sin hacer fila en Recursos Humanos.",
    puntos: ["Solicitudes directo a la bandeja de RR.HH.", "Boleta para imprimir o compartir"],
    foto: FOTOS.colaboradores,
    alt: "Equipo de trabajo conversando en una oficina iluminada",
    icono: UserRound,
  },
];

const PROTECCIONES = [
  { titulo: "Acceso por rol", texto: "Cada colaborador ve únicamente sus boletas y solicitudes. La nómina completa queda para planilla.", icono: Lock },
  { titulo: "Quincena cerrada", texto: "Al dispersar el pago, las horas de ese colaborador quedan bloqueadas y la boleta pasa a su historial.", icono: History },
  { titulo: "Respaldo y exportación", texto: "Sus datos se respaldan y puede descargar su información cuando la necesite.", icono: DatabaseBackup },
];

const BASE_LEGAL = [
  { concepto: "IGSS laboral / patronal", valor: "4.83% / 10.67%" },
  { concepto: "IRTRA e INTECAP", valor: "1% + 1%" },
  { concepto: "Bonificación Incentivo", valor: "Q250.00 · Dto. 78-89 y reformas" },
  { concepto: "Horas extraordinarias", valor: "+50% · Art. 121 Código de Trabajo" },
  { concepto: "Vacaciones", valor: "15 días hábiles · Art. 130" },
  { concepto: "Aguinaldo y Bono 14", valor: "Dto. 76-78 y Dto. 42-92" },
];

export function Solucion({ alSeccion, alSolicitar }: { alSeccion: (id: string) => void; alSolicitar: (plan?: PlanId) => void }) {
  return (
    <>
      <section className="cn-entra mx-auto grid max-w-[90rem] items-center gap-8 px-5 py-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-14">
        <div className="min-w-0">
          <h1 className="text-[2rem] font-extrabold leading-[1.12] sm:text-[2.6rem] xl:text-[3rem]">
            Calcula quincenas, IGSS, Bonificación Incentivo y dispersiones bancarias en minutos,{" "}
            <span className="text-[#0F766E]">sin errores de Excel</span>
          </h1>
          <ul className="mt-6 grid gap-3">
            {METRICAS.map((m) => (
              <li key={m} className="flex items-center gap-3 text-[1rem] font-bold text-slate-700 tabular-nums">
                <CheckCircle2 size={20} aria-hidden className="shrink-0 text-[#0F766E]" />
                {m}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => alSeccion("calculadora-laboral")} className="cn-boton cn-primario min-h-12 px-6 text-base">
              <Calculator size={18} aria-hidden />
              Probar el simulador
            </button>
            <button type="button" onClick={() => alSeccion("planes")} className="cn-boton cn-borde min-h-12 px-6 text-base">
              Ver planes
              <ArrowRight size={17} aria-hidden />
            </button>
          </div>
        </div>
        <Foto
          src={FOTOS.equipo}
          alt="Equipo administrativo revisando información en una oficina moderna"
          prioridad
          className="aspect-[4/3] rounded-3xl lg:aspect-[5/4]"
        />
      </section>

      <section id="funcionalidades" className="cn-ancla border-y border-slate-200 bg-[#F1F5F9]">
        <div className="mx-auto max-w-[90rem] px-5 py-14 sm:px-6 lg:py-20">
          <h2 className="max-w-2xl text-[1.75rem] font-extrabold sm:text-[2.1rem]">Lo que su área de planilla deja de hacer a mano</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {PILARES.map(({ titulo, texto, puntos, foto, alt, icono: Icono }) => (
              <article key={titulo} className="cn-tarjeta flex min-w-0 flex-col overflow-hidden">
                <Foto src={foto} alt={alt} className="aspect-[16/10]" />
                <div className="p-6">
                  <span className="grid size-10 place-items-center rounded-lg bg-[#0F766E]/10 text-[#0F766E]">
                    <Icono size={20} aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold leading-snug">{titulo}</h3>
                  <p className="mt-2 text-[0.94rem] leading-relaxed text-slate-600">{texto}</p>
                  <ul className="mt-4 grid gap-2">
                    {puntos.map((p) => (
                      <li key={p} className="flex items-start gap-2 text-sm font-semibold text-slate-700">
                        <Check size={16} aria-hidden className="mt-0.5 shrink-0 text-[#0F766E]" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="calculadora-laboral" className="cn-ancla mx-auto max-w-[90rem] px-5 py-14 sm:px-6 lg:py-20">
        <h2 className="text-[1.75rem] font-extrabold sm:text-[2.1rem]">Calculadora de salario para Guatemala</h2>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Escriba el salario base y las horas extras del mes. Verá lo que recibe el colaborador y lo que le cuesta a la empresa.
        </p>
        <div className="mt-8">
          <Calculadora />
        </div>
      </section>

      <section id="planes" className="cn-ancla border-y border-slate-200 bg-[#F1F5F9]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 lg:py-20">
          <h2 className="text-center text-[1.75rem] font-extrabold sm:text-[2.1rem]">Planes según el tamaño de su equipo</h2>
          <p className="mt-3 text-center text-base text-slate-600">Tarifa mensual en quetzales.</p>
          <div className="mt-9 grid items-stretch gap-6 lg:grid-cols-3">
            {PLANES.map((plan) => (
              <article
                key={plan.id}
                className={`flex min-w-0 flex-col rounded-2xl border p-7 ${
                  plan.destacado ? "border-[#0F172A] bg-[#0F172A] text-white shadow-xl" : "border-slate-200 bg-white"
                }`}
              >
                <h3 className={`text-xl font-extrabold ${plan.destacado ? "text-white" : ""}`}>{plan.nombre}</h3>
                <p className={`mt-1 text-sm font-semibold ${plan.destacado ? "text-slate-300" : "text-slate-500"}`}>{plan.alcance}</p>
                <p className="mt-5 flex flex-wrap items-baseline gap-x-1.5">
                  {plan.desde && <span className={`text-sm font-semibold ${plan.destacado ? "text-slate-300" : "text-slate-500"}`}>Desde</span>}
                  <span className="text-[2.4rem] font-extrabold leading-none tabular-nums">Q{plan.precio.toLocaleString("en-US")}</span>
                  <span className={`text-sm font-semibold ${plan.destacado ? "text-slate-300" : "text-slate-500"}`}>al mes</span>
                </p>
                <ul className="mt-6 mb-7 grid gap-2.5">
                  {plan.incluye.map((x) => (
                    <li key={x} className="flex items-start gap-2.5 text-[0.92rem]">
                      <Check size={17} aria-hidden className={`mt-0.5 shrink-0 ${plan.destacado ? "text-[#5EEAD4]" : "text-[#0F766E]"}`} />
                      {x}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => alSolicitar(plan.id)} className={`cn-boton mt-auto ${plan.destacado ? "cn-primario" : "cn-borde"}`}>
                  Cotizar plan {plan.nombre}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="seguridad" className="cn-ancla mx-auto max-w-[90rem] px-5 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="min-w-0">
            <h2 className="text-[1.75rem] font-extrabold sm:text-[2.1rem]">Seguridad para información que es delicada</h2>
            <ul className="mt-7 grid gap-5">
              {PROTECCIONES.map(({ titulo, texto, icono: Icono }) => (
                <li key={titulo} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#1E3A8A]/10 text-[#1E3A8A]">
                    <Icono size={21} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold">{titulo}</h3>
                    <p className="mt-1 text-[0.94rem] leading-relaxed text-slate-600">{texto}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="cn-tarjeta mt-8 p-6">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">Base de cada cálculo</h3>
              <dl className="mt-3 divide-y divide-slate-100">
                {BASE_LEGAL.map((b) => (
                  <div key={b.concepto} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2.5 text-sm">
                    <dt className="text-slate-600">{b.concepto}</dt>
                    <dd className="font-bold tabular-nums">{b.valor}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <Foto src={FOTOS.oficina} alt="Oficina moderna con salas de reunión de vidrio" className="h-64 rounded-3xl lg:h-full" />
        </div>
      </section>
    </>
  );
}

export function SolicitarDemo({ planInicial, alCerrar }: { planInicial: PlanId; alCerrar: () => void }) {
  const [nombre, setNombre] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [telefono, setTelefono] = useState("");
  const [plan, setPlan] = useState<PlanId>(planInicial);
  const [enviada, setEnviada] = useState(false);
  const telefonoValido = telefono.replace(/\D/g, "").length === 8;

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (nombre.trim() && empresa.trim() && telefonoValido) setEnviada(true);
  }

  return (
    <Dialogo titulo="Solicitar demo" detalle="Le mostramos el sistema con la forma de pago de su empresa." alCerrar={alCerrar} ancho="30rem">
      {enviada ? (
        <div role="status" className="text-center">
          <CheckCircle2 size={44} aria-hidden className="mx-auto text-[#0F766E]" />
          <p className="mt-3 text-lg font-extrabold">Solicitud registrada</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Gracias, {nombre.trim()}. Le llamaremos al {telefono} para coordinar la demostración de {empresa.trim()}.
          </p>
          <button type="button" onClick={alCerrar} className="cn-boton cn-primario mt-6 w-full">
            Entendido
          </button>
        </div>
      ) : (
        <form onSubmit={enviar} className="grid gap-4">
          <div>
            <label htmlFor="demo-nombre" className="cn-etiqueta">
              Su nombre
            </label>
            <input id="demo-nombre" required autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} className="cn-campo" />
          </div>
          <div>
            <label htmlFor="demo-empresa" className="cn-etiqueta">
              Empresa
            </label>
            <input id="demo-empresa" required autoComplete="organization" value={empresa} onChange={(e) => setEmpresa(e.target.value)} className="cn-campo" />
          </div>
          <div>
            <label htmlFor="demo-telefono" className="cn-etiqueta">
              Teléfono (8 dígitos)
            </label>
            <input
              id="demo-telefono"
              required
              type="tel"
              autoComplete="tel"
              inputMode="numeric"
              pattern="[0-9]{4}[ -]?[0-9]{4}"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              className="cn-campo tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="demo-plan" className="cn-etiqueta">
              Tamaño del equipo
            </label>
            <select id="demo-plan" value={plan} onChange={(e) => setPlan(e.target.value as PlanId)} className="cn-campo">
              {PLANES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} · {p.alcance}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="cn-boton cn-primario mt-1">
            Enviar solicitud
          </button>
        </form>
      )}
    </Dialogo>
  );
}
