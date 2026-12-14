import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { BandaDemos, CierreJzet } from "../comun";
import { Modulos } from "../panel";
import Cotizaciones from "./Cotizaciones";
import RegistroCampo from "./Campo";
import Resumen from "./Resumen";
import Taller from "./Taller";
import { TEMA, useClimatec } from "./store";
import "./climatec.css";

type Pestana = "resumen" | "cotizaciones" | "taller" | "campo";

export default function ClimatecDemo() {
  const a = useClimatec();
  const [pestana, setPestana] = useState<Pestana>("resumen");
  const { resumen } = a;

  return (
    <div className="cl min-h-screen overflow-x-clip">
      <BandaDemos />
      <header className="cl-cabecera sticky top-0 z-30">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-baseline gap-3">
            <h1 className="cl-h1">Climatec</h1>
            <p className="hidden text-xs sm:block">Sistema operativo de proyectos, flota y campo</p>
          </div>
          <button type="button" onClick={a.restablecer} className="cl-boton cl-boton-linea cl-boton-chico">
            <RotateCcw size={14} strokeWidth={1.5} aria-hidden /> Restablecer datos
          </button>
        </div>
        <div className="mx-auto max-w-[90rem] px-4 sm:px-6">
          <Modulos
            tema={TEMA}
            items={[
              { id: "resumen", nombre: "Resumen General" },
              { id: "cotizaciones", nombre: "Cotizaciones y Proveedores", cuenta: resumen.cotizacionesActivas },
              { id: "taller", nombre: "Taller y Control de Vehículos", cuenta: resumen.alertasFlota },
              { id: "campo", nombre: "Registro de Campo" },
            ]}
            actual={pestana}
            alCambiar={setPestana}
          />
        </div>
      </header>
      <main className="mx-auto min-h-[70vh] max-w-[90rem] px-4 py-6 sm:px-6">
        {pestana === "resumen" && <Resumen a={a} />}
        {pestana === "cotizaciones" && <Cotizaciones a={a} />}
        {pestana === "taller" && <Taller a={a} />}
        {pestana === "campo" && <RegistroCampo a={a} />}
      </main>
      <CierreJzet demo="sistema de proyectos, flota y campo para empresas de climatización" />
    </div>
  );
}
