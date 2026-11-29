import { motion } from "framer-motion";
import { Cloud, Database, Layers, ShieldCheck, Smartphone } from "lucide-react";
import { AL_VERSE, ENTRADA, ESCALONADO, SUAVE } from "./movimiento";
import { Encabezado } from "./piezas";

const STACK = [
  { Icono: Layers, nombre: "Next.js & React", beneficio: "Páginas pensadas para cargar en menos de 2 segundos en el celular de su cliente." },
  { Icono: ShieldCheck, nombre: "TypeScript", beneficio: "Código sólido: los errores se detectan antes de publicar, no cuando alguien está usando el sistema." },
  { Icono: Smartphone, nombre: "Tailwind CSS", beneficio: "La misma interfaz se acomoda bien en móvil y en escritorio." },
  { Icono: Database, nombre: "Supabase & PostgreSQL", beneficio: "Base de datos segura, con accesos por usuario y respaldos." },
  { Icono: Cloud, nombre: "Vercel", beneficio: "Su sitio queda disponible en la nube de forma continua." },
];

const DIAS_DE_LA_ESCALA = 30;

const PLAZOS = [
  { proyecto: "Sitio Web Comercial", plazo: "5 a 10 días hábiles", desde: 5, hasta: 10, incluye: "Diseño, estructura comercial, dominio propio y publicación." },
  { proyecto: "Tienda en Línea / Catálogo con Pedidos", plazo: "2 a 3 semanas", desde: 10, hasta: 15, incluye: "Variantes, cálculo de envío, carrito y panel de productos." },
  { proyecto: "Sistema Interno a la Medida", plazo: "3 a 6 semanas", desde: 15, hasta: 30, incluye: "Portal de usuarios, panel administrativo, roles y exportación de reportes." },
];

export function Tecnologia() {
  return (
    <section id="tecnologia" className="border-b border-slate-200 bg-[#F8FAFC]" aria-labelledby="tecnologia-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="tecnologia-titulo" antetitulo="Tecnología y plazos" titulo="Con qué lo construyo y cuánto tarda">
          Herramientas actuales, explicadas por lo que le resuelven a su negocio.
        </Encabezado>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
          <motion.ul {...AL_VERSE} variants={ESCALONADO} className="grid gap-3">
            {STACK.map(({ Icono, nombre, beneficio }) => (
              <motion.li key={nombre} variants={ENTRADA} className="flex min-w-0 gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <Icono size={22} aria-hidden className="mt-0.5 shrink-0 text-[#1D4ED8]" />
                <div className="min-w-0">
                  <h3 className="text-[1.05rem] font-extrabold">{nombre}</h3>
                  <p className="mt-1 text-[0.94rem] text-slate-600">{beneficio}</p>
                </div>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div {...AL_VERSE} variants={ESCALONADO} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:sticky lg:top-24">
            <h3 className="text-[1.25rem] font-extrabold">Tiempos reales de entrega</h3>
            <ol className="mt-5 grid gap-4">
              {PLAZOS.map(({ proyecto, plazo, desde, hasta, incluye }) => (
                <motion.li key={proyecto} variants={ENTRADA} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
                  <p className="text-[0.875rem] font-bold text-slate-600">{proyecto}</p>
                  <p className="mt-1 text-[1.6rem] font-extrabold tracking-[-0.03em] tabular-nums text-[#09090B]">{plazo}</p>
                  <div aria-hidden className="relative mt-3 h-1.5 rounded-full bg-slate-200">
                    <motion.span
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: 0.2, ease: SUAVE }}
                      className="absolute inset-y-0 origin-left rounded-full bg-[#1D4ED8]"
                      style={{ left: `${(desde / DIAS_DE_LA_ESCALA) * 100 - 8}%`, right: `${100 - (hasta / DIAS_DE_LA_ESCALA) * 100}%` }}
                    />
                  </div>
                  <p className="mt-3 text-[0.9rem] text-slate-600">{incluye}</p>
                </motion.li>
              ))}
            </ol>
            <p className="mt-4 text-[0.84rem] text-slate-500">Los días se cuentan desde que recibo sus textos, fotos e información. El alcance y la fecha quedan por escrito.</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
