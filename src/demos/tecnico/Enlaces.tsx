import type { ReactNode } from "react";
import { useNav, type Destino } from "./navegacion";

function Vinculo({ destino, children, titulo }: { destino: Destino; children: ReactNode; titulo: string }) {
  const nav = useNav();
  if (!nav) return <>{children}</>;
  return (
    <button type="button" className="cl-vinculo" title={titulo} onClick={(ev) => { ev.stopPropagation(); nav.ir(destino); }}>
      {children}
    </button>
  );
}

export function EnlaceEmpleado({ id, children }: { id: string; children: ReactNode }) {
  return <Vinculo destino={{ tab: "monitoreo", id }} titulo="Ver en Monitoreo GPS">{children}</Vinculo>;
}

export function EnlaceVehiculo({ id, children }: { id: string; children: ReactNode }) {
  return <Vinculo destino={{ tab: "flota", sub: "vehiculos", id }} titulo="Ver en Flota">{children}</Vinculo>;
}

export function EnlaceProyecto({ id, children }: { id: string; children: ReactNode }) {
  return <Vinculo destino={{ tab: "monitoreo", id: `prj:${id}` }} titulo="Ver proyecto">{children}</Vinculo>;
}

export function EnlaceMaterial({ id, children }: { id: string; children: ReactNode }) {
  return <Vinculo destino={{ tab: "flota", sub: "materiales", id }} titulo="Ver en Bodega">{children}</Vinculo>;
}

export function EnlaceFinanzas({ id, sub = "ingresos", children }: { id: string; sub?: string; children: ReactNode }) {
  return <Vinculo destino={{ tab: "nomina", sub, id }} titulo="Ver en Expedientes y Nómina">{children}</Vinculo>;
}

export function EnlaceCuenta({ destino, children }: { destino: Destino; children: ReactNode }) {
  return <Vinculo destino={destino} titulo="Ir al detalle">{children}</Vinculo>;
}
