import { useState } from "react";
import { MotionConfig } from "framer-motion";
import { Arquitectura } from "@/components/inicio/Arquitectura";
import { Barra } from "@/components/inicio/Barra";
import { Cierre } from "@/components/inicio/Cierre";
import { Diagnostico } from "@/components/inicio/Diagnostico";
import { Implementaciones } from "@/components/inicio/Implementaciones";
import { Portada } from "@/components/inicio/Portada";
import { Ventajas } from "@/components/inicio/Ventajas";
import "@/components/inicio/inicio.css";

export default function App() {
  const [diagnosticoAbierto, setDiagnosticoAbierto] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="jz overflow-x-clip">
        <a href="#inicio" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
          Ir al contenido
        </a>
        <Barra alAgendar={() => setDiagnosticoAbierto(true)} />
        <main>
          <Portada />
          <Arquitectura />
          <Implementaciones />
          <Ventajas />
        </main>
        <Cierre />
        <Diagnostico abierto={diagnosticoAbierto} alCerrar={() => setDiagnosticoAbierto(false)} />
      </div>
    </MotionConfig>
  );
}
