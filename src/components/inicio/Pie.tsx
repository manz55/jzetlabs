import { Mail, MessageCircle } from "lucide-react";
import { MarcaViva } from "@/components/marca/MarcaViva";
import { EMAIL, WA_HOLA, WHATSAPP_DISPLAY } from "@/data/site";
import { ENLACES } from "./enlaces";

export function Pie() {
  return (
    <footer className="bg-[#09090B] text-zinc-300">
      <div className="jz-ancho py-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <MarcaViva claro />
          <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 text-[0.9rem] font-bold">
            {[...ENLACES, { href: "/web", texto: "Páginas web" }].map((enlace) => (
              <a key={enlace.href} href={enlace.href} className="inline-flex min-h-11 items-center hover:text-white">
                {enlace.texto}
              </a>
            ))}
          </nav>
          <ul className="text-[0.9rem] font-bold">
            <li>
              <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center gap-2.5 hover:text-white">
                <Mail size={17} aria-hidden /> {EMAIL}
              </a>
            </li>
            <li>
              <a href={WA_HOLA} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2.5 tabular-nums hover:text-white">
                <MessageCircle size={17} aria-hidden /> WhatsApp {WHATSAPP_DISPLAY}
              </a>
            </li>
          </ul>
        </div>
        <p className="mt-8 border-t border-zinc-800 pt-6 text-[0.84rem] tabular-nums text-zinc-500">© {new Date().getFullYear()} Jzet Labs · Guatemala</p>
      </div>
    </footer>
  );
}
