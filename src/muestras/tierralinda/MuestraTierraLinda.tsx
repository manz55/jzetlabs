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
      <nav className="tl-barra">
        <a href="#inicio" className="tl-marca">Tierra Linda</a>
        <div className="relative z-30 flex max-w-full gap-1 rounded-full bg-[#EFECE6] p-1.5">
          {VISTAS.map(({ hash: destino, nombre, Icono, esPanel }) => (
            <a key={destino} href={destino} aria-current={enPanel === esPanel ? "page" : undefined} className={`flex min-w-0 items-center gap-2 rounded-full px-3 py-2 text-[0.8rem] font-semibold sm:px-4 ${enPanel === esPanel ? "bg-[#1B2620] text-white" : "text-[#1B2620]"}`}>
              <Icono size={16} strokeWidth={1.5} aria-hidden className="shrink-0" />
              <span className="truncate">{nombre}</span>
              {esPanel && jardin.pendientes.length > 0 && (
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#9E6B43] text-[0.68rem] text-white tabular-nums" aria-label={`${jardin.pendientes.length} solicitudes pendientes`}>{jardin.pendientes.length}</span>
              )}
            </a>
          ))}
        </div>
        {!enPanel && (
          <div className="tl-anclas">
            <a href="#celebraciones">Celebraciones</a>
            <a href="#ubicacion">Ubicación</a>
            <a href="#fechas" className="tl-boton">Cotizar mi evento</a>
          </div>
        )}
      </nav>
      {enPanel ? <Panel jardin={jardin} /> : <Portada jardin={jardin} />}
      <CierreJzet demo="Tierra Linda" />
    </div>
  );
}
