import { createContext, useContext, useState } from "react";

export type Pestana = "dashboard" | "monitoreo" | "nomina" | "flota" | "cotizador" | "personal";

export interface Destino {
  tab: Pestana;
  sub?: string;
  id?: string;
}

export interface Retorno {
  tab: Pestana;
  subs: Record<string, string>;
  ids: Record<string, string>;
  etiqueta: string;
}

export const NOMBRE_PESTANA: Record<Pestana, string> = {
  dashboard: "Dashboard Operativo",
  monitoreo: "Monitoreo GPS",
  nomina: "Expedientes y Nómina",
  flota: "Flota, Bodega y Operaciones",
  cotizador: "Cotizador",
  personal: "Personal y Permisos",
};

export const NOMBRE_SUB: Record<string, string> = {
  vehiculos: "Vehículos",
  mantenimiento: "Mantenimiento",
  gps: "Seguimiento GPS",
  incidentes: "Incidentes",
  gasolina: "Gasolina",
  materiales: "Materiales e Insumos",
  proveedores: "Proveedores",
  informes: "Informes",
  ficha: "Ficha y banco",
  ingresos: "Ingresos y deducciones",
  viaticos: "Viáticos",
  prestamos: "Préstamos y pendientes",
  proyecciones: "Proyecciones",
};

export const claveId = (tab: Pestana, sub?: string) => (tab === "flota" ? `flota/${sub ?? "vehiculos"}` : tab);

export interface Contexto {
  tab: Pestana;
  subs: Record<string, string>;
  retorno: Retorno | null;
  ir: (d: Destino) => void;
  volver: () => void;
  cambiarTab: (t: Pestana) => void;
  cambiarSub: (tab: Pestana, sub: string) => void;
  seleccion: (clave: string) => string | undefined;
  elegir: (clave: string, id: string) => void;
}

export const Nav = createContext<Contexto | null>(null);

export const useNav = () => useContext(Nav);

export function useSeleccion(tab: Pestana, sub: string | undefined, defecto: string): [string, (id: string) => void] {
  const nav = useNav();
  const clave = claveId(tab, sub);
  const [local, setLocal] = useState(defecto);
  if (!nav) return [local, setLocal];
  return [nav.seleccion(clave) ?? defecto, (id) => nav.elegir(clave, id)];
}

export function useSub<T extends string>(tab: Pestana, defecto: T): [T, (s: T) => void] {
  const nav = useNav();
  const [local, setLocal] = useState<T>(defecto);
  if (!nav) return [local, setLocal];
  return [(nav.subs[tab] as T | undefined) ?? defecto, (s) => nav.cambiarSub(tab, s)];
}
