import { useState } from "react";
import { Download, FileCheck, Package, Truck } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { q } from "./modelos";
import { TEMA, type Almacen } from "./store";
import Bonos from "./Bonos";
import Cotizaciones from "./Cotizaciones";
import Flota from "./Flota";
import Proyectos from "./Proyectos";
import { exportarReporte } from "./Reporte";

type Pestana = "proyectos" | "cotizaciones" | "flota" | "bonos";

export default function Admin({ a }: { a: Almacen }) {
  const [pestana, setPestana] = useState<Pestana>("proyectos");
  const { resumen: r } = a;
  const ir = (p: Pestana) => { setPestana(p); mostrarModulos(); };

  return (
    <div className="grid gap-6">
      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Personal en Obra", valor: `${r.enObra} / ${r.total}`, nota: "Validación GPS activa" },
          { etiqueta: "Proyectos y Cotizaciones", valor: q(r.aprobado), nota: "Cotizaciones aprobadas del mes" },
          { etiqueta: "Alertas de Flota y Taller", valor: `${r.alertasFlota} ${r.alertasFlota === 1 ? "vehículo" : "vehículos"}`, nota: "Próximos a servicio o en taller" },
          { etiqueta: "Proyección Cierre de Mes", valor: q(r.ingresos), nota: "Ingresos proyectados vs. gasto operativo" },
        ]}
      />
      <Atajos
        tema={TEMA}
        items={[
          { texto: `Aprobar cotizaciones (${r.enviadas})`, Icono: FileCheck, alTocar: () => ir("cotizaciones") },
          { texto: `Pedidos pendientes (${r.ordenesPendientes})`, Icono: Package, alTocar: () => ir("cotizaciones") },
          { texto: "Taller y flota", Icono: Truck, alTocar: () => ir("flota") },
          { texto: "Exportar reporte CSV", Icono: Download, alTocar: () => exportarReporte(a) },
        ]}
      />
      <Modulos
        tema={TEMA}
        items={[
          { id: "proyectos", nombre: "Proyectos y Asistencia" },
          { id: "cotizaciones", nombre: "Cotizaciones y Proveedores", cuenta: r.enviadas + r.ordenesPendientes },
          { id: "flota", nombre: "Taller y Control de Flota", cuenta: r.alertasFlota },
          { id: "bonos", nombre: "Bonos, Descuentos y Proyecciones" },
        ]}
        actual={pestana}
        alCambiar={setPestana}
      />
      {pestana === "proyectos" && <Proyectos a={a} />}
      {pestana === "cotizaciones" && <Cotizaciones a={a} />}
      {pestana === "flota" && <Flota a={a} />}
      {pestana === "bonos" && <Bonos a={a} />}
    </div>
  );
}
