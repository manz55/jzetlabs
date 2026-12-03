import { BedDouble, ConciergeBell, Plus, RotateCcw } from "lucide-react";
import { irA } from "./animar";
import Bandeja from "./Bandeja";
import { cuentaDe, diaLargo, hoyIso, quetzales } from "./cuentas";
import { CUARTOS } from "./datos";
import type { Controles } from "./estado";
import Rack from "./Rack";

export default function Recepcion({ controles, alNuevaReserva }: { controles: Controles; alNuevaReserva: () => void }) {
  const { hotel } = controles;
  const hoy = hoyIso();
  const estados = CUARTOS.map((c) => hotel.cuartos[c.numero]);
  const ocupadas = estados.filter((e) => e === "ocupada").length;
  const llegadas = hotel.reservas.filter((r) => r.entrada === hoy && (r.estado === "nueva" || r.estado === "confirmada")).length;
  const porLimpiar = estados.filter((e) => e === "limpieza").length;
  const cobradas = hotel.reservas.filter((r) => r.cobrada === hoy && r.estado !== "cancelada");
  const ingresos = cobradas.reduce((s, r) => s + cuentaDe(r).total, 0);

  const indicadores = [
    { nombre: "Ocupación actual", valor: `${Math.round((ocupadas / CUARTOS.length) * 100)}%`, nota: `${ocupadas} de ${CUARTOS.length} habitaciones` },
    { nombre: "Check-ins pendientes", valor: String(llegadas), nota: "Llegadas de hoy sin registrar" },
    { nombre: "Habitaciones por limpiar", valor: String(porLimpiar), nota: "En manos de ama de llaves" },
    { nombre: "Ingresos del día", valor: quetzales(ingresos), nota: `${cobradas.length} ${cobradas.length === 1 ? "cobro registrado" : "cobros registrados"}` },
  ];

  return (
    <main className="ca-ancho ca-ancho-panel py-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="ca-h1-panel">Recepción y ama de llaves</h1>
          <p className="ca-suave mt-2 tabular-nums first-letter:uppercase">{diaLargo(hoy)}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="ca-boton" onClick={alNuevaReserva}>
            <Plus size={17} aria-hidden /> Nueva reserva
          </button>
          <button type="button" className="ca-boton ca-boton-linea" onClick={() => irA("ca-rack")}>
            <BedDouble size={17} aria-hidden /> Habitaciones
          </button>
          <button type="button" className="ca-boton ca-boton-linea" onClick={() => irA("ca-bandeja")}>
            <ConciergeBell size={17} aria-hidden /> Bandeja
          </button>
          <button type="button" className="ca-boton ca-boton-linea" onClick={controles.restablecer}>
            <RotateCcw size={17} aria-hidden /> Restablecer turno
          </button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {indicadores.map((k) => (
          <div key={k.nombre} className="ca-indicador">
            <dt>{k.nombre}</dt>
            <dd className="ca-cifra tabular-nums">{k.valor}</dd>
            <dd className="ca-suave text-[0.82rem] tabular-nums">{k.nota}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-7">
          <Rack controles={controles} />
        </div>
        <div className="min-w-0 xl:col-span-5">
          <Bandeja controles={controles} />
        </div>
      </div>
    </main>
  );
}
