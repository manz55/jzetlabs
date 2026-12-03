import { useEffect, useState } from "react";
import { sinMovimiento } from "./animar";
import { horaYFecha, momento } from "./datos";
import { useEdicion } from "./edicion";

export default function Cintillo({ alAbrir }: { alAbrir: (id: string) => void }) {
  const { urgentes } = useEdicion();
  const [turno, setTurno] = useState(0);
  const [detenido, setDetenido] = useState(false);
  const primera = urgentes[0]?.id;

  useEffect(() => setTurno(0), [primera]);

  useEffect(() => {
    if (detenido || urgentes.length < 2 || sinMovimiento()) return;
    const t = window.setInterval(() => setTurno((n) => n + 1), 6000);
    return () => window.clearInterval(t);
  }, [detenido, urgentes.length]);

  if (!urgentes.length) return null;
  const posicion = turno % urgentes.length;
  const nota = urgentes[posicion];

  return (
    <section className="cc-cintillo" aria-label="Última Hora" onPointerEnter={() => setDetenido(true)} onPointerLeave={() => setDetenido(false)} onFocus={() => setDetenido(true)} onBlur={() => setDetenido(false)}>
      <div className="cc-ancho cc-cintillo-fila">
        <h2>Última Hora</h2>
        <button type="button" className="cc-cintillo-nota" onClick={() => alAbrir(nota.id)}>
          <time dateTime={momento(nota).toISOString()}>{horaYFecha(momento(nota))}</time>
          <span>{nota.titulo}</span>
        </button>
        {urgentes.length > 1 && (
          <button type="button" className="cc-cintillo-turno" onClick={() => setTurno(posicion + 1)} aria-label="Ver la siguiente alerta">
            {posicion + 1} de {urgentes.length}
          </button>
        )}
      </div>
    </section>
  );
}
