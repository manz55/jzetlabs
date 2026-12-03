import { useState } from "react";
import { Boxes, ChartNoAxesColumn, ClipboardList, ListTodo, NotebookPen, type LucideIcon } from "lucide-react";
import { fechaLarga, hoyIso, kitsDisponibles, MATERIALES, MINIMO } from "./agenda";
import { FOTOS } from "./datos";
import type { Controles } from "./estado";
import Bitacora from "./Bitacora";
import Indicadores from "./Indicadores";
import Inventario from "./Inventario";
import Pendientes from "./Pendientes";
import Ventas from "./Ventas";

export type Modulo = "indicadores" | "ventas" | "pendientes" | "bitacora" | "inventario";

const MODULOS: { id: Modulo; nombre: string; Icono: LucideIcon }[] = [
  { id: "indicadores", nombre: "Indicadores del mes", Icono: ChartNoAxesColumn },
  { id: "ventas", nombre: "Agenda y ventas", Icono: ClipboardList },
  { id: "pendientes", nombre: "Pendientes", Icono: ListTodo },
  { id: "bitacora", nombre: "Bitácora privada", Icono: NotebookPen },
  { id: "inventario", nombre: "Stock y materiales", Icono: Boxes },
];

export default function Oficina(props: Controles & { alVerSitio: () => void; alNueva: () => void }) {
  const [modulo, setModulo] = useState<Modulo>("indicadores");
  const { oficina } = props;
  const avisos: Partial<Record<Modulo, number>> = {
    ventas: oficina.ordenes.filter((o) => !o.pagadaEl).length,
    pendientes: oficina.pendientes.filter((p) => !p.hecho).length,
    inventario: MATERIALES.filter((m) => oficina.inventario[m.id] < MINIMO).length,
  };

  return (
    <div className="of">
      <aside className="of-lateral">
        <div className="of-persona">
          <img src={FOTOS.avatar} alt="" />
          <div>
            <p>Camila Villagrán</p>
            <span>Oficina privada</span>
          </div>
        </div>
        <nav aria-label="Módulos de la oficina">
          {MODULOS.map(({ id, nombre, Icono }) => (
            <button key={id} type="button" aria-current={id === modulo ? "page" : undefined} onClick={() => setModulo(id)}>
              <Icono size={18} aria-hidden />
              <span>{nombre}</span>
              {!!avisos[id] && <b>{avisos[id]}</b>}
            </button>
          ))}
        </nav>
        <p className="of-pie">Kits listos para enviar: {kitsDisponibles(oficina)}</p>
      </aside>

      <main className="of-area">
        <header className="of-cabecera">
          <div>
            <h1>{MODULOS.find((m) => m.id === modulo)!.nombre}</h1>
            <p>{fechaLarga(hoyIso())}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="cv-boton" onClick={props.alNueva}>Registrar venta</button>
            <button type="button" className="cv-boton cv-boton-claro" onClick={props.alVerSitio}>Ver sitio</button>
            <button type="button" className="cv-boton cv-boton-claro" onClick={props.restablecer}>Reiniciar datos</button>
          </div>
        </header>
        {modulo === "indicadores" && <Indicadores oficina={oficina} alAbrir={setModulo} />}
        {modulo === "ventas" && <Ventas {...props} />}
        {modulo === "pendientes" && <Pendientes {...props} />}
        {modulo === "bitacora" && <Bitacora {...props} />}
        {modulo === "inventario" && <Inventario {...props} />}
      </main>
    </div>
  );
}
