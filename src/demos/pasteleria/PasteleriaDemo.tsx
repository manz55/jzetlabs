import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CakeSlice, LayoutDashboard, UserRound, type LucideIcon } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import { Administracion } from "./Administracion";
import { CLIENTA, DISENO_INICIAL, ENTREGADO, masDias, useMaison, type Diseno } from "./datos";
import { Perfil } from "./Perfil";
import { Tienda } from "./Tienda";
import "./pasteleria.css";

export type Vista = "tienda" | "perfil" | "admin";

const leerVista = (): Vista => (location.hash === "#perfil" ? "perfil" : location.hash === "#admin" ? "admin" : "tienda");

const TITULOS: Record<Vista, string> = {
  tienda: "Maison Sucrée | Demo de Jzet Labs",
  perfil: "Mi Perfil, Maison Sucrée",
  admin: "Administración, Maison Sucrée",
};

export default function PasteleriaDemo() {
  const maison = useMaison();
  const [vista, setVista] = useState<Vista>(leerVista);
  const [diseno, setDiseno] = useState<Diseno>(DISENO_INICIAL);
  const [porApartar, setPorApartar] = useState<string | null>(null);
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
    if (!id || vista !== "tienda") return;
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
    history.pushState(null, "", nueva === "tienda" ? location.pathname : `#${nueva}`);
    setVista(nueva);
  }

  function volverAPedir(pedidoDiseno: Diseno | undefined, postre: string | undefined) {
    if (pedidoDiseno) {
      setDiseno({ ...pedidoDiseno, fecha: "", hora: "" });
      seccionPendiente.current = "disenar";
    } else {
      setPorApartar(postre ?? null);
      seccionPendiente.current = "vitrina";
    }
    irAVista("tienda");
  }

  function disenarPara(dia: string) {
    const fecha = Array.from({ length: 21 }, (_, i) => masDias(i)).find((f) => f.slice(5) === dia) ?? "";
    setDiseno((d) => ({ ...d, fecha, hora: "" }));
    seccionPendiente.current = "disenar";
    irAVista("tienda");
  }

  const activosClienta = maison.pedidos.filter((p) => p.cliente === CLIENTA && p.etapa < ENTREGADO).length;
  const entregasHoy = maison.pedidos.filter((p) => p.fecha === masDias(0) && p.etapa < ENTREGADO).length;

  const vistas: { id: Vista; nombre: string; corto: string; Icono: LucideIcon; cuenta: number }[] = [
    { id: "tienda", nombre: "Pastelería y Encargos", corto: "Pastelería", Icono: CakeSlice, cuenta: 0 },
    { id: "perfil", nombre: "Mi Perfil", corto: "Mi Perfil", Icono: UserRound, cuenta: activosClienta },
    { id: "admin", nombre: "Administración", corto: "Admin", Icono: LayoutDashboard, cuenta: entregasHoy },
  ];

  return (
    <>
      <div className="relative z-50">
        <BandaDemos />
      </div>
      <div className="sucree min-h-screen overflow-x-clip bg-[#FCF9F5] text-[#261815]">
        <header className="sticky top-0 z-30 border-b border-[#EADFD3] bg-[#FCF9F5]/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-6 xl:grid xl:grid-cols-[1fr_auto_1fr]">
            <button type="button" onClick={() => irAVista("tienda")} className="justify-self-start text-left leading-none" aria-label="Maison Sucrée, ir a la pastelería">
              <span className="titular block text-[1.7rem] font-semibold">Maison Sucrée</span>
              <span className="mt-0.5 block text-[0.72rem] font-medium text-[#7A655C]">Pâtisserie y pasteles de autor, zona 14</span>
            </button>

            <nav aria-label="Vistas del sistema" className="order-last flex w-full justify-center xl:order-none xl:w-auto">
              <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-[#F2ECE4] p-1.5 [scrollbar-width:none]">
                {vistas.map(({ id, nombre, corto, Icono, cuenta }) => (
                  <button key={id} type="button" aria-current={vista === id ? "page" : undefined} aria-label={nombre} onClick={() => irAVista(id)} className="vista-pildora">
                    <Icono size={16} strokeWidth={1.6} aria-hidden className="max-[420px]:hidden" />
                    <span className="sm:hidden">{corto}</span>
                    <span className="max-sm:hidden">{nombre}</span>
                    {cuenta > 0 && <span className="vista-cuenta">{cuenta}</span>}
                  </button>
                ))}
              </div>
            </nav>

            <div className="flex items-center justify-end gap-5">
              {vista === "tienda" && (
                <>
                  <button type="button" onClick={() => irASeccion("vitrina")} className="text-[0.86rem] font-semibold hover:text-[#A63A3A] max-lg:hidden">
                    Vitrina de hoy
                  </button>
                  <span className="max-sm:hidden">
                    <button type="button" onClick={() => irASeccion("disenar")} className="boton boton-frambuesa boton-chico">
                      Diseñar pastel
                    </button>
                  </span>
                </>
              )}
            </div>
          </div>
        </header>

        <main>
          {vista === "tienda" && <Tienda maison={maison} diseno={diseno} alDisenar={setDiseno} porApartar={porApartar} alApartar={setPorApartar} alVerPerfil={() => irAVista("perfil")} />}
          {vista === "perfil" && <Perfil maison={maison} alRepetir={volverAPedir} alDisenarPara={disenarPara} />}
          {vista === "admin" && <Administracion maison={maison} />}
        </main>
        <CierreJzet demo="pastelería artesanal" />
      </div>
    </>
  );
}

export function irASeccion(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
