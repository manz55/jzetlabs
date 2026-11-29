import { useState } from "react";
import { Mail, MessageCircle } from "lucide-react";
import { Modal } from "@/components/Modal";
import { MarcaViva } from "@/components/marca/MarcaViva";
import { EMAIL, WA_HOLA, WHATSAPP_DISPLAY, whatsappLink } from "@/data/site";
import { DOCUMENTOS, VIGENCIA, type DocumentoId } from "./legales";

const NAVEGACION = [
  { href: "/#proyectos", texto: "Proyectos Reales" },
  { href: "/#pruebas", texto: "Pruebas en Vivo" },
  { href: "/#tecnologia", texto: "Tecnologías y Plazos" },
  { href: "/#ventajas", texto: "Comparativa Agencias" },
  { href: "/precios/#configurador", texto: "Cotizador y Planes" },
];

const SOLUCIONES = [
  { href: "/precios/?proyecto=web#configurador", texto: "Páginas Web Comerciales" },
  { href: "/precios/?proyecto=tienda#configurador", texto: "Tiendas en Línea" },
  { href: "/precios/?proyecto=sistema#configurador", texto: "Sistemas Internos a la Medida" },
  { href: "/precios/?extra=whatsapp#configurador", texto: "Automatización WhatsApp" },
  { href: whatsappLink("Hola, Joshua. Quiero cotizar mantenimiento para mi página web."), texto: "Mantenimiento Web" },
];

const ENLACE = "inline-flex min-h-10 items-center text-left text-[0.9rem] font-medium text-zinc-400 transition-colors hover:text-white";

function Columna({ titulo, enlaces }: { titulo: string; enlaces: { href: string; texto: string }[] }) {
  return (
    <nav aria-label={titulo} className="min-w-0">
      <h2 className="text-[0.8rem] font-bold uppercase !tracking-[0.1em] text-white">{titulo}</h2>
      <ul className="mt-3">
        {enlaces.map(({ href, texto }) => {
          const externo = href.startsWith("https://");
          return (
            <li key={texto}>
              <a href={href} target={externo ? "_blank" : undefined} rel={externo ? "noopener noreferrer" : undefined} className={ENLACE}>
                {texto}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Pie() {
  const [abierto, setAbierto] = useState<DocumentoId | null>(null);
  const documento = DOCUMENTOS.find(({ id }) => id === abierto);

  return (
    <footer className="mt-auto bg-[#09090B] text-zinc-300">
      <div className="jz-ancho py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.15fr] lg:gap-8">
          <div className="min-w-0">
            <MarcaViva claro href="/" />
            <p className="mt-3 max-w-xs text-[0.9rem] text-zinc-400">Ingeniería web y software en Ciudad de Guatemala: páginas, tiendas en línea y sistemas internos a la medida.</p>
            <a href={`mailto:${EMAIL}`} className={`${ENLACE} mt-3 flex gap-2.5 break-all`}>
              <Mail size={17} aria-hidden className="shrink-0" /> {EMAIL}
            </a>
            <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className={`${ENLACE} flex gap-2.5 tabular-nums`}>
              <MessageCircle size={17} aria-hidden className="shrink-0" /> WhatsApp {WHATSAPP_DISPLAY}
            </a>
          </div>
          <Columna titulo="Navegación" enlaces={NAVEGACION} />
          <Columna titulo="Soluciones" enlaces={SOLUCIONES} />
          <div className="min-w-0">
            <h2 className="text-[0.8rem] font-bold uppercase !tracking-[0.1em] text-white">Marco legal</h2>
            <ul className="mt-3">
              {DOCUMENTOS.map(({ id, titulo }) => (
                <li key={id}>
                  <button type="button" aria-haspopup="dialog" onClick={() => setAbierto(id)} className={`${ENLACE} py-1 leading-snug`}>
                    {titulo}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-10 border-t border-zinc-800 pt-6 text-[0.8rem] leading-relaxed tabular-nums text-zinc-500">
          © {new Date().getFullYear()} Jzet Labs, Ciudad de Guatemala, Guatemala. Todos los derechos reservados. Los nombres de agencias, bancos y marcas mencionadas en comparativas o demostraciones pertenecen a sus respectivos propietarios y se citan únicamente con fines ilustrativos y de referencia comercial. Los precios mostrados son estimaciones base sujetas a cotización formal por escrito.
        </p>
      </div>

      <Modal abierto={Boolean(documento)} alCerrar={() => setAbierto(null)} titulo={documento?.titulo ?? "Marco legal"} ancho="sm:w-[min(44rem,92vw)]">
        {documento && (
          <article key={documento.id} className="p-6 text-left text-slate-600 sm:p-9">
            <h2 className="pr-10 text-[1.5rem] font-extrabold leading-snug text-[#09090B]">{documento.titulo}</h2>
            <p className="mt-2 text-[0.95rem] font-medium">{documento.resumen}</p>
            <p className="mt-1 text-[0.8rem] tabular-nums text-slate-500">{VIGENCIA}</p>
            {documento.apartados.map(({ titulo, parrafos }) => (
              <section key={titulo} className="mt-6">
                <h3 className="text-[1rem] font-extrabold text-[#09090B]">{titulo}</h3>
                {parrafos.map((parrafo) => (
                  <p key={parrafo} className="mt-2 text-[0.92rem] leading-relaxed tabular-nums">
                    {parrafo}
                  </p>
                ))}
              </section>
            ))}
            <button type="button" onClick={() => setAbierto(null)} className="jz-boton jz-boton-tinta mt-7 w-full">
              Cerrar
            </button>
          </article>
        )}
      </Modal>
    </footer>
  );
}
