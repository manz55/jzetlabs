import { CalendarCheck, Globe, LayoutDashboard } from "lucide-react";

export const ESPACIOS = [
  { id: "sitio", nombre: "Sitio Web", hash: "", titulo: "Camila Villagrán, dirección y gobierno para fundadoras", Icono: Globe },
  { id: "agenda", nombre: "Agenda y Tienda", hash: "#agenda", titulo: "Agenda y tienda de Camila Villagrán", Icono: CalendarCheck },
  { id: "oficina", nombre: "Oficina CEO", hash: "#oficina", titulo: "Oficina de Camila Villagrán", Icono: LayoutDashboard },
] as const;

export type Espacio = (typeof ESPACIOS)[number]["id"];

export default function BarraEspacios({ actual, alIr }: { actual: Espacio; alIr: (e: Espacio) => void }) {
  return (
    <nav className="cv-espacios print:hidden" aria-label="Vistas de la demo">
      <div className="cv-pildora">
        {ESPACIOS.map(({ id, nombre, Icono }) => (
          <button key={id} type="button" aria-current={id === actual ? "page" : undefined} onClick={() => alIr(id)}>
            <Icono size={16} aria-hidden />
            <span>{nombre}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
