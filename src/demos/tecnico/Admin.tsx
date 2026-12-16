import { useState } from "react";
import { Modulos } from "../panel";
import { TEMA, type Almacen } from "./store";
import Bandeja from "./Bandeja";
import Cotizador from "./Cotizador";
import Expedientes from "./Expedientes";
import Flota from "./Flota";
import Monitoreo from "./Monitoreo";
import Personal from "./Personal";

type Pestana = "bandeja" | "monitoreo" | "nomina" | "flota" | "cotizador" | "personal";

export default function Admin({ a, esDueno, alVolver }: { a: Almacen; esDueno: boolean; alVolver?: () => void }) {
  const [pestana, setPestana] = useState<Pestana>(esDueno ? "monitoreo" : "bandeja");
  const items = [
    ...(esDueno ? [] : [{ id: "bandeja" as const, nombre: "Bandeja del día", cuenta: a.encargos.filter((x) => x.estado !== "completado").length + a.solicitudes.filter((s) => s.estado === "Pendiente").length }]),
    { id: "monitoreo" as const, nombre: "Monitoreo en Vivo" },
    { id: "nomina" as const, nombre: "Expedientes y Nómina" },
    { id: "flota" as const, nombre: "Flota, Bodega y Operaciones", cuenta: a.resumen.alertasFlota },
    { id: "cotizador" as const, nombre: "Cotizador" },
    { id: "personal" as const, nombre: "Personal y Permisos" },
  ];

  return (
    <div className="grid gap-6">
      {alVolver && <div><button type="button" onClick={alVolver} className="cl-boton cl-boton-linea cl-boton-chico">Volver al tablero por excepciones</button></div>}
      <Modulos tema={TEMA} items={items} actual={pestana} alCambiar={setPestana} />
      {pestana === "bandeja" && <Bandeja a={a} />}
      {pestana === "monitoreo" && <Monitoreo a={a} />}
      {pestana === "nomina" && <Expedientes a={a} />}
      {pestana === "flota" && <Flota a={a} />}
      {pestana === "cotizador" && <Cotizador a={a} />}
      {pestana === "personal" && <Personal a={a} esDueno={esDueno} />}
    </div>
  );
}
