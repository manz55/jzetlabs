import { useState } from "react";
import { Kpis, Modulos } from "../panel";
import { q } from "./modelos";
import { TEMA, type Almacen } from "./store";
import Expedientes from "./Expedientes";
import FlotaMateriales from "./FlotaMateriales";
import Monitoreo from "./Monitoreo";
import Personal from "./Personal";

type Pestana = "monitoreo" | "nomina" | "flota" | "personal";

export default function Admin({ a, esDueno }: { a: Almacen; esDueno: boolean }) {
  const [pestana, setPestana] = useState<Pestana>("monitoreo");
  const { resumen: r } = a;

  return (
    <div className="grid gap-6">
      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Personal activo en sitio", valor: `${r.enSitio} / ${r.total}`, nota: "Validación GPS activa" },
          { etiqueta: "Horas trabajadas hoy", valor: `${r.horasHoy.toFixed(1)} h`, nota: "Suma de relojes de entrada y salida" },
          { etiqueta: "Vehículos y materiales en uso", valor: `${r.vehiculosEnUso} vehículos`, nota: `${r.unidadesHoy} unidades de material hoy` },
          { etiqueta: "Nómina neta proyectada", valor: q(r.nomina), nota: "Período en curso, con bonos y descuentos" },
        ]}
      />
      <Modulos
        tema={TEMA}
        items={[
          { id: "monitoreo", nombre: "Monitoreo en Vivo" },
          { id: "nomina", nombre: "Expedientes, Sueldos y Nómina" },
          { id: "flota", nombre: "Flota y Materiales por Empleado", cuenta: r.alertasFlota },
          { id: "personal", nombre: "Personal y Permisos" },
        ]}
        actual={pestana}
        alCambiar={setPestana}
      />
      {pestana === "monitoreo" && <Monitoreo a={a} />}
      {pestana === "nomina" && <Expedientes a={a} />}
      {pestana === "flota" && <FlotaMateriales a={a} />}
      {pestana === "personal" && <Personal a={a} esDueno={esDueno} />}
    </div>
  );
}
