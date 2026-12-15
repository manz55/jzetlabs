import { useState } from "react";
import { Modulos } from "../panel";
import { TEMA, type Almacen } from "./store";
import Expedientes from "./Expedientes";
import Flota from "./Flota";
import Monitoreo from "./Monitoreo";
import Personal from "./Personal";

type Pestana = "monitoreo" | "nomina" | "flota" | "personal";

export default function Admin({ a, esDueno }: { a: Almacen; esDueno: boolean }) {
  const [pestana, setPestana] = useState<Pestana>("monitoreo");

  return (
    <div className="grid gap-6">
      <Modulos
        tema={TEMA}
        items={[
          { id: "monitoreo", nombre: "Monitoreo en Vivo" },
          { id: "nomina", nombre: "Expedientes y Nómina" },
          { id: "flota", nombre: "Flota, Materiales y Operaciones", cuenta: a.resumen.alertasFlota },
          { id: "personal", nombre: "Personal y Permisos" },
        ]}
        actual={pestana}
        alCambiar={setPestana}
      />
      {pestana === "monitoreo" && <Monitoreo a={a} />}
      {pestana === "nomina" && <Expedientes a={a} />}
      {pestana === "flota" && <Flota a={a} />}
      {pestana === "personal" && <Personal a={a} esDueno={esDueno} />}
    </div>
  );
}
