import { useSub } from "./navegacion";
import type { Almacen } from "./store";
import { Mantenimiento, SeguimientoGps, Vehiculos } from "./FlotaUnidades";
import { Gasolina, Incidentes } from "./FlotaRegistros";
import { Materiales, ProveedoresProyecciones } from "./FlotaBodega";
import FlotaInformes from "./FlotaInformes";

const SECCIONES = [
  { id: "vehiculos", nombre: "Vehículos (8 unidades)" },
  { id: "mantenimiento", nombre: "Mantenimiento" },
  { id: "gps", nombre: "Seguimiento GPS" },
  { id: "incidentes", nombre: "Incidentes" },
  { id: "gasolina", nombre: "Gasolina" },
  { id: "materiales", nombre: "Materiales e Insumos" },
  { id: "proveedores", nombre: "Proveedores y Proyecciones" },
  { id: "informes", nombre: "Informes Separados" },
] as const;

type Seccion = (typeof SECCIONES)[number]["id"];

export default function Flota({ a }: { a: Almacen }) {
  const [seccion, setSeccion] = useSub<Seccion>("flota", "vehiculos");
  return (
    <div className="grid gap-6">
      <nav className="cl-subtabs" aria-label="Secciones de flota y operaciones">
        {SECCIONES.map((s) => <button key={s.id} type="button" aria-pressed={seccion === s.id} onClick={() => setSeccion(s.id)} className="cl-vista">{s.nombre}</button>)}
      </nav>
      {seccion === "vehiculos" && <Vehiculos a={a} />}
      {seccion === "mantenimiento" && <Mantenimiento a={a} />}
      {seccion === "gps" && <SeguimientoGps a={a} />}
      {seccion === "incidentes" && <Incidentes a={a} />}
      {seccion === "gasolina" && <Gasolina a={a} />}
      {seccion === "materiales" && <Materiales a={a} />}
      {seccion === "proveedores" && <ProveedoresProyecciones a={a} />}
      {seccion === "informes" && <FlotaInformes a={a} />}
    </div>
  );
}
