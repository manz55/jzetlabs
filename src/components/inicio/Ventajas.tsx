import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Code2, GitBranch, MapPin, UserRound, Wallet, type LucideIcon } from "lucide-react";
import { AL_VERSE, ENTRADA, ESCALONADO } from "./movimiento";
import { Antetitulo, PuntoVivo } from "./piezas";

const EN_GUATEMALA = ["Quetzales y dólares", "DPI", "NIT", "IGSS", "VisaCuotas", "Flujos por WhatsApp"];

const ENTREGA = [
  { semana: "Semana 1", avance: "Recibe su enlace privado" },
  { semana: "Cada semana", avance: "Ve el avance funcionando" },
  { semana: "Antes de publicar", avance: "Usted lo prueba y pide ajustes" },
];

function Tarjeta({ Icono, titulo, texto, oscura = false, className, children }: { Icono: LucideIcon; titulo: string; texto: string; oscura?: boolean; className: string; children: ReactNode }) {
  return (
    <motion.li variants={ENTRADA} className={`flex min-w-0 ${className}`}>
      <div className={`jz-brillo relative flex w-full flex-col overflow-hidden rounded-3xl border p-6 hover:-translate-y-1 sm:p-8 ${oscura ? "jz-resplandor border-slate-800 bg-[#09090B]" : "border-slate-200 bg-[#F8FAFC]"}`}>
        <span aria-hidden className={`grid h-12 w-12 place-items-center rounded-2xl ${oscura ? "bg-[#2563EB] text-white" : "border border-slate-200 bg-white text-[#2563EB]"}`}>
          <Icono size={22} />
        </span>
        <h3 className={`mt-5 text-[1.35rem] font-extrabold sm:text-[1.5rem] ${oscura ? "text-white" : ""}`}>{titulo}</h3>
        <p className={`mt-3 ${oscura ? "text-slate-300" : "text-slate-600"}`}>{texto}</p>
        <div className="mt-auto pt-6">{children}</div>
      </div>
    </motion.li>
  );
}

export function Ventajas() {
  return (
    <section id="como-trabajamos" aria-labelledby="como-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <motion.div {...AL_VERSE} variants={ENTRADA} className="max-w-3xl">
          <Antetitulo>Cómo trabajamos</Antetitulo>
          <h2 id="como-titulo" className="mt-3 text-[2rem] font-extrabold sm:text-[2.75rem]">
            Ingeniería directa, sin capas en medio
          </h2>
        </motion.div>

        <motion.ul {...AL_VERSE} viewport={{ once: true, amount: 0.1 }} variants={ESCALONADO} className="mt-10 grid gap-5 lg:grid-cols-12">
          <Tarjeta
            Icono={Code2}
            titulo="Trato directo con quien programa"
            texto="Habla con Joshua Zet, quien diseña, programa y publica su sistema. Sin intermediarios ni vendedores."
            oscura
            className="lg:col-span-7"
          >
            <div className="grid max-w-md gap-2">
              <p className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 font-semibold text-white">
                <UserRound size={18} aria-hidden className="text-slate-300" /> Usted y su equipo
              </p>
              <p className="flex items-center gap-2.5 pl-4 text-[0.82rem] font-semibold text-emerald-300">
                <ArrowDown size={16} aria-hidden /> Conversación directa
              </p>
              <p className="flex items-center gap-3 rounded-xl border border-blue-500/50 bg-blue-600/15 px-4 py-3 font-semibold text-white">
                <Code2 size={18} aria-hidden className="text-blue-300" />
                <span className="min-w-0 flex-1">Joshua Zet, programación</span>
                <PuntoVivo />
              </p>
            </div>
          </Tarjeta>

          <Tarjeta
            Icono={Wallet}
            titulo="Sin rentas eternas por usuario"
            texto="Con pago único, el desarrollo se paga una vez y cada usuario adicional también. Después del primer año se renueva el servidor cada año. Los módulos y cambios nuevos se cotizan aparte."
            className="lg:col-span-5"
          >
            <dl className="grid gap-2 text-[0.875rem]">
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                <dt className="font-bold tabular-nums text-[#0F172A]">Año 1</dt>
                <dd className="text-slate-600">Desarrollo y usuarios, con servidor incluido</dd>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
                <dt className="font-bold tabular-nums text-[#047857]">Año 2 en adelante</dt>
                <dd className="text-slate-700">Renovación anual del servidor</dd>
              </div>
            </dl>
            <p className="mt-3 text-[0.82rem] text-slate-500">
              También hay suscripción mensual si le conviene más.{" "}
              <a href="/precios" className="font-bold text-[#2563EB] underline underline-offset-4">
                Compare las modalidades
              </a>
            </p>
          </Tarjeta>

          <Tarjeta
            Icono={MapPin}
            titulo="Hecho para operar en Guatemala"
            texto="Los formularios, los cobros y los reportes siguen las reglas y los medios que usted ya usa aquí."
            className="lg:col-span-5"
          >
            <ul className="flex flex-wrap gap-2">
              {EN_GUATEMALA.map((item) => (
                <li key={item} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[0.84rem] font-semibold text-[#0F172A]">
                  {item}
                </li>
              ))}
            </ul>
          </Tarjeta>

          <Tarjeta
            Icono={GitBranch}
            titulo="Avances reales cada semana"
            texto="Desde la primera semana tiene un enlace privado en vivo para revisar lo que ya funciona."
            className="lg:col-span-7"
          >
            <ol className="grid gap-2 sm:grid-cols-3">
              {ENTREGA.map(({ semana, avance }, i) => (
                <li key={semana} className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="flex items-center gap-2 text-[0.78rem] font-bold tabular-nums text-[#2563EB]">
                    {i === 0 && <PuntoVivo />}
                    {semana}
                  </p>
                  <p className="mt-1 text-[0.875rem] font-medium text-[#0F172A]">{avance}</p>
                </li>
              ))}
            </ol>
          </Tarjeta>
        </motion.ul>
      </div>
    </section>
  );
}
