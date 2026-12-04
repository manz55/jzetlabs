import { motion } from "framer-motion";
import { AL_VERSE, ENTRADA, ESCALONADO } from "./movimiento";
import { Encabezado } from "./piezas";

const PASOS = [
  { titulo: "Diagnóstico y estructura", detalle: "Me cuenta cómo atiende hoy y dónde se le van clientes. Le propongo por escrito qué incluir y cuánto cuesta." },
  { titulo: "Diseño y carga de catálogo o servicios", detalle: "Armo su página con sus fotos, precios, horarios y formas de pago, y usted la revisa antes de publicar." },
  { titulo: "Publicación y capacitación", detalle: "La publico y le enseño en una sesión corta a usar el panel desde su celular." },
];

const CUENTAS = [
  { negocio: "Jardín de eventos", cuenta: "Si cada evento le deja Q6,000, con uno cubre un sistema desde Q5,500." },
  { negocio: "Clínica o consultorio", cuenta: "Si cada paciente nuevo le deja Q450 al mes, con dos cubre la cuota de un sistema de Q890 al mes." },
  { negocio: "Tienda o ferretería", cuenta: "Si cada cliente nuevo le deja Q1,600 de ganancia, con dos cubre una tienda desde Q3,200." },
];

export function Proceso() {
  return (
    <section id="proceso" className="border-b border-slate-200 bg-[#F8FAFC]" aria-labelledby="proceso-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="proceso-titulo" antetitulo="Cómo trabajo" titulo="Tres pasos y queda funcionando">
          Sin palabras técnicas: usted me da la información y yo me encargo del resto.
        </Encabezado>

        <motion.ol {...AL_VERSE} variants={ESCALONADO} className="mt-10 grid gap-4 lg:grid-cols-3">
          {PASOS.map(({ titulo, detalle }, i) => (
            <motion.li key={titulo} variants={ENTRADA} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6">
              <span aria-hidden className="grid size-10 place-items-center rounded-full bg-[#09090B] text-[0.95rem] font-extrabold tabular-nums text-white">{i + 1}</span>
              <h3 className="mt-4 text-[1.15rem] font-extrabold text-[#09090B]">{titulo}</h3>
              <p className="mt-2 text-[0.95rem] font-medium text-slate-600">{detalle}</p>
            </motion.li>
          ))}
        </motion.ol>

        <motion.div {...AL_VERSE} variants={ENTRADA} className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 sm:p-9">
          <h3 className="max-w-2xl text-[1.5rem] font-extrabold leading-snug text-[#09090B] sm:text-[1.9rem]">Con uno o dos clientes nuevos que le entren por la web, el sistema empieza a pagarse solo</h3>
          <dl className="mt-6 grid gap-5 md:grid-cols-3">
            {CUENTAS.map(({ negocio, cuenta }) => (
              <div key={negocio} className="min-w-0 border-t border-slate-200 pt-4">
                <dt className="text-[0.95rem] font-extrabold text-[#09090B]">{negocio}</dt>
                <dd className="mt-1.5 text-[0.92rem] font-medium tabular-nums text-slate-600">{cuenta}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[0.84rem] text-slate-500">
            Son cuentas de ejemplo, no una garantía de ventas: hágala con lo que le deja a usted cada cliente.{" "}
            <a href="/precios/" className="font-bold text-[#1D4ED8] underline underline-offset-4">Ver precios</a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
