import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Flower2, LayoutDashboard, UserRound, type LucideIcon } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import { Admin } from "./Admin";
import { CLIENTA, masDias, useAura, type TratamientoId } from "./datos";
import { Estudio, type Eleccion } from "./Estudio";
import { Perfil } from "./Perfil";
import "./aura.css";

export type Vista = "estudio" | "perfil" | "panel";

const leerVista = (): Vista => (location.hash === "#perfil" ? "perfil" : location.hash === "#panel" ? "panel" : "estudio");

const TITULOS: Record<Vista, string> = {
  estudio: "Aura Estética & Beauty Studio | Demo de Jzet Labs",
  perfil: "Mi Perfil, Aura Estética",
  panel: "Administración, Aura Estética",
};

const ANCLAS = [
  { id: "tratamientos", nombre: "Tratamientos y paquetes" },
  { id: "agendar", nombre: "Agendar" },
  { id: "estudio", nombre: "El estudio" },
];

export const irASeccion = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

export default function AuraDemo() {
  const aura = useAura();
  const [vista, setVista] = useState<Vista>(leerVista);
  const [eleccion, setEleccion] = useState<Eleccion>({ tratamientoId: "facial", sesiones: 1, usarPaquete: false });
  const seccionPendiente = useRef("");

  useEffect(() => {
    const cambio = () => setVista(leerVista());
    addEventListener("hashchange", cambio);
    addEventListener("popstate", cambio);
    return () => {
      removeEventListener("hashchange", cambio);
      removeEventListener("popstate", cambio);
    };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [vista]);

  useEffect(() => {
    document.title = TITULOS[vista];
    const id = seccionPendiente.current;
    if (!id || vista !== "estudio") return;
    const t = window.setTimeout(() => {
      seccionPendiente.current = "";
      irASeccion(id);
    }, 80);
    return () => window.clearTimeout(t);
  }, [vista]);

  function irAVista(nueva: Vista) {
    if (nueva === vista) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    history.pushState(null, "", nueva === "estudio" ? location.pathname : `#${nueva}`);
    setVista(nueva);
  }

  function reservar(tratamientoId: TratamientoId) {
    setEleccion({ tratamientoId, sesiones: 1, usarPaquete: false });
    seccionPendiente.current = "agendar";
    irAVista("estudio");
  }

  const hoy = masDias(0);
  const misCitas = aura.citas.filter((c) => c.clienta === CLIENTA && c.fecha >= hoy && c.estado !== "finalizada").length;
  const porConfirmar = aura.citas.filter((c) => c.fecha >= hoy && c.estado === "pendiente").length;

  const vistas: { id: Vista; nombre: string; corto: string; Icono: LucideIcon; cuenta: number }[] = [
    { id: "estudio", nombre: "Estudio y Servicios", corto: "Estudio", Icono: Flower2, cuenta: 0 },
    { id: "perfil", nombre: "Mi Perfil", corto: "Mi Perfil", Icono: UserRound, cuenta: misCitas },
    { id: "panel", nombre: "Administración", corto: "Admin", Icono: LayoutDashboard, cuenta: porConfirmar },
  ];

  return (
    <>
      <div className="relative z-50">
        <BandaDemos />
      </div>
      <div className="aura min-h-screen overflow-x-clip">
        <header className="sticky top-0 z-30 border-b border-[var(--arena)] bg-[#FAF8F5]/95 backdrop-blur">
          <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
            <button type="button" onClick={() => irAVista("estudio")} className="min-w-0 justify-self-start text-left leading-none" aria-label="Aura, ir al estudio">
              <span className="titular block text-[1.9rem] font-semibold">Aura</span>
              <span className="block text-[0.7rem] font-semibold text-[var(--suave)]">Estética & Beauty Studio</span>
            </button>

            <nav aria-label="Vistas del sistema" className="order-last col-span-2 flex min-w-0 justify-center lg:order-none lg:col-span-1">
              <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-[#F1ECE6] p-1.5 [scrollbar-width:none]">
                {vistas.map(({ id, nombre, corto, Icono, cuenta }) => (
                  <button key={id} type="button" aria-current={vista === id ? "page" : undefined} aria-label={nombre} onClick={() => irAVista(id)} className="vista-pildora">
                    <Icono size={16} strokeWidth={1.5} aria-hidden className="max-[420px]:hidden" />
                    <span className="sm:hidden">{corto}</span>
                    <span className="max-sm:hidden">{nombre}</span>
                    {cuenta > 0 && <span className="vista-cuenta">{cuenta}</span>}
                  </button>
                ))}
              </div>
            </nav>

            <div className="flex min-h-10 items-center justify-end">
              {vista === "estudio" && (
                <button type="button" onClick={() => irASeccion("agendar")} className="boton boton-tinta boton-chico">
                  Agendar mi cita
                </button>
              )}
            </div>
          </div>
          {vista === "estudio" && (
            <nav aria-label="Secciones del estudio" className="flex justify-center gap-6 overflow-x-auto border-t border-[var(--arena)] px-4 py-2 text-[0.82rem] font-semibold whitespace-nowrap max-sm:justify-start">
              {ANCLAS.map((a) => (
                <button key={a.id} type="button" onClick={() => irASeccion(a.id)} className="cursor-pointer text-[var(--suave)] hover:text-[var(--tinta)]">
                  {a.nombre}
                </button>
              ))}
            </nav>
          )}
        </header>

        <main>
          {vista === "estudio" && <Estudio aura={aura} eleccion={eleccion} alElegir={setEleccion} alVerPerfil={() => irAVista("perfil")} />}
          {vista === "perfil" && <Perfil aura={aura} alReservar={reservar} />}
          {vista === "panel" && <Admin aura={aura} />}
        </main>
        <CierreJzet demo="estudio de estética" />
      </div>
    </>
  );
}
