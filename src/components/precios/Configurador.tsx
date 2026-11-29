import { motion } from "framer-motion";
import { Check, Clock, MessageCircle, Phone } from "lucide-react";
import { quetzales } from "@/components/inicio/formato";
import { SUAVE } from "@/components/inicio/movimiento";
import { Contador } from "@/components/inicio/piezas";
import { whatsappLink } from "@/data/site";
import { MODALIDADES, PLANES, type Modalidad, type PlanId } from "./catalogo";

export type Eleccion = { plan: PlanId; modalidad: Modalidad };

export function describirEleccion({ plan, modalidad }: Eleccion) {
  const elegido = PLANES.find(({ id }) => id === plan) ?? PLANES[0];
  const porMes = modalidad === "mensual" ? ` ${MODALIDADES.mensual.unidad}` : "";
  return `${elegido.nombre}, ${MODALIDADES[modalidad].nombre} desde ${quetzales(elegido[modalidad])}${porMes}`;
}

type Props = {
  eleccion: Eleccion;
  alElegir: (eleccion: Eleccion) => void;
  alAgendar: () => void;
};

export function Configurador({ eleccion, alElegir, alAgendar }: Props) {
  const plan = PLANES.find(({ id }) => id === eleccion.plan) ?? PLANES[0];
  const modalidad = MODALIDADES[eleccion.modalidad];
  const mensaje = `Hola, Joshua. Quiero cotizar este proyecto: ${describirEleccion(eleccion)}. Entrega: ${plan.plazo}.`;

  return (
    <section id="configurador" aria-label="Configurador de inversión" className="border-b border-slate-200 bg-[#F8FAFC]">
      <div className="jz-ancho grid gap-6 py-7 sm:py-10 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 lg:col-span-5">
          <fieldset>
            <legend className="text-[1.05rem] font-extrabold text-[#09090B]">1. ¿Qué necesita?</legend>
            <div className="mt-3 grid gap-2.5">
              {PLANES.map(({ id, nombre, para, ...precios }) => {
                const elegido = eleccion.plan === id;
                return (
                  <label key={id} className={`flex min-w-0 cursor-pointer items-center gap-3 rounded-xl border-2 bg-white p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#1D4ED8] ${elegido ? "border-[#09090B]" : "border-slate-200 hover:border-slate-400"}`}>
                    <input type="radio" name="proyecto" value={id} checked={elegido} onChange={() => alElegir({ ...eleccion, plan: id })} className="sr-only" />
                    <span aria-hidden className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${elegido ? "border-[#1D4ED8]" : "border-slate-300"}`}>
                      {elegido && <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.98rem] font-extrabold leading-snug text-[#09090B]">{nombre}</span>
                      <span className="block text-[0.83rem] text-slate-500">{para}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[0.72rem] font-bold text-slate-500">desde</span>
                      <span className="block text-[1.1rem] font-extrabold tabular-nums text-[#09090B]">{quetzales(precios[eleccion.modalidad])}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <p id="forma-de-pago-titulo" className="mt-7 text-[1.05rem] font-extrabold text-[#09090B]">2. ¿Cómo prefiere pagar?</p>
          <div role="group" aria-labelledby="forma-de-pago-titulo" className="mt-3 grid grid-cols-1 gap-1 rounded-xl border border-slate-200 bg-white p-1.5 sm:grid-cols-2">
            {(Object.keys(MODALIDADES) as Modalidad[]).map((id) => {
              const elegida = eleccion.modalidad === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={elegida}
                  onClick={() => alElegir({ ...eleccion, modalidad: id })}
                  className={`relative min-h-16 min-w-0 rounded-lg px-3 py-2.5 leading-tight transition-colors ${elegida ? "text-white" : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#09090B]"}`}
                >
                  {elegida && <motion.span layoutId="forma-de-pago" aria-hidden className="absolute inset-0 rounded-lg bg-[#09090B]" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className="relative block text-[0.95rem] font-extrabold">{MODALIDADES[id].nombre}</span>
                  <span className={`relative mt-0.5 block text-[0.76rem] font-medium ${elegida ? "text-slate-300" : "text-slate-500"}`}>{MODALIDADES[id].ventaja}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 rounded-2xl bg-[#09090B] p-6 text-zinc-300 sm:p-8 lg:col-span-7">
          <div aria-live="polite">
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.12em] text-blue-300">{modalidad.nombre}</p>
            <h2 className="mt-2 text-[1.5rem] font-extrabold leading-snug text-white sm:text-[1.75rem]">{plan.nombre}</h2>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5">
              <span className="text-[0.9rem] font-bold text-zinc-400">Desde</span>
              <span className="text-[3.2rem] font-extrabold leading-none tracking-[-0.04em] text-white sm:text-[4rem]">
                <Contador valor={plan[eleccion.modalidad]} moneda />
              </span>
              <span className="text-[0.95rem] font-bold text-zinc-400">{modalidad.unidad}</span>
            </p>
            <p className="mt-4 flex items-center gap-2 text-[0.93rem] font-bold tabular-nums text-white">
              <Clock size={17} aria-hidden className="shrink-0 text-blue-300" /> Entrega en {plan.plazo}
            </p>
          </div>

          <motion.div key={`${eleccion.plan}-${eleccion.modalidad}`} initial={{ opacity: 0.2, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: SUAVE }} className="mt-6 grid gap-6 border-t border-zinc-800 pt-6 md:grid-cols-2">
            <div className="min-w-0">
              <h3 className="text-[0.9rem] font-extrabold text-white">Lo que le entrego</h3>
              <ul className="mt-3 grid gap-2.5 text-[0.9rem]">
                {plan.entregables.map((entregable) => (
                  <li key={entregable} className="flex gap-2.5">
                    <Check size={16} aria-hidden className="mt-1 shrink-0 text-emerald-400" />
                    <span>{entregable}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <h3 className="text-[0.9rem] font-extrabold text-white">Qué incluye</h3>
              <dl className="mt-3 grid gap-2.5 text-[0.86rem]">
                {modalidad.incluye.map(([tema, detalle]) => (
                  <div key={tema}>
                    <dt className="font-bold text-white">{tema}</dt>
                    <dd className="text-zinc-400">{detalle}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href={whatsappLink(mensaje)} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde grow !text-[1rem]">
              <MessageCircle size={19} aria-hidden /> Cotizar este proyecto por WhatsApp
            </a>
            <button type="button" onClick={alAgendar} className="jz-boton jz-boton-blanco grow">
              <Phone size={18} aria-hidden /> Agendar llamada de 15 min
            </button>
          </div>
          <ul className="mt-5 grid gap-1 text-[0.8rem] tabular-nums text-zinc-500">
            {modalidad.condiciones.map((condicion) => (
              <li key={condicion}>{condicion}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
