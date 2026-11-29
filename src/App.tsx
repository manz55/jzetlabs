import { MotionConfig } from "framer-motion";
import { Barra } from "@/components/inicio/Barra";
import { Calculadora } from "@/components/inicio/Calculadora";
import { Demos } from "@/components/inicio/Demos";
import { Pie } from "@/components/inicio/Pie";
import { Portada } from "@/components/inicio/Portada";
import { Proyectos } from "@/components/inicio/Proyectos";
import { Tecnologia } from "@/components/inicio/Tecnologia";
import { Ventajas } from "@/components/inicio/Ventajas";
import "@/components/inicio/inicio.css";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="jz overflow-x-clip">
        <a href="#inicio" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
          Ir al contenido
        </a>
        <Barra />
        <main>
          <Portada />
          <Proyectos />
          <Demos />
          <Tecnologia />
          <Ventajas />
          <Calculadora />
        </main>
        <Pie />
      </div>
    </MotionConfig>
  );
}
