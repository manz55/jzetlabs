import { useEffect, useState } from "react";
import Portada from "./Portada";
import Panel from "./Panel";
import { useJardin } from "./datos";
import "./tierralinda.css";

export default function MuestraTierraLinda() {
  const jardin = useJardin();
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const cambiar = () => {
      setHash(location.hash);
      if (location.hash === "#panel" || location.hash === "#inicio") scrollTo(0, 0);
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
        {!enPanel && (
          <div className="tl-anclas">
            <a href="#celebraciones">Celebraciones</a>
            <a href="#resenas">Reseñas</a>
            <a href="#ubicacion">Ubicación</a>
            <a href="#fechas" className="tl-cta">Cotizar fecha</a>
          </div>
        )}
        <div className="tl-vistas">
          <a href="#inicio" aria-current={!enPanel ? "page" : undefined}>Página</a>
          <a href="#panel" aria-current={enPanel ? "page" : undefined}>Panel</a>
        </div>
      </nav>
      {enPanel ? <Panel jardin={jardin} /> : <Portada jardin={jardin} />}
    </div>
  );
}
