import { useEffect, useReducer, useState } from "react";
import { CheckCircle } from "lucide-react";
import { BandaDemos } from "../comun";
import { CLUB_INICIAL, contratoCorto, prepararReserva, reducirClub } from "./club";
import type { ResortId } from "./datos";
import { DORADO_COLOR, LogoCoralis } from "./piezas";
import VistaPortada from "./VistaPortada";
import VistaPortal from "./VistaPortal";
import VistaPanel from "./VistaPanel";
import "./tiempo.css";

type Vista = "portada" | "portal" | "panel";

const VISTAS: { id: Vista; texto: string; textoCorto: string }[] = [
  { id: "portada", texto: "Destinos y Membresías", textoCorto: "Destinos" },
  { id: "portal", texto: "Portal del Socio", textoCorto: "Portal Socio" },
  { id: "panel", texto: "Panel Club y Reservas", textoCorto: "Panel Club" },
];

const ANCLAS = [
  ["#resorts", "Resorts"],
  ["#como-funciona", "Cómo Funciona"],
  ["#membresias", "Membresías"],
  ["#intercambios", "Intercambios"],
];

const SOCIO_DE_PORTADA = "s1";
const DURACION_AVISO_MS = 3800;

export default function TiempoDemo() {
  const [vista, setVista] = useState<Vista>("portada");
  const [club, despachar] = useReducer(reducirClub, CLUB_INICIAL);
  const [socioId, setSocioId] = useState(SOCIO_DE_PORTADA);
  const [aviso, setAviso] = useState<{ texto: string } | null>(null);
  const socio = club.socios.find((s) => s.id === socioId)!;
  const avisar = (texto: string) => setAviso({ texto });

  useEffect(() => {
    if (!aviso) return;
    const espera = setTimeout(() => setAviso(null), DURACION_AVISO_MS);
    return () => clearTimeout(espera);
  }, [aviso]);

  function cambiarVista(siguiente: Vista) {
    setVista(siguiente);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function reservar(resortId: ResortId, temporada: string) {
    const resultado = prepararReserva(club, SOCIO_DE_PORTADA, resortId, temporada);
    if ("error" in resultado) {
      avisar(resultado.error);
      return;
    }
    despachar({ tipo: "reservar", estadia: resultado.estadia });
    setSocioId(SOCIO_DE_PORTADA);
    cambiarVista("portal");
    avisar(`Semana reservada en ${resultado.estadia.villa}.`);
  }

  const rol =
    vista === "portal"
      ? { largo: `Contrato ${contratoCorto(socio)} · Nivel ${socio.nivel}`, corto: `${contratoCorto(socio)} · ${socio.nivel}` }
      : { largo: "Recepción y Control de Socios", corto: "Recepción" };

  return (
    <div className="coralis min-h-screen overflow-x-clip">
      <BandaDemos />
      <Navbar vista={vista} rol={rol} onCambiar={cambiarVista} />

      {vista === "portada" && <VistaPortada onReservar={reservar} />}
      {vista === "portal" && (
        <VistaPortal club={club} socio={socio} onElegirSocio={setSocioId} despachar={despachar} avisar={avisar} />
      )}
      {vista === "panel" && <VistaPanel club={club} despachar={despachar} avisar={avisar} />}

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:justify-end">
        {aviso && (
          <p className="flex max-w-md items-start gap-2.5 rounded-2xl bg-[var(--carbon)] px-4 py-3.5 text-[0.86rem] font-semibold text-white shadow-xl">
            <CheckCircle size={18} className="mt-px shrink-0" style={{ color: DORADO_COLOR }} />
            {aviso.texto}
          </p>
        )}
      </div>

      <footer className="bg-[var(--carbon)] px-5 py-10 text-center text-sm text-white/55">
        <span className="text-white/80">Coralis Vacation Club</span> · Sitio desarrollado por{" "}
        <span style={{ color: DORADO_COLOR }}>Jzet Labs</span>
      </footer>
    </div>
  );
}

function Navbar({
  vista,
  rol,
  onCambiar,
}: {
  vista: Vista;
  rol: { largo: string; corto: string };
  onCambiar: (v: Vista) => void;
}) {
  const esPortada = vista === "portada";
  return (
    <nav className="sticky top-0 z-40 border-b border-[var(--linea)] bg-[rgba(250,250,249,0.96)] backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-2.5 sm:px-6 xl:grid-cols-[1fr_auto_1fr]">
        <LogoCoralis size="sm" />

        <div className="col-span-2 row-start-2 flex min-w-0 justify-center xl:col-span-1 xl:col-start-2 xl:row-start-1">
          <div className="flex max-w-full items-center gap-0.5 rounded-full bg-[#eeedeb] p-1">
            {VISTAS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onCambiar(v.id)}
                aria-current={vista === v.id ? "page" : undefined}
                aria-label={v.texto}
                className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                  vista === v.id ? "bg-[var(--carbon)] text-white" : "c-suave hover:text-[var(--carbon)]"
                }`}
              >
                <span className="sm:hidden">{v.textoCorto}</span>
                <span className="hidden sm:inline">{v.texto}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="col-start-2 row-start-1 flex min-w-0 items-center justify-end xl:col-start-3">
          {esPortada ? (
            <a
              href="#resorts"
              className="c-btn c-btn-turquesa whitespace-nowrap"
            >
              Reservar semana
            </a>
          ) : (
            <span className="c-insignia whitespace-nowrap border border-[#b4530940] bg-[#b4530914] !py-1.5 text-[#92400e]">
              <span className="sm:hidden">{rol.corto}</span>
              <span className="hidden sm:inline">{rol.largo}</span>
            </span>
          )}
        </div>
      </div>
      {esPortada && (
        <div className="hidden justify-center gap-7 border-t border-[var(--linea)] py-2 text-[0.82rem] font-semibold lg:flex">
          {ANCLAS.map(([href, texto]) => (
            <a key={href} href={href} className="c-suave transition hover:text-[var(--carbon)]">
              {texto}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
