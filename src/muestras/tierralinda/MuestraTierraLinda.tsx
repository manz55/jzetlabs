import { useEffect, useState } from "react";
import { LayoutDashboard, Trees } from "lucide-react";
import { CierreJzet } from "@/demos/comun";
import Portada from "./Portada";
import Panel from "./Panel";
import { useJardin } from "./datos";
import "./tierralinda.css";

const VISTAS = [
  { hash: "#inicio", nombre: "El Jardín y Fechas", Icono: Trees, esPanel: false },
  { hash: "#panel", nombre: "Panel del Dueño", Icono: LayoutDashboard, esPanel: true },
];

export default function MuestraTierraLinda() {
  const jardin = useJardin();
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const cambiar = () => {
      setHash(location.hash);
      if (location.hash === "#panel" || location.hash === "#inicio") scrollTo({ top: 0, behavior: "instant" });
    };
    addEventListener("hashchange", cambiar);
    return () => removeEventListener("hashchange", cambiar);
  }, []);
  const enPanel = hash === "#panel";

  return (
    <div className="tl">
      <p className="tl-aviso">Muestra de <a href="/">Jzet Labs</a> para Tierra Linda, con fotos de referencia</p>
      <header className="tl-barra grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center">
        <a href="#inicio" className="tl-marca col-span-3 justify-self-center lg:col-span-1 lg:justify-self-start">Tierra Linda</a>
        <nav aria-label="Vistas" className="col-span-3 flex max-w-full gap-1 justify-self-center rounded-full bg-[#EFECE6] p-1.5 lg:col-span-1">
          {VISTAS.map(({ hash: destino, nombre, Icono, esPanel }) => (
            <a key={destino} href={destino} aria-current={enPanel === esPanel ? "page" : undefined} className={`flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full px-2.5 text-[0.78rem] font-semibold sm:px-4 sm:text-[0.8rem] ${enPanel === esPanel ? "bg-[#1B2620] text-white" : "text-[#1B2620]"}`}>
              <Icono size={16} strokeWidth={1.5} aria-hidden className="shrink-0 max-[22.4rem]:hidden" />
              {nombre}
              {esPanel && jardin.pendientes.length > 0 && (
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#9E6B43] text-[0.68rem] text-white tabular-nums" aria-label={`${jardin.pendientes.length} solicitudes pendientes`}>{jardin.pendientes.length}</span>
              )}
            </a>
          ))}
        </nav>
        <div className="hidden min-w-0 justify-end lg:flex">
          {!enPanel && <a href="#fechas" className="tl-boton whitespace-nowrap">Cotizar mi evento</a>}
        </div>
        {!enPanel && (
          <nav aria-label="Secciones de la portada" className="tl-anclas col-span-3">
            <a href="#celebraciones">Celebraciones</a>
            <a href="#resenas">Reseñas</a>
            <a href="#fechas">Fechas y cotización</a>
            <a href="#ubicacion">Ubicación</a>
          </nav>
        )}
      </header>
      {enPanel ? <Panel jardin={jardin} /> : <Portada jardin={jardin} />}
      <CierreJzet demo="Tierra Linda" />
    </div>
  );
}
