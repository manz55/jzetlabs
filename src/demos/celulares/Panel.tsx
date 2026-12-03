import { useState } from "react";
import { Boxes, Receipt, RotateCcw, Wrench } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { Cifra } from "./Cifra";
import { PanelInventario } from "./PanelInventario";
import { PanelOrdenes } from "./PanelOrdenes";
import { PanelTaller } from "./PanelTaller";
import { POCAS, esDeHoy, qz, totalDe, type Nexus } from "./datos";

export type Seccion = "ordenes" | "inventario" | "taller";

const entero = (n: number) => String(Math.round(n));
const TEMA = { tinta: "#0b0d12", linea: "#e4e7ee", radio: ".9rem" };

export function Panel({ n, seccion, alSeccion, alVerOrden }: { n: Nexus; seccion: Seccion; alSeccion: (s: Seccion) => void; alVerOrden: (id: string) => void }) {
  const [reiniciar, setReiniciar] = useState(false);
  const porConfirmar = n.ordenes.filter((o) => o.estado === "nueva").length;
  const deHoy = n.ordenes.filter((o) => esDeHoy(o.fecha) && (o.estado === "confirmada" || o.estado === "entregada"));
  const vendido = deHoy.reduce((s, o) => s + totalDe(o), 0);
  const enTaller = n.reparaciones.filter((r) => r.estado >= 1 && r.estado <= 4).length;
  const citas = n.reparaciones.filter((r) => r.nueva).length;
  const alertas = Object.values(n.inventario).filter((v) => v.stock <= POCAS).length;

  const abrir = (destino: Seccion) => {
    alSeccion(destino);
    mostrarModulos();
  };

  return (
    <div className="nx-panel">
      <div className="nx-ancho">
        <div className="nx-panel-cabeza">
          <div>
            <h1>Panel de Nexus Mobile</h1>
            <p className="nx-suave">Lo urgente primero: órdenes por confirmar y equipos en taller.</p>
          </div>
          <button
            type="button"
            className={`nx-btn ${reiniciar ? "nx-peligro" : "nx-contorno"}`}
            onBlur={() => setReiniciar(false)}
            onClick={() => {
              if (!reiniciar) return setReiniciar(true);
              n.reiniciar();
              setReiniciar(false);
            }}
          >
            <RotateCcw size={16} aria-hidden /> {reiniciar ? "Sí, borrar mis cambios" : "Restablecer datos"}
          </button>
        </div>

        <Kpis
          tema={TEMA}
          items={[
            { etiqueta: "Órdenes por confirmar", valor: <Cifra valor={porConfirmar} formato={entero} desde={0} />, nota: porConfirmar ? "Atender ahora" : "Todo al día" },
            { etiqueta: "Ventas del día", valor: <Cifra valor={vendido} formato={qz} desde={0} />, nota: `${deHoy.length} ${deHoy.length === 1 ? "orden confirmada" : "órdenes confirmadas"}` },
            { etiqueta: "Equipos en taller", valor: <Cifra valor={enTaller} formato={entero} desde={0} />, nota: citas ? `${citas} ${citas === 1 ? "cita nueva" : "citas nuevas"}` : "Sin citas nuevas" },
            { etiqueta: "Alertas de stock bajo", valor: <Cifra valor={alertas} formato={entero} desde={0} />, nota: `Presentaciones con ${POCAS} o menos` },
          ]}
        />
        <Atajos
          tema={TEMA}
          items={[
            { texto: `Confirmar órdenes (${porConfirmar})`, Icono: Receipt, alTocar: () => abrir("ordenes") },
            { texto: "Actualizar stock y precios", Icono: Boxes, alTocar: () => abrir("inventario") },
            { texto: `Atender el taller (${citas} nuevas)`, Icono: Wrench, alTocar: () => abrir("taller") },
          ]}
        />
        <Modulos
          tema={TEMA}
          actual={seccion}
          alCambiar={alSeccion}
          items={[
            { id: "ordenes", nombre: "Órdenes de Venta", cuenta: porConfirmar },
            { id: "inventario", nombre: "Inventario y Precios" },
            { id: "taller", nombre: "Taller Técnico", cuenta: citas },
          ]}
        />

        {seccion === "ordenes" && <PanelOrdenes n={n} />}
        {seccion === "inventario" && <PanelInventario n={n} />}
        {seccion === "taller" && <PanelTaller n={n} alVer={alVerOrden} />}
      </div>
    </div>
  );
}
