import { useState } from "react";
import { Boxes, ClipboardList, ListTodo, RotateCcw, ExternalLink } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { cuposVendidos, fechaLarga, hoyIso, kitsDisponibles, MATERIALES, MINIMO, quetzales, total } from "./agenda";
import { CUPOS_TALLER, FOTOS, oferta } from "./datos";
import type { Controles } from "./estado";
import Bitacora from "./Bitacora";
import Indicadores from "./Indicadores";
import Inventario from "./Inventario";
import Pendientes from "./Pendientes";
import Ventas from "./Ventas";

export type Modulo = "indicadores" | "ventas" | "pendientes" | "bitacora" | "inventario";

const TEMA = { tinta: "#4a1526", linea: "#e6dbd5", radio: "14px" };

export default function Oficina(props: Controles & { alVerSitio: () => void; alNueva: () => void }) {
  const [modulo, setModulo] = useState<Modulo>("indicadores");
  const { oficina } = props;
  const mes = hoyIso().slice(0, 7);
  const ingresos = oficina.ordenes.filter((o) => o.pagadaEl?.startsWith(mes)).reduce((n, o) => n + total(o), 0);
  const porCobrar = oficina.ordenes.filter((o) => !o.pagadaEl);
  const sesiones = oficina.ordenes.filter((o) => oferta(o.ofertaId).tipo === "sesion" && !o.cerrada).length;
  const kits = kitsDisponibles(oficina);
  const abiertos = oficina.pendientes.filter((p) => !p.hecho).length;
  const bajos = MATERIALES.filter((m) => oficina.inventario[m.id] < MINIMO).length;

  const abrir = (destino: Modulo) => {
    setModulo(destino);
    mostrarModulos();
  };

  return (
    <main className="of">
      <header className="of-cabecera">
        <img src={FOTOS.avatar} alt="" />
        <div>
          <h1>Oficina de Camila Villagrán</h1>
          <p>{fechaLarga(hoyIso())}</p>
        </div>
      </header>

      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Ingresos confirmados del mes", valor: quetzales(ingresos), nota: `${quetzales(porCobrar.reduce((n, o) => n + total(o), 0))} por validar` },
          { etiqueta: "Sesiones 1 a 1 agendadas", valor: sesiones, nota: "diagnósticos y advisory" },
          { etiqueta: "Cupos vendidos, taller zona 10", valor: `${cuposVendidos(oficina)} de ${CUPOS_TALLER}`, nota: "Westin Camino Real" },
          { etiqueta: "Kits Ejecutivos disponibles", valor: kits, nota: kits < MINIMO ? "conviene reimprimir" : "libro y planner completos" },
        ]}
      />
      <Atajos
        tema={TEMA}
        items={[
          { texto: "Registrar venta", Icono: ClipboardList, alTocar: props.alNueva },
          { texto: "Revisar pendientes", Icono: ListTodo, alTocar: () => abrir("pendientes") },
          { texto: "Actualizar stock", Icono: Boxes, alTocar: () => abrir("inventario") },
          { texto: "Ver sitio público", Icono: ExternalLink, alTocar: props.alVerSitio },
        ]}
      />
      <Modulos
        tema={TEMA}
        actual={modulo}
        alCambiar={setModulo}
        items={[
          { id: "indicadores", nombre: "Resumen del mes" },
          { id: "ventas", nombre: "Agenda y ventas", cuenta: porCobrar.length },
          { id: "pendientes", nombre: "Pendientes", cuenta: abiertos },
          { id: "bitacora", nombre: "Bitácora privada" },
          { id: "inventario", nombre: "Stock y materiales", cuenta: bajos },
        ]}
      />

      {modulo === "indicadores" && <Indicadores oficina={oficina} alAbrir={abrir} />}
      {modulo === "ventas" && <Ventas {...props} />}
      {modulo === "pendientes" && <Pendientes {...props} />}
      {modulo === "bitacora" && <Bitacora {...props} />}
      {modulo === "inventario" && <Inventario {...props} />}

      <button type="button" className="of-restablecer" onClick={props.restablecer}>
        <RotateCcw size={14} strokeWidth={1.5} aria-hidden /> Restablecer la oficina
      </button>
    </main>
  );
}
