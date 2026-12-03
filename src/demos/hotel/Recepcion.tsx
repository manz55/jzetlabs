import { useState } from "react";
import { BedDouble, ConciergeBell, Plus, RotateCcw } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import Bandeja from "./Bandeja";
import { cuentaDe, diaLargo, hoyIso, quetzales } from "./cuentas";
import { CUARTOS } from "./datos";
import type { Controles } from "./estado";
import Rack from "./Rack";

const TEMA = { tinta: "#1f2937", linea: "#e5e7eb", radio: "14px" };
type ModuloRecepcion = "rack" | "bandeja";

export default function Recepcion({ controles, alNuevaReserva }: { controles: Controles; alNuevaReserva: () => void }) {
  const [modulo, setModulo] = useState<ModuloRecepcion>("rack");
  const { hotel } = controles;
  const hoy = hoyIso();
  const estados = CUARTOS.map((c) => hotel.cuartos[c.numero]);
  const ocupadas = estados.filter((e) => e === "ocupada").length;
  const llegadas = hotel.reservas.filter((r) => r.entrada === hoy && (r.estado === "nueva" || r.estado === "confirmada")).length;
  const porLimpiar = estados.filter((e) => e === "limpieza").length;
  const cobradas = hotel.reservas.filter((r) => r.cobrada === hoy && r.estado !== "cancelada");
  const ingresos = cobradas.reduce((s, r) => s + cuentaDe(r).total, 0);
  const solicitudesAbiertas = hotel.solicitudes.filter((s) => s.estado !== "atendido").length;

  const abrir = (destino: ModuloRecepcion) => {
    setModulo(destino);
    mostrarModulos();
  };

  return (
    <main className="ca-ancho ca-ancho-panel py-8">
      <div>
        <h1 className="ca-h1-panel">Recepción y ama de llaves</h1>
        <p className="ca-suave mt-2 tabular-nums first-letter:uppercase">{diaLargo(hoy)}</p>
      </div>

      <div className="mt-6">
        <Kpis
          tema={TEMA}
          items={[
            { etiqueta: "Ocupación actual", valor: `${Math.round((ocupadas / CUARTOS.length) * 100)}%`, nota: `${ocupadas} de ${CUARTOS.length} habitaciones` },
            { etiqueta: "Check-ins pendientes", valor: llegadas, nota: "llegadas de hoy sin registrar" },
            { etiqueta: "Habitaciones por limpiar", valor: porLimpiar, nota: "en manos de ama de llaves" },
            { etiqueta: "Ingresos del día", valor: quetzales(ingresos), nota: `${cobradas.length} ${cobradas.length === 1 ? "cobro registrado" : "cobros registrados"}` },
          ]}
        />
        <Atajos
          tema={TEMA}
          items={[
            { texto: "Nueva reserva", Icono: Plus, alTocar: alNuevaReserva },
            { texto: "Cambiar estado de habitaciones", Icono: BedDouble, alTocar: () => abrir("rack") },
            { texto: "Atender la bandeja", Icono: ConciergeBell, alTocar: () => abrir("bandeja") },
            { texto: "Restablecer turno", Icono: RotateCcw, alTocar: controles.restablecer },
          ]}
        />
        <Modulos
          tema={TEMA}
          actual={modulo}
          alCambiar={setModulo}
          items={[
            { id: "rack", nombre: "Habitaciones", cuenta: porLimpiar },
            { id: "bandeja", nombre: "Reservas y solicitudes", cuenta: solicitudesAbiertas },
          ]}
        />
        {modulo === "rack" ? <Rack controles={controles} /> : <Bandeja controles={controles} />}
      </div>
    </main>
  );
}
