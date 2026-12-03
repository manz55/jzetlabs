import { useEffect, useState } from "react";
import { BandaDemos, CierreJzet } from "../comun";
import Tienda from "./Tienda";
import BarraEspacios, { ESPACIOS, type Espacio } from "./BarraEspacios";
import type { OfertaId } from "./datos";
import { useOficina } from "./estado";
import Oficina from "./Oficina";
import Sitio from "./Sitio";
import "./fundadora.css";
import "./oficina.css";

const espacioDelHash = (): Espacio => ESPACIOS.find((e) => e.hash && e.hash === location.hash)?.id ?? "sitio";

export default function FundadoraDemo() {
  const controles = useOficina();
  const [espacio, setEspacio] = useState(espacioDelHash);
  const [elegida, setElegida] = useState<OfertaId>("diagnostico");

  useEffect(() => {
    const cambio = () => setEspacio(espacioDelHash());
    addEventListener("hashchange", cambio);
    addEventListener("popstate", cambio);
    return () => {
      removeEventListener("hashchange", cambio);
      removeEventListener("popstate", cambio);
    };
  }, []);

  useEffect(() => {
    document.title = `${ESPACIOS.find((e) => e.id === espacio)!.titulo} | Demo de Jzet Labs`;
  }, [espacio]);

  const ir = (destino: Espacio) => {
    history.pushState(null, "", ESPACIOS.find((e) => e.id === destino)!.hash || location.pathname);
    setEspacio(destino);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const elegir = (id: OfertaId) => {
    setElegida(id);
    ir("agenda");
  };

  return (
    <div className="cv min-h-screen overflow-x-clip">
      <BandaDemos />
      <BarraEspacios actual={espacio} alIr={ir} />
      {espacio === "sitio" && <Sitio oficina={controles.oficina} alElegir={elegir} />}
      {espacio === "agenda" && <Tienda oficina={controles.oficina} elegida={elegida} alElegir={setElegida} alOrdenar={controles.ordenar} alVerOficina={() => ir("oficina")} />}
      {espacio === "oficina" && <Oficina {...controles} alVerSitio={() => ir("sitio")} alNueva={() => ir("agenda")} />}
      {espacio !== "oficina" && (
        <div className="print:hidden">
          <CierreJzet demo="marca personal ejecutiva" />
        </div>
      )}
    </div>
  );
}
