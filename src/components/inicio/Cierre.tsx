import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { Logo } from "@/components/Logo";
import { EMAIL, WA_DIAGNOSTICO, WHATSAPP_DISPLAY } from "@/data/site";

const ENLACES = [
  { href: "#sistemas", texto: "Sistemas en Vivo" },
  { href: "#trabajos", texto: "Proyectos Reales" },
  { href: "#ingenieria", texto: "Ingeniería y Proceso" },
  { href: "/precios", texto: "Planes y Precios" },
  { href: "/web", texto: "Páginas web" },
];

export function Cierre() {
  return (
    <div className="bg-[#18181B] text-zinc-300">
      <section id="contacto" aria-labelledby="contacto-titulo">
        <div className="jz-ancho grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-[0.75rem] font-bold uppercase tracking-[0.18em] text-[#FB923C]">Diagnóstico operativo sin costo</p>
            <h2 id="contacto-titulo" className="mt-4 text-[2rem] font-bold leading-tight text-white sm:text-[3rem]">
              Revisemos dónde se está trabando su operación.
            </h2>
            <p className="mt-5 max-w-xl text-[1.05rem]">
              Cuéntenos cómo trabaja hoy. Revisamos el proceso con usted y le decimos qué conviene sistematizar primero, con alcance, tiempos y precio por escrito.
            </p>
          </div>
          <div className="flex min-w-0 flex-col gap-3 lg:col-span-5">
            <a href={WA_DIAGNOSTICO} target="_blank" rel="noopener noreferrer" className="jz-boton jz-boton-verde">
              <MessageCircle size={19} aria-hidden /> WhatsApp {WHATSAPP_DISPLAY}
            </a>
            <a href="/precios" className="jz-boton jz-boton-oscuro">
              Ver planes y modalidades <ArrowRight size={19} aria-hidden />
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-800">
        <div className="jz-ancho py-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <Logo claro />
              <p className="mt-3 max-w-xs text-[0.9rem] text-zinc-400">Software y desarrollo web a la medida para empresas, clínicas y comercios en Guatemala.</p>
            </div>
            <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 text-[0.9rem] font-semibold">
              {ENLACES.map((enlace) => (
                <a key={enlace.href} href={enlace.href} className="inline-flex min-h-11 items-center hover:text-white hover:underline hover:underline-offset-4">
                  {enlace.texto}
                </a>
              ))}
            </nav>
            <ul className="text-[0.9rem] font-semibold">
              <li>
                <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center gap-2.5 hover:text-white">
                  <Mail size={17} aria-hidden /> {EMAIL}
                </a>
              </li>
              <li>
                <a href={WA_DIAGNOSTICO} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2.5 hover:text-white">
                  <MessageCircle size={17} aria-hidden /> {WHATSAPP_DISPLAY}
                </a>
              </li>
            </ul>
          </div>
          <p className="mt-8 border-t border-zinc-800 pt-6 text-[0.82rem] text-zinc-500">© {new Date().getFullYear()} Jzet Labs · Guatemala</p>
        </div>
      </footer>
    </div>
  );
}
