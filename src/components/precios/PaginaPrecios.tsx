import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Barra } from "@/components/inicio/Barra";
import { ENLACES_PRECIOS } from "@/components/inicio/enlaces";
import { Pie } from "@/components/inicio/Pie";
import { CierreDirecto } from "./CierreDirecto";
import { Configurador } from "./Configurador";
import { detalleDeCotizacion, eleccionInicial, mensajeDeCotizacion } from "./cotizacion";
import { ModalLlamada } from "./ModalLlamada";
import { MuestrasEnVivo } from "./MuestrasEnVivo";
import "@/components/inicio/inicio.css";

export default function PaginaPrecios() {
  const [eleccion, setEleccion] = useState(() => eleccionInicial(location.search));
  const [agendando, setAgendando] = useState(false);
  const agendar = () => setAgendando(true);

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="jz flex flex-col overflow-x-clip">
        <Barra enlaces={ENLACES_PRECIOS} inicio="/" />

        <main>
          <section className="border-b border-slate-200">
            <div className="jz-ancho py-7 sm:py-9">
              <h1 className="text-[1.9rem] font-extrabold leading-[1.12] text-[#09090B] sm:text-[2.6rem]">Arme su proyecto y vea cuánto cuesta</h1>
              <p className="mt-3 text-[1.05rem] font-medium tabular-nums text-slate-600">Desde Q1,500 en pago único o desde Q350 al mes. El precio final, el alcance y la fecha van por escrito.</p>
            </div>
          </section>
          <Configurador eleccion={eleccion} alElegir={setEleccion} alAgendar={agendar} />
          <MuestrasEnVivo />
          <CierreDirecto mensaje={mensajeDeCotizacion(eleccion)} alAgendar={agendar} />
        </main>

        <Pie />

        <ModalLlamada abierto={agendando} proyecto={detalleDeCotizacion(eleccion)} alCerrar={() => setAgendando(false)} />
      </div>
    </MotionConfig>
  );
}
