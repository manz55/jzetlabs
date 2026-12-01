import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MessageCircle } from "lucide-react";
import { EMAIL, WHATSAPP_DISPLAY, whatsappLink } from "@/data/site";
import { quetzales } from "./formato";
import { AL_VERSE, ENTRADA, RESORTE } from "./movimiento";
import { Contador, Encabezado } from "./piezas";
import { GraficaFuga } from "./GraficaFuga";

const SEMANAS_AL_ANIO = 52;
const MESES_AL_ANIO = 12;
const TICKET_MAXIMO = 100000;

function Deslizador({ id, pregunta, unidad, valor, minimo, maximo, alCambiar }: { id: string; pregunta: string; unidad: string; valor: number; minimo: number; maximo: number; alCambiar: (valor: number) => void }) {
  return (
    <div>
      <label htmlFor={id} className="block font-bold text-[#09090B]">
        {pregunta}
      </label>
      <p className="mt-2 text-[1.75rem] font-extrabold tracking-[-0.03em] tabular-nums text-[#1D4ED8]">
        {valor} <span className="text-[0.95rem] font-bold text-slate-500">{unidad}</span>
      </p>
      <input id={id} type="range" min={minimo} max={maximo} value={valor} onChange={(e) => alCambiar(Number(e.target.value))} aria-valuetext={`${valor} ${unidad}`} className="jz-rango mt-1 w-full" />
      <p aria-hidden className="flex justify-between text-[0.75rem] tabular-nums text-slate-400">
        <span>{minimo}</span>
        <span>{maximo}</span>
      </p>
    </div>
  );
}

export function Calculadora() {
  const [horas, setHoras] = useState(10);
  const [clientes, setClientes] = useState(12);
  const [ticket, setTicket] = useState("450");
  const montoTicket = Math.min(Number(ticket) || 0, TICKET_MAXIMO);
  const horasAlAnio = horas * SEMANAS_AL_ANIO;
  const ingresosAlAnio = clientes * montoTicket * MESES_AL_ANIO;

  const mensaje = `Hola, Joshua. Usé la calculadora de su página: mi equipo pierde ${horas} horas a la semana y se me enfrían ${clientes} clientes al mes, con ticket promedio de ${quetzales(montoTicket)}. Quiero revisar cómo automatizarlo.`;

  return (
    <section id="calculadora" aria-labelledby="calculadora-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="calculadora-titulo" antetitulo="Calculadora de fuga operativa" titulo="¿Cuánto se le está yendo cada año?">
          Ajuste los datos a su operación de hoy.
        </Encabezado>

        <motion.div {...AL_VERSE} variants={ENTRADA} whileHover={{ y: -3 }} transition={RESORTE} className="jz-recibo mt-10 grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_0_rgba(9,9,11,0.04)] transition-shadow hover:shadow-[0_22px_40px_-26px_rgba(9,9,11,0.35)] lg:grid-cols-2">
          <div className="grid min-w-0 content-start gap-8 bg-white p-6 sm:p-9">
            <Deslizador id="horas" pregunta="Horas a la semana que su equipo pierde cuadrando Excel, planillas o chats" unidad="horas por semana" valor={horas} minimo={2} maximo={30} alCambiar={setHoras} />
            <Deslizador id="clientes" pregunta="Clientes al mes que se enfrían por tardar en cotizar o responder" unidad="clientes al mes" valor={clientes} minimo={2} maximo={40} alCambiar={setClientes} />
            <label className="block font-bold text-[#09090B]">
              Ticket promedio por cliente
              <span className="mt-2 flex h-13 items-center rounded-lg border border-slate-300 bg-white px-4 focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-blue-100">
                <span aria-hidden className="text-[1.15rem] font-extrabold text-slate-500">Q</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={ticket}
                  onChange={(e) => setTicket(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  aria-label="Ticket promedio por cliente en quetzales"
                  className="ml-1.5 w-full min-w-0 bg-transparent text-[1.15rem] font-extrabold tabular-nums outline-none"
                />
              </span>
            </label>
          </div>

          <div className="jz-recibo-corte relative flex min-w-0 flex-col bg-[#F8FAFC] p-6 sm:p-9">
            <dl aria-live="polite" className="grid gap-6">
              <div>
                <dt className="font-bold text-slate-600">Horas recuperadas al año</dt>
                <dd className="mt-1 text-[2.6rem] font-extrabold leading-tight tracking-[-0.03em] text-[#059669] sm:text-[3.2rem]">
                  <Contador valor={horasAlAnio} /> <span className="text-[1.1rem] text-slate-500">horas</span>
                </dd>
                <dd className="text-[0.84rem] tabular-nums text-slate-500">
                  {horas} horas × {SEMANAS_AL_ANIO} semanas
                </dd>
              </div>
              <div className="border-t border-slate-200 pt-6">
                <dt className="font-bold text-slate-600">Ingresos que hoy está dejando ir al año</dt>
                <dd className="mt-1 break-words text-[2.6rem] font-extrabold leading-tight tracking-[-0.03em] text-[#059669] sm:text-[3.2rem]">
                  <Contador valor={ingresosAlAnio} moneda />
                </dd>
                <dd className="text-[0.84rem] tabular-nums text-slate-500">
                  {clientes} clientes × {quetzales(montoTicket)} × {MESES_AL_ANIO} meses, si cada uno le hubiera comprado
                </dd>
              </div>
            </dl>

            <div className="mt-auto pt-8">
              <p className="text-[1.1rem] font-bold leading-snug text-[#09090B]">Ese dinero y esas horas ya los está perdiendo cada mes. Escríbame y revisamos en 15 minutos cómo automatizarlo.</p>
              <div className="mt-5 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-6">
                <a href={whatsappLink(mensaje)} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde w-full sm:w-auto">
                  <MessageCircle size={21} aria-hidden /> Platicar por WhatsApp
                </a>
                <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center gap-2 font-bold text-[#09090B] underline decoration-slate-300 underline-offset-4 hover:decoration-[#1D4ED8]">
                  <Mail size={17} aria-hidden /> {EMAIL}
                </a>
              </div>
              <p className="mt-3 text-[0.84rem] tabular-nums text-slate-500">{WHATSAPP_DISPLAY}</p>
            </div>
          </div>

          <div className="min-w-0 border-t border-slate-200 bg-white p-6 sm:p-9 lg:col-span-2">
            <GraficaFuga perdidaMensual={clientes * montoTicket} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
