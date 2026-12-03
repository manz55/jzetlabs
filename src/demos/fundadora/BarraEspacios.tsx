import { CalendarCheck, Globe, LayoutDashboard } from "lucide-react";

export const ESPACIOS = [
  { id: "sitio", numero: "01", nombre: "Sitio Web de Marca Personal", corto: "Sitio web", detalle: "Lo que ven sus seguidoras y empresas", hash: "", titulo: "Camila Villagrán, dirección y gobierno para fundadoras", Icono: Globe },
  { id: "agenda", numero: "02", nombre: "Agenda Ejecutiva y Tienda", corto: "Agenda y tienda", detalle: "Donde reservan mentorías o compran sus kits y libros", hash: "#agenda", titulo: "Agenda y tienda de Camila Villagrán", Icono: CalendarCheck },
  { id: "oficina", numero: "03", nombre: "Oficina Virtual de la CEO", corto: "Oficina CEO", detalle: "Su dashboard privado de control, notas y stock", hash: "#oficina", titulo: "Oficina de Camila Villagrán", Icono: LayoutDashboard },
] as const;

export type Espacio = (typeof ESPACIOS)[number]["id"];

export default function BarraEspacios({ actual, alIr }: { actual: Espacio; alIr: (e: Espacio) => void }) {
  return (
    <nav className="cv-espacios print:hidden" aria-label="Espacios de la demo">
      <div className="mx-auto grid max-w-7xl grid-cols-3 gap-2 px-3 py-3 sm:gap-3 sm:px-6">
        {ESPACIOS.map(({ id, numero, nombre, corto, detalle, Icono }) => (
          <button key={id} type="button" aria-current={id === actual ? "page" : undefined} onClick={() => alIr(id)}>
            <span className="cv-icono"><Icono size={18} aria-hidden /></span>
            <span className="min-w-0">
              <span className="cv-paso">{numero}</span>
              <span className="cv-nombre sm:hidden">{corto}</span>
              <span className="cv-nombre hidden sm:block">{nombre}</span>
              <span className="cv-detalle hidden lg:block">{detalle}</span>
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
