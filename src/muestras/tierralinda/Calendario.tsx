import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MESES, NOMBRE_ESTADO, fechaLarga, iso, nombreMes, type EstadoFecha } from "./datos";

type Props = { estadoDe: (f: string) => EstadoFecha; elegida: string; alElegir: (f: string) => void; bloquear?: EstadoFecha[] };

export default function Calendario({ estadoDe, elegida, alElegir, bloquear = [] }: Props) {
  const [indice, setIndice] = useState(0);
  const { anio, mes } = MESES[indice];
  const hueco = (new Date(anio, mes, 1).getDay() + 6) % 7;
  const dias = new Date(anio, mes + 1, 0).getDate();
  return (
    <div className="tl-calendario">
      <div className="tl-mes">
        <button type="button" onClick={() => setIndice(indice - 1)} disabled={indice === 0} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
        <h3 aria-live="polite">{nombreMes(anio, mes)}</h3>
        <button type="button" onClick={() => setIndice(indice + 1)} disabled={indice === MESES.length - 1} aria-label="Mes siguiente"><ChevronRight size={18} /></button>
      </div>
      <div className="tl-dias">
        {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => <span key={d}>{d}</span>)}
        {Array.from({ length: hueco }, (_, i) => <i key={i} />)}
        {Array.from({ length: dias }, (_, i) => {
          const f = iso(anio, mes, i + 1);
          const estado = estadoDe(f);
          return (
            <button key={f} type="button" data-estado={estado} aria-pressed={elegida === f} disabled={bloquear.includes(estado)} onClick={() => alElegir(f)} aria-label={`${fechaLarga(f)}: ${NOMBRE_ESTADO[estado]}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
      <ul className="tl-leyenda">
        {(Object.keys(NOMBRE_ESTADO) as EstadoFecha[]).map((e) => <li key={e} data-estado={e}>{NOMBRE_ESTADO[e]}</li>)}
      </ul>
    </div>
  );
}
