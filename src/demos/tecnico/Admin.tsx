import { Modulos } from "../panel";
import { ArrowLeft } from "lucide-react";
import { TEMA, type Almacen } from "./store";
import { alertasActivas } from "./Alertas";
import Cotizador from "./Cotizador";
import Dashboard from "./Dashboard";
import Expedientes from "./Expedientes";
import Flota from "./Flota";
import { useNav, type Pestana } from "./navegacion";
import Monitoreo from "./Monitoreo";
import Personal from "./Personal";

export default function Admin({ a, esDueno }: { a: Almacen; esDueno: boolean }) {
  const nav = useNav()!;
  const items = [
    { id: "dashboard" as const, nombre: "Dashboard Operativo", cuenta: alertasActivas(a).length },
    { id: "monitoreo" as const, nombre: "Monitoreo GPS" },
    { id: "nomina" as const, nombre: "Expedientes y Nómina" },
    { id: "flota" as const, nombre: "Flota, Bodega y Operaciones", cuenta: a.resumen.alertasFlota },
    { id: "cotizador" as const, nombre: "Cotizador" },
    ...(esDueno || a.puede.personal ? [{ id: "personal" as const, nombre: "Personal y Permisos" }] : []),
  ];
  const pestana: Pestana = items.some((x) => x.id === nav.tab) ? nav.tab : "dashboard";

  return (
    <div className="grid gap-6">
      {nav.retorno && (
        <div className="cl-retorno">
          <button type="button" onClick={nav.volver} className="cl-boton cl-boton-linea cl-boton-chico"><ArrowLeft size={14} strokeWidth={1.5} aria-hidden /> Volver a {nav.retorno.etiqueta}</button>
        </div>
      )}
      <Modulos tema={TEMA} items={items} actual={pestana} alCambiar={nav.cambiarTab} />
      {pestana === "dashboard" && <Dashboard a={a} />}
      {pestana === "monitoreo" && <Monitoreo a={a} />}
      {pestana === "nomina" && <Expedientes a={a} />}
      {pestana === "flota" && <Flota a={a} />}
      {pestana === "cotizador" && <Cotizador a={a} />}
      {pestana === "personal" && <Personal a={a} esDueno={esDueno} />}
    </div>
  );
}
