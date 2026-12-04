import { ChevronLeft, ChevronRight } from "lucide-react";
import { ESTADOS, HOY, MESES, NOMBRE_ESTADO, fechaLarga, iso, nombreMes, type EstadoFecha } from "./datos";

type Props = {
  mes: number;
  alCambiarMes: (mes: number) => void;
  estadoDe: (f: string) => EstadoFecha;
  elegida: string;
  alElegir: (f: string) => void;
  bloquear?: EstadoFecha[];
};

export default function Calendario({ mes, alCambiarMes, estadoDe, elegida, alElegir, bloquear = [] }: Props) {
  const { anio, mes: numero } = MESES[mes];
  const hueco = (new Date(anio, numero, 1).getDay() + 6) % 7;
  const dias = new Date(anio, numero + 1, 0).getDate();
  return (
    <div className="tl-calendario">
      <div className="tl-mes">
        <button type="button" onClick={() => alCambiarMes(mes - 1)} disabled={mes === 0} aria-label="Mes anterior"><ChevronLeft size={18} strokeWidth={1.5} /></button>
        <h3 aria-live="polite">{nombreMes(mes)}</h3>
        <button type="button" onClick={() => alCambiarMes(mes + 1)} disabled={mes === MESES.length - 1} aria-label="Mes siguiente"><ChevronRight size={18} strokeWidth={1.5} /></button>
      </div>
      <div className="tl-dias">
        {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => <span key={d}>{d}</span>)}
        {Array.from({ length: hueco }, (_, i) => <i key={i} />)}
        {Array.from({ length: dias }, (_, i) => {
          const f = iso(anio, numero, i + 1);
          const pasada = f < HOY;
          const estado = estadoDe(f);
          return (
            <button key={f} type="button" data-estado={pasada ? "pasada" : estado} aria-pressed={elegida === f} disabled={pasada || bloquear.includes(estado)} onClick={() => alElegir(f)} aria-label={`${fechaLarga(f)}: ${pasada ? "fecha pasada" : NOMBRE_ESTADO[estado]}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
      <ul className="tl-leyenda">
        {ESTADOS.map((e) => <li key={e} data-estado={e}>{NOMBRE_ESTADO[e]}</li>)}
      </ul>
    </div>
  );
}
