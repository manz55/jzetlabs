import { EMAIL, WA_DIAGNOSTICO } from "@/data/site";
import { Logo } from "./Logo";

export function IconoWhatsApp() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

export function Pie() {
  return (
    <footer className="bg-noche text-white/80">
      <div className="contenedor py-8 flex flex-col items-center gap-4 text-sm">
        <div className="flex w-full flex-col sm:flex-row items-center justify-between gap-4">
          <Logo claro href="/" />
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2" aria-label="Pie de página">
            <a href="/web" className="hover:text-white">
              Páginas web
            </a>
            <a href="/precios/" className="hover:text-white">
              Precios y planes
            </a>
            <a href="/#proyectos" className="hover:text-white">
              Proyectos
            </a>
            <a href={WA_DIAGNOSTICO} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              WhatsApp
            </a>
            <a href={`mailto:${EMAIL}`} className="hover:text-white">
              {EMAIL}
            </a>
          </nav>
        </div>
        <p className="tabular-nums">© {new Date().getFullYear()} Jzet Labs · Guatemala</p>
      </div>
    </footer>
  );
}
