import { useEffect, useReducer, useState } from "react";
import { CheckCircle } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import { CLUB_INICIAL, nuevoSocio, reducirClub, socioDe, type DatosAlta } from "./club";
import {
  BUSQUEDA_INICIAL,
  type Busqueda,
  type DatosSolicitud,
  type Estadia,
  type Nivel,
  type Pago,
  type ResortId,
} from "./datos";
import { DORADO_COLOR, LogoCoralis } from "./piezas";
import AltaSocio from "./AltaSocio";
import { ModalRecarga } from "./ModalesPortal";
import ModalReserva from "./ModalReserva";
import VistaPortada from "./VistaPortada";
import VistaPortal, { type PestanaPortal } from "./VistaPortal";
import VistaPanel from "./VistaPanel";
import "./tiempo.css";

type Vista = "portada" | "portal" | "panel";

const VISTAS: { id: Vista; texto: string; textoCorto: string }[] = [
  { id: "portada", texto: "Destinos y Membresías", textoCorto: "Destinos" },
  { id: "portal", texto: "Portal del Socio", textoCorto: "Portal Socio" },
  { id: "panel", texto: "Panel Club y Reservas", textoCorto: "Panel Club" },
];

const ANCLAS = [
  ["#sedes", "Sedes y Resorts"],
  ["#como-funciona", "Cómo Funciona"],
  ["#membresias", "Membresías"],
  ["#alianzas", "Alianzas"],
  ["#preguntas", "Preguntas"],
];

const SOCIO_DE_PORTADA = "s1";
const NIVEL_SUGERIDO: Nivel = "Gold";
const DURACION_AVISO_MS = 3800;

export default function TiempoDemo() {
  const [vista, setVista] = useState<Vista>(() => (location.hash === "#panel" ? "panel" : "portada"));
  const [pestana, setPestana] = useState<PestanaPortal>("carne");
  const [busqueda, setBusqueda] = useState<Busqueda>(BUSQUEDA_INICIAL);
  const [nivelDeAlta, setNivelDeAlta] = useState<Nivel | null>(null);
  const [reserva, setReserva] = useState<{ resortId: ResortId; busqueda: Busqueda } | null>(null);
  const [recargando, setRecargando] = useState(false);
  const [club, despachar] = useReducer(reducirClub, CLUB_INICIAL);
  const [socioId, setSocioId] = useState(SOCIO_DE_PORTADA);
  const [aviso, setAviso] = useState<{ texto: string } | null>(null);
  const socio = socioDe(club, socioId);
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

  function explorar(nueva: Busqueda) {
    setBusqueda(nueva);
    setPestana("explorar");
    cambiarVista("portal");
  }

  function crearSocio(datos: DatosAlta) {
    const nuevo = nuevoSocio(club, datos);
    despachar({ tipo: "afiliar", socio: nuevo });
    return nuevo;
  }

  function confirmarReserva(estadia: Estadia, pago?: Pago) {
    despachar({ tipo: "reservar", estadia, pago });
    setReserva(null);
    setPestana("viajes");
    cambiarVista("portal");
    avisar(
      pago?.estado === "pendiente"
        ? `Reserva ${estadia.id} apartada. Pague en sala para sumar sus puntos.`
        : `Reserva ${estadia.id} confirmada en ${estadia.villa}.`,
    );
  }

  function abrirRecarga() {
    setReserva(null);
    setPestana("viajes");
    cambiarVista("portal");
    setRecargando(true);
  }

  function enviarRecarga(datos: DatosSolicitud) {
    despachar({ tipo: "solicitar", socioId, datos });
    setRecargando(false);
    avisar("Recarga enviada. Los puntos se acreditan cuando el Club la apruebe.");
  }

  function entrarComo(id: string) {
    setNivelDeAlta(null);
    setSocioId(id);
    setPestana("carne");
    cambiarVista("portal");
    avisar("Su membresía está activa. Este es su carné digital.");
  }

  return (
    <div className="coralis min-h-screen overflow-x-clip">
      <BandaDemos />
      <Navbar
        vista={vista}
        rol={
          vista === "portal"
            ? { largo: `Contrato #${socio.contrato}, ${socio.nivel}`, corto: socio.nivel }
            : { largo: "Recepción y Control de Socios", corto: "Recepción" }
        }
        onCambiar={cambiarVista}
        onAfiliar={() => setNivelDeAlta(NIVEL_SUGERIDO)}
      />

      {vista === "portada" && (
        <VistaPortada
          busqueda={busqueda}
          onExplorar={explorar}
          onReservar={(resortId, actual) => setReserva({ resortId, busqueda: actual })}
          onAfiliar={(nivel) => setNivelDeAlta(nivel ?? NIVEL_SUGERIDO)}
        />
      )}
      {vista === "portal" && (
        <VistaPortal
          club={club}
          socio={socio}
          pestana={pestana}
          onPestana={setPestana}
          busqueda={busqueda}
          onBusqueda={setBusqueda}
          onElegirSocio={setSocioId}
          onReservar={(resortId) => setReserva({ resortId, busqueda })}
          onRecargar={() => setRecargando(true)}
          despachar={despachar}
          avisar={avisar}
        />
      )}
      {vista === "panel" && <VistaPanel club={club} despachar={despachar} avisar={avisar} />}

      {reserva && (
        <ModalReserva
          club={club}
          socio={socio}
          resortId={reserva.resortId}
          busqueda={reserva.busqueda}
          alConfirmar={confirmarReserva}
          alRecargar={abrirRecarga}
          alAfiliar={
            vista === "portada"
              ? () => {
                  setReserva(null);
                  setNivelDeAlta(NIVEL_SUGERIDO);
                }
              : undefined
          }
          alCerrar={() => setReserva(null)}
        />
      )}

      {recargando && <ModalRecarga club={club} socio={socio} alEnviar={enviarRecarga} alCerrar={() => setRecargando(false)} />}

      {nivelDeAlta && (
        <AltaSocio nivelInicial={nivelDeAlta} crearSocio={crearSocio} alEntrar={entrarComo} alCerrar={() => setNivelDeAlta(null)} />
      )}

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:justify-end">
        {aviso && (
          <p className="flex max-w-md items-start gap-2.5 rounded-2xl bg-[var(--carbon)] px-4 py-3.5 text-[0.86rem] font-semibold text-white shadow-xl">
            <CheckCircle size={18} className="mt-px shrink-0" style={{ color: DORADO_COLOR }} />
            {aviso.texto}
          </p>
        )}
      </div>

      {vista !== "panel" && <CierreJzet demo="tiempo compartido" />}
      <footer className="bg-[var(--carbon)] px-5 py-10 text-center text-sm text-white/55">
        <span className="text-white/80">Coralis Vacation Club</span>. Sitio desarrollado por{" "}
        <span style={{ color: DORADO_COLOR }}>Jzet Labs</span>
      </footer>
    </div>
  );
}

function Navbar({
  vista,
  rol,
  onCambiar,
  onAfiliar,
}: {
  vista: Vista;
  rol: { largo: string; corto: string };
  onCambiar: (v: Vista) => void;
  onAfiliar: () => void;
}) {
  const esPortada = vista === "portada";
  return (
    <nav className="sticky top-0 z-30 border-b border-[var(--linea)] bg-[rgba(250,250,249,0.96)] backdrop-blur-md">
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
            <button type="button" className="c-btn c-btn-turquesa whitespace-nowrap" onClick={onAfiliar}>
              Hacerme Socio
            </button>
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
