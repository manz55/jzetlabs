import { useState } from "react";
import { CalendarClock, PackagePlus, Store, Wrench } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos, type TemaPanel } from "../panel";
import Agenda from "./Agenda";
import Repuestos from "./Repuestos";
import Solicitudes from "./Solicitudes";
import { q, type FiltroSolicitud } from "./datos";
import type { Controles } from "./estado";

const TEMA: TemaPanel = { tinta: "#12263a", linea: "#d6e1ea", fondo: "#ffffff", radio: "1.25rem" };

type Modulo = "solicitudes" | "agenda" | "repuestos";

export default function Admin({ b, alVerSitio }: { b: Controles; alVerSitio: () => void }) {
  const [modulo, setModulo] = useState<Modulo>("solicitudes");
  const [filtro, setFiltro] = useState<FiltroSolicitud>("Por atender");
  const { resumen } = b;

  const ir = (destino: Modulo) => {
    setModulo(destino);
    mostrarModulos();
  };

  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-8 sm:px-6">
      <p className="tc-sobre">Climatec, base en Zona 12</p>
      <h1 className="tc-h2 mt-1">Administración</h1>

      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Cobrado hoy", valor: q(resumen.cobradoHoy), nota: "Servicios terminados y pagados" },
          { etiqueta: "Visitas de hoy", valor: resumen.visitasHoy, nota: `${resumen.porAtender} solicitudes por atender en total` },
          { etiqueta: "Cotizaciones por aprobar", valor: resumen.porAprobar, nota: `${q(resumen.montoPorAprobar)} esperando al cliente` },
          { etiqueta: "Repuestos por reponer", valor: resumen.repuestosBajos, nota: "Con menos de 4 en bodega" },
        ]}
      />
      <Atajos
        tema={TEMA}
        items={[
          { texto: `Solicitudes nuevas (${resumen.nuevas})`, Icono: Wrench, alTocar: () => { setFiltro("Por atender"); ir("solicitudes"); } },
          { texto: `Agenda de hoy (${resumen.visitasHoy})`, Icono: CalendarClock, alTocar: () => ir("agenda") },
          { texto: `Reponer repuestos bajos (${resumen.repuestosBajos})`, Icono: PackagePlus, alTocar: () => { b.reponerBajos(); ir("repuestos"); } },
          { texto: "Ver el sitio público", Icono: Store, alTocar: alVerSitio },
        ]}
      />
      <Modulos
        tema={TEMA}
        items={[
          { id: "solicitudes", nombre: "Solicitudes", cuenta: resumen.porAtender },
          { id: "agenda", nombre: "Agenda por técnico" },
          { id: "repuestos", nombre: "Repuestos en bodega" },
        ]}
        actual={modulo}
        alCambiar={setModulo}
      />
      {modulo === "solicitudes" && <Solicitudes b={b} filtro={filtro} alFiltrar={setFiltro} />}
      {modulo === "agenda" && <Agenda b={b} />}
      {modulo === "repuestos" && <Repuestos b={b} />}
    </main>
  );
}
