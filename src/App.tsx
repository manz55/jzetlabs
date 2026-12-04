import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { Barra } from "@/components/inicio/Barra";
import { Calculadora } from "@/components/inicio/Calculadora";
import { Cierre } from "@/components/inicio/Cierre";
import { Pie } from "@/components/inicio/Pie";
import { Portada } from "@/components/inicio/Portada";
import { Proceso } from "@/components/inicio/Proceso";
import { Proyectos } from "@/components/inicio/Proyectos";
import { Pruebas } from "@/components/inicio/Pruebas";
import { Tecnologia } from "@/components/inicio/Tecnologia";
import { Ventajas } from "@/components/inicio/Ventajas";
import "@/components/inicio/inicio.css";

export default function App() {
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="jz overflow-x-clip">
        <a href="#inicio" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
          Ir al contenido
        </a>
        <Barra />
        <main>
          <Portada />
          <Pruebas />
          <Proceso />
          <Proyectos />
          <Ventajas />
          <Tecnologia />
          <Calculadora />
          <Cierre />
        </main>
        <Pie />
      </div>
    </MotionConfig>
  );
}
