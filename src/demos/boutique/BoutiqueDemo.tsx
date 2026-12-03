import { useEffect, useState } from "react";
import { LayoutDashboard, Shirt, UserRound } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import Admin from "./Admin";
import Coleccion from "./Coleccion";
import Dialogos, { type Dialogo } from "./Dialogos";
import Perfil, { type Pestana } from "./Perfil";
import { estaActivo, useBoutique } from "./estado";
import "./boutique.css";

const VISTAS = [
  { id: "coleccion", nombre: "Colección y Showroom", hash: "", titulo: "Maison Soler Boutique", Icono: Shirt },
  { id: "perfil", nombre: "Mi Perfil", hash: "#perfil", titulo: "Mi perfil en Maison Soler", Icono: UserRound },
  { id: "admin", nombre: "Administración", hash: "#panel", titulo: "Administración de Maison Soler", Icono: LayoutDashboard },
] as const;

type Vista = (typeof VISTAS)[number]["id"];

const vistaDelHash = (): Vista => VISTAS.find((v) => v.hash && v.hash === location.hash)?.id ?? "coleccion";

export default function BoutiqueDemo() {
  const b = useBoutique();
  const [vista, setVista] = useState(vistaDelHash);
  const [pestana, setPestana] = useState<Pestana>("apartados");
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const contadores: Record<Vista, number> = { coleccion: 0, perfil: b.misApartados.filter(estaActivo).length, admin: b.resumen.pendientes };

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
    <div className="ms min-h-screen overflow-x-clip">
      <BandaDemos />
      <nav className="relative z-30 flex justify-center border-b border-[#ECE8E1] bg-white px-3 py-2.5" aria-label="Vistas de la demo">
        <div className="flex w-full gap-1 rounded-full bg-[#ECE8E1] p-1.5 sm:w-auto">
          {VISTAS.map(({ id, nombre, Icono }) => (
            <button key={id} type="button" onClick={() => ir(id)} aria-current={vista === id ? "page" : undefined} className="ms-vista">
              <Icono size={17} strokeWidth={1.5} aria-hidden />
              <span>{nombre}</span>
              {contadores[id] > 0 && <span className="ms-contador">{contadores[id]}</span>}
            </button>
          ))}
        </div>
      </nav>
      {vista === "coleccion" && <Coleccion b={b} alAbrir={setDialogo} alVerPerfil={() => ir("perfil")} />}
      {vista === "perfil" && <Perfil b={b} pestana={pestana} alCambiar={setPestana} alAbrir={setDialogo} alVerColeccion={() => ir("coleccion")} />}
      {vista === "admin" && <Admin b={b} />}
      <Dialogos
        dialogo={dialogo}
        b={b}
        alCerrar={() => setDialogo(null)}
        alVerPerfil={(d) => {
          setPestana(d.tipo === "cita" ? "citas" : "apartados");
          setDialogo(null);
          ir("perfil");
        }}
      />
      {vista !== "admin" && <CierreJzet demo="boutique con apartados y consignación" />}
    </div>
  );
}
