import { useEffect, useState } from "react";
import { Crown, Flower2, LayoutDashboard } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import { useAmbar } from "./estado";
import Estudio from "./Estudio";
import Marca from "./Marca";
import Perfil from "./Perfil";
import Solicitar, { type Interes } from "./Solicitar";
import "./cosmeticos.css";

const VISTAS = [
  { id: "marca", nombre: "La Marca y Catálogo", hash: "", titulo: "Ámbar Cosmetics & Studio", Icono: Flower2 },
  { id: "perfil", nombre: "Mi Perfil VIP", hash: "#perfil", titulo: "Mi Perfil VIP en Ámbar", Icono: Crown },
  { id: "estudio", nombre: "Control de Estudio", hash: "#panel", titulo: "Control de Estudio de Ámbar", Icono: LayoutDashboard },
] as const;

export type Vista = (typeof VISTAS)[number]["id"];

const vistaDelHash = (): Vista => VISTAS.find((v) => v.hash && v.hash === location.hash)?.id ?? "marca";

export default function CosmeticosDemo() {
  const ambar = useAmbar();
  const [vista, setVista] = useState(vistaDelHash);
  const [interes, setInteres] = useState<Interes | null>(null);
  const contadores: Record<Vista, number> = { marca: 0, perfil: ambar.resumen.vigentes, estudio: ambar.resumen.porAtender };

  useEffect(() => {
    const cambio = () => setVista(vistaDelHash());
    addEventListener("hashchange", cambio);
    addEventListener("popstate", cambio);
    return () => {
      removeEventListener("hashchange", cambio);
      removeEventListener("popstate", cambio);
    };
  }, []);

  useEffect(() => {
    document.title = `${VISTAS.find((v) => v.id === vista)!.titulo} | Demo de Jzet Labs`;
  }, [vista]);

  const ir = (destino: Vista) => {
    history.pushState(null, "", VISTAS.find((v) => v.id === destino)!.hash || location.pathname);
    setVista(destino);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <div className="am min-h-screen overflow-x-clip">
      <BandaDemos />
      <nav className="relative z-30 flex justify-center border-b border-[#EDE7DF] bg-white px-3 py-2.5 print:hidden" aria-label="Vistas de la demo">
        <div className="flex w-full gap-1 rounded-full bg-[#F3EFEA] p-1.5 sm:w-auto">
          {VISTAS.map(({ id, nombre, Icono }) => (
            <button
              key={id}
              type="button"
              onClick={() => ir(id)}
              aria-current={vista === id ? "page" : undefined}
              className={`flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[0.7rem] font-bold leading-tight transition sm:flex-none sm:flex-row sm:gap-2 sm:px-5 sm:text-[0.85rem] ${vista === id ? "bg-[#1C1917] text-white" : "text-[#1C1917] hover:bg-white"}`}
            >
              <span className="relative flex">
                <Icono size={17} strokeWidth={1.5} aria-hidden />
                {contadores[id] > 0 && <span className="am-contador am-contador-movil">{contadores[id]}</span>}
              </span>
              <span className="text-center">{nombre}</span>
              {contadores[id] > 0 && <span className="am-contador am-contador-fijo">{contadores[id]}</span>}
            </button>
          ))}
        </div>
      </nav>
      {vista === "marca" && <Marca ambar={ambar} alIr={ir} alSolicitar={setInteres} />}
      {vista === "perfil" && <Perfil ambar={ambar} alIr={ir} alSolicitar={setInteres} />}
      {vista === "estudio" && <Estudio ambar={ambar} alIr={ir} />}
      <Solicitar
        interes={interes}
        ambar={ambar}
        alCerrar={() => setInteres(null)}
        alVerPerfil={() => {
          setInteres(null);
          ir("perfil");
        }}
      />
      {vista !== "estudio" && (
        <div className="print:hidden">
          <CierreJzet demo="marca de cosméticos y estudio" />
        </div>
      )}
    </div>
  );
}
