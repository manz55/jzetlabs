import { useState } from "react";
import { BellRing, CarFront, KeyRound, LayoutDashboard, MapPin, Timer, type LucideIcon } from "lucide-react";
import { whatsappLink } from "@/data/site";
import { EMPRESA, TECNICOS, actividadDe, sitioDe } from "./catalogo";
import type { Control } from "./almacen";
import { ChipLlegada } from "./Chips";
import { Cronometro, Inicial } from "./Piezas";
import { alertasAbiertas, horaCorta, jornadasDeHoy, segmentoActual } from "./reglas";
import type { Vista } from "./Cabecera";

const FUNCIONES: { Icono: LucideIcon; titulo: string; texto: string }[] = [
  { Icono: MapPin, titulo: "Marcaje con ubicación", texto: "Cada entrada y salida guarda la hora y el punto exacto. Si marcan lejos del sitio asignado, usted recibe el aviso." },
  { Icono: Timer, titulo: "Tiempo por actividad", texto: "El técnico elige si instala cámaras, atiende un servidor, cablea o viaja. El reloj sigue corriendo y separa lo facturable." },
  { Icono: KeyRound, titulo: "Acceso por usuario y PIN", texto: "Cada persona entra con su usuario. Los técnicos ven su jornada y los administradores ven todo el equipo." },
  { Icono: CarFront, titulo: "Vehículos y mantenimiento", texto: "Quién usa cada pickup, con cuántos kilómetros salió y cuándo toca el servicio, por kilometraje y por fecha." },
  { Icono: BellRing, titulo: "Alertas automáticas", texto: "Llegadas tarde, GPS apagado, jornadas sin cerrar, servicios vencidos y documentos por vencer, sin revisar tablas." },
  { Icono: LayoutDashboard, titulo: "Panel del administrador", texto: "Quién está en turno, dónde está, cuántas horas lleva y qué hay que atender hoy, en una sola pantalla." },
];

const ALERTAS = [
  ["Llegada tarde", "Pasados los 10 minutos de tolerancia del turno."],
  ["Marcaje fuera de zona", "La entrada o la salida queda lejos del sitio de trabajo."],
  ["GPS apagado en jornada", "El técnico desactiva la ubicación con la jornada abierta."],
  ["Jornada sin cerrar", "Se olvidó marcar la salida del día anterior."],
  ["Servicio del vehículo", "Faltan pocos kilómetros o días para el cambio de aceite o los frenos."],
  ["Licencia o tarjeta por vencer", "Aviso 30 días antes, antes de asignarle el vehículo."],
] as const;

const qz = (n: number) => `Q${Math.round(n).toLocaleString("en-US")}`;

function Retorno() {
  const [tecnicos, setTecnicos] = useState(12);
  const [minutos, setMinutos] = useState(25);
  const [costo, setCosto] = useState(45);
  const horasMes = (tecnicos * minutos * 22) / 60;
  const valor = horasMes * costo;

  const campo = (id: string, etiqueta: string, valorActual: number, alCambiar: (n: number) => void, max: number) => (
    <div>
      <label htmlFor={id} className="rn-etiqueta">
        {etiqueta}
      </label>
      <input id={id} type="number" inputMode="numeric" min={0} max={max} value={valorActual} onChange={(e) => alCambiar(Math.min(max, Math.max(0, Number(e.target.value) || 0)))} className="rn-campo" />
    </div>
  );

  return (
    <div className="rn-tarjeta grid gap-8 p-6 sm:p-8 lg:grid-cols-2">
      <div className="grid content-start gap-4">
        {campo("calc-tecnicos", "Técnicos en campo", tecnicos, setTecnicos, 500)}
        {campo("calc-minutos", "Minutos diarios por técnico en llamadas, mensajes y reportes para saber dónde está", minutos, setMinutos, 240)}
        {campo("calc-costo", "Costo de una hora de trabajo, en Quetzales", costo, setCosto, 2000)}
      </div>
      <div className="rounded-2xl bg-[#0E1A2B] p-6 text-white sm:p-8">
        <p className="text-sm font-bold text-slate-300">Con esos números</p>
        <p className="mt-2 text-[2.6rem] font-extrabold leading-none">{qz(valor)}</p>
        <p className="mt-1 text-sm font-semibold text-slate-300">al mes en horas pagadas</p>
        <p className="mt-5 text-[0.92rem] leading-relaxed text-slate-200">
          Si {tecnicos} técnicos dedican {minutos} minutos al día a confirmar dónde están y qué hicieron, son {Math.round(horasMes).toLocaleString("en-US")} horas al mes. Con el marcaje y las actividades registrados solos, ese tiempo se puede dedicar a trabajo facturable.
        </p>
        <p className="mt-4 text-[0.78rem] text-slate-400">Cuenta con sus propios números sobre 22 días laborales al mes. No es una promesa de ahorro.</p>
      </div>
    </div>
  );
}

