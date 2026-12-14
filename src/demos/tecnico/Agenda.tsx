import { SelloEstado } from "./Comunes";
import { FRANJAS, TECNICOS, buscarServicio, diaDesdeHoy, fechaDe } from "./datos";
import { esAbierta, type Controles } from "./estado";

export default function Agenda({ b }: { b: Controles }) {
  const hoy = diaDesdeHoy(0);
  const deHoy = b.solicitudes.filter((s) => esAbierta(s) && s.fecha === hoy);
  const columnas = [...TECNICOS.map((t) => ({ id: t.id as string | undefined, titulo: t.nombre, detalle: t.cobertura })), { id: undefined, titulo: "Sin asignar", detalle: "Esperan técnico" }];
  return (
    <section className="grid min-w-0 gap-4">
      <p className="text-sm">Visitas abiertas del {fechaDe(hoy)}, ordenadas por franja.</p>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {columnas.map((c) => {
          const visitas = deHoy.filter((s) => s.tecnicoId === c.id).sort((x, y) => FRANJAS.indexOf(x.franja) - FRANJAS.indexOf(y.franja));
          return (
            <div key={c.titulo} className="tc-tarjeta grid min-w-0 content-start gap-3 p-5">
              <div>
                <h3 className="tc-h3">{c.titulo}</h3>
                <p className="text-sm">{c.detalle}</p>
              </div>
              {visitas.map((s) => (
                <div key={s.codigo} className="grid gap-1 rounded-2xl bg-[var(--fondo)] p-3 text-sm">
                  <div className="flex items-center justify-between gap-2"><b className="text-[var(--tinta)]">{s.franja}</b><SelloEstado estado={s.estado} /></div>
                  <span>{s.cliente}, {s.zona}</span>
                  <span>{buscarServicio(s.servicioId).nombre}</span>
                </div>
              ))}
              {!visitas.length && <p className="text-sm">Sin visitas pendientes hoy.</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
