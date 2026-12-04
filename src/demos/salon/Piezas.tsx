import { diaMes, diaSemana, fechaCorta, horasLibres, masDias, mesLargo, NOMBRE_ESTADO, type Estado, type EstadoCita, type EspecialistaId, type TratamientoId } from "./datos";

export function Chip({ estado }: { estado: EstadoCita }) {
  return <span className={`chip chip-${estado}`}>{NOMBRE_ESTADO[estado]}</span>;
}

export function Horario({
  estado,
  especialistaId,
  tratamientoId,
  fecha,
  hora,
  alFecha,
  alHora,
  ignorar,
}: {
  estado: Estado;
  especialistaId: EspecialistaId;
  tratamientoId: TratamientoId;
  fecha: string;
  hora: string;
  alFecha: (f: string) => void;
  alHora: (h: string) => void;
  ignorar?: string;
}) {
  const dias = Array.from({ length: 14 }, (_, i) => masDias(i));
  const libres = horasLibres(estado, especialistaId, tratamientoId, fecha, ignorar);
  return (
    <div className="grid min-w-0 gap-3">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7" role="group" aria-label="Fecha">
        {dias.map((f) => (
          <button key={f} type="button" aria-pressed={fecha === f} aria-label={fechaCorta(f)} disabled={!horasLibres(estado, especialistaId, tratamientoId, f, ignorar).length} onClick={() => alFecha(f)} className="opcion opcion-fecha">
            <span>{diaSemana(f)}</span>
            <b>{diaMes(f)}</b>
            <span>{mesLargo(f).slice(0, 3)}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Horario disponible">
        {libres.map((h) => (
          <button key={h} type="button" aria-pressed={hora === h} onClick={() => alHora(h)} className="opcion">
            {h}
          </button>
        ))}
        {!libres.length && <p className="text-[0.88rem] text-[var(--suave)]">Sin horarios libres ese día. Pruebe otra fecha.</p>}
      </div>
    </div>
  );
}