export function Portada({ control, alVista }: { control: Control; alVista: (v: Vista) => void }) {
  const { estado, ahora } = control;
  const activos = jornadasDeHoy(estado, ahora).filter((j) => !j.salida);
  const vivos = activos.slice(0, 5);
  const nombreDe = (id: string) => TECNICOS.find((t) => t.id === id)?.nombre ?? id;

  return (
    <>
      <section className="mx-auto grid max-w-[90rem] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
        <div className="min-w-0 lg:col-span-6">
          <p className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-[0.74rem] font-bold text-slate-600">{EMPRESA}</p>
          <h1 className="mt-5 text-[2.3rem] font-extrabold leading-[1.08] tracking-tight sm:text-[3.1rem]">
            ¿Sabe dónde está cada técnico y cuántas horas se facturan hoy?
          </h1>
          <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-slate-600">
            Marcaje de entrada y salida con ubicación, tiempo por actividad, control de vehículos y alertas para el administrador, hechos a la medida de una empresa de cámaras, redes y servidores.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={whatsappLink("Hola, Joshua. Vi la demo de control de personal técnico y quiero un sistema así para mi empresa.")} target="_blank" rel="noopener noreferrer" className="rn-boton rn-primario !min-h-12 !px-8">
              ¡Escríbeme!
            </a>
            <button type="button" onClick={() => alVista("tecnico")} className="rn-boton rn-borde !min-h-12 !px-8">
              Probar la app del técnico
            </button>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <div className="rn-tarjeta overflow-hidden shadow-[0_30px_60px_-30px_rgba(14,26,43,0.35)]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-[0.74rem] font-bold text-slate-500">En turno ahora</p>
                <p className="text-[1.5rem] font-extrabold leading-none">
                  {activos.length} de {TECNICOS.length}
                </p>
              </div>
              <span className="rn-chip rn-error">{alertasAbiertas(estado, ahora).length} alertas abiertas</span>
            </div>
            <ul className="divide-y divide-slate-100">
              {vivos.map((j) => {
                const seg = segmentoActual(j);
                return (
                  <li key={j.id} className="flex items-center gap-3 px-5 py-3.5">
                    <Inicial nombre={nombreDe(j.usuarioId)} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.88rem] font-bold">{nombreDe(j.usuarioId)}</p>
                      <p className="truncate text-[0.78rem] text-slate-500">
                        {seg ? `${actividadDe(seg.actividad).nombre}, ${sitioDe(seg.sitioId).zona}` : "Jornada cerrada"}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-[0.8rem] font-extrabold">{seg ? <Cronometro desde={seg.desde} /> : horaCorta(j.entrada.en)}</span>
                      <ChipLlegada jornada={j} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section id="funcionalidades" className="rn-ancla border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-[90rem] px-4 py-16 sm:px-6">
          <h2 className="max-w-2xl text-[1.9rem] font-extrabold leading-tight">Lo que el sistema controla por usted</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FUNCIONES.map(({ Icono, titulo, texto }) => (
              <article key={titulo} className="rn-tarjeta p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-slate-100 text-[#0E1A2B]">
                  <Icono size={22} strokeWidth={1.5} aria-hidden />
                </span>
                <h3 className="mt-4 text-[1.05rem] font-extrabold">{titulo}</h3>
                <p className="mt-1.5 text-[0.9rem] leading-relaxed text-slate-600">{texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="rn-ancla mx-auto max-w-[90rem] px-4 py-16 sm:px-6">
        <h2 className="max-w-2xl text-[1.9rem] font-extrabold leading-tight">Así lo usa su equipo, de la mañana a la tarde</h2>
        <ol className="mt-8 grid gap-4 lg:grid-cols-3">
          {[
            { n: "1", titulo: "El técnico marca y trabaja", texto: "Entra con su usuario y PIN, marca la entrada con la ubicación activa, elige el vehículo y va cambiando de actividad durante el día.", boton: "Abrir la app del técnico", vista: "tecnico" as const },
            { n: "2", titulo: "El sistema cuenta y vigila", texto: "Suma las horas por actividad y por sitio, actualiza el kilometraje y revisa los mantenimientos y las alertas sin que nadie capture nada.", boton: null, vista: null },
            { n: "3", titulo: "El administrador decide", texto: "Ve quién está en turno, dónde está, qué se atrasó y qué vehículo toca servicio. Descarga la asistencia para la planilla.", boton: "Abrir el panel", vista: "admin" as const },
          ].map((p) => (
            <li key={p.n} className="rn-tarjeta flex flex-col p-6">
              <span className="grid size-9 place-items-center rounded-full bg-[#0E1A2B] text-sm font-extrabold text-white">{p.n}</span>
              <h3 className="mt-4 text-[1.05rem] font-extrabold">{p.titulo}</h3>
              <p className="mt-1.5 flex-1 text-[0.9rem] leading-relaxed text-slate-600">{p.texto}</p>
              {p.vista && p.boton && (
                <button type="button" onClick={() => alVista(p.vista)} className="mt-5 w-fit text-[0.88rem] font-bold text-[#1D4ED8] underline underline-offset-4 hover:text-[#1E40AF]">
                  {p.boton}
                </button>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section id="alertas" className="rn-ancla border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-[90rem] px-4 py-16 sm:px-6">
          <h2 className="max-w-2xl text-[1.9rem] font-extrabold leading-tight">Alertas que le llegan sin buscarlas</h2>
          <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {ALERTAS.map(([titulo, texto]) => (
              <li key={titulo} className="border-t border-slate-200 pt-4">
                <p className="font-extrabold">{titulo}</p>
                <p className="mt-1 text-[0.88rem] leading-relaxed text-slate-600">{texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="retorno" className="rn-ancla mx-auto max-w-[90rem] px-4 py-16 sm:px-6">
        <h2 className="max-w-2xl text-[1.9rem] font-extrabold leading-tight">Calcule cuánto tiempo hoy se pierde en ubicar al equipo</h2>
        <div className="mt-8">
          <Retorno />
        </div>
      </section>
    </>
  );
}
