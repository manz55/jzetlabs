import { useState } from "react";
import { BrushCleaning, Check, UserRound, Wrench } from "lucide-react";
import { fecha, hoyIso } from "./cuentas";
import { CUARTOS, ESTADOS_CUARTO, nombreEstadoCuarto, tipoDe, type EstadoCuarto } from "./datos";
import type { Controles } from "./estado";

const ICONOS: Record<EstadoCuarto, typeof Check> = { disponible: Check, ocupada: UserRound, limpieza: BrushCleaning, mantenimiento: Wrench };

export default function Rack({ controles }: { controles: Controles }) {
  const { hotel, cambiarCuarto } = controles;
  const [filtro, setFiltro] = useState<EstadoCuarto | "todas">("todas");
  const hoy = hoyIso();
  const visibles = CUARTOS.filter((c) => filtro === "todas" || hotel.cuartos[c.numero] === filtro);
  const filtros = [{ id: "todas" as const, nombre: "Todas", total: CUARTOS.length }, ...ESTADOS_CUARTO.map((e) => ({ ...e, total: CUARTOS.filter((c) => hotel.cuartos[c.numero] === e.id).length }))];

  return (
    <section id="ca-rack" className="ca-ficha p-5 sm:p-6" aria-label="Rack de habitaciones">
      <h2 className="ca-h2-chico">Rack de habitaciones</h2>
      <p className="ca-suave mt-1 text-[0.9rem]">Toque un icono para cambiar el estado.</p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar habitaciones">
        {filtros.map((f) => (
          <button key={f.id} type="button" className="ca-pildora tabular-nums" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
            {f.nombre} {f.total}
          </button>
        ))}
      </div>
      {visibles.length === 0 && <p className="ca-suave mt-5">No hay habitaciones en ese estado.</p>}
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibles.map((c) => {
          const estado = hotel.cuartos[c.numero];
          const enCasa = hotel.reservas.find((r) => r.cuarto === c.numero && r.estado === "hospedada");
          const proxima = hotel.reservas
            .filter((r) => r.cuarto === c.numero && (r.estado === "nueva" || r.estado === "confirmada") && r.salida > hoy)
            .sort((a, b) => a.entrada.localeCompare(b.entrada))[0];
          return (
            <li key={c.numero} className="ca-cuarto" data-estado={estado}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="ca-cuarto-numero tabular-nums">{c.numero}</p>
                <p className="ca-cuarto-estado">{nombreEstadoCuarto(estado)}</p>
              </div>
              <p className="truncate text-[0.85rem] font-semibold">{tipoDe(c.tipo).nombre.replace("Habitación ", "")}</p>
              <p className="ca-suave min-h-[2.5rem] text-[0.8rem] leading-snug tabular-nums">
                {enCasa ? `${enCasa.nombre}, sale ${fecha(enCasa.salida)}` : proxima ? `Llega ${proxima.nombre}, ${fecha(proxima.entrada)}` : "Sin reservas próximas"}
              </p>
              <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label={`Estado de la habitación ${c.numero}`}>
                {ESTADOS_CUARTO.map((e) => {
                  const Icono = ICONOS[e.id];
                  return (
                    <button key={e.id} type="button" title={e.nombre} aria-label={e.nombre} aria-pressed={estado === e.id} data-estado={e.id} onClick={() => cambiarCuarto(c.numero, e.id)}>
                      <Icono size={16} aria-hidden />
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
      <ul className="ca-suave mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.82rem]" aria-label="Significado de los iconos">
        {ESTADOS_CUARTO.map((e) => {
          const Icono = ICONOS[e.id];
          return (
            <li key={e.id} className="flex items-center gap-1.5">
              <Icono size={15} aria-hidden /> {e.nombre}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
