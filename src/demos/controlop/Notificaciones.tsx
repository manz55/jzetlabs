import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck, Clock, Camera, MapPin, Wrench } from "lucide-react";
import { momentoDe } from "./datos";
import type { Controles, TipoAlerta } from "./estado";

const ICONO = { llegada: MapPin, mantenimiento: Wrench, evidencia: Camera, tardanza: Clock } satisfies Record<TipoAlerta, unknown>;
const COLOR: Record<TipoAlerta, string> = { llegada: "var(--verde)", mantenimiento: "var(--ambar)", evidencia: "var(--tinta)", tardanza: "var(--rojo)" };

export default function Notificaciones({ b }: { b: Controles }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    const fuera = (e: PointerEvent) => caja.current && !caja.current.contains(e.target as Node) && setAbierto(false);
    addEventListener("keydown", tecla);
    addEventListener("pointerdown", fuera);
    return () => {
      removeEventListener("keydown", tecla);
      removeEventListener("pointerdown", fuera);
    };
  }, [abierto]);

  const { noLeidas } = b.resumen;
  return (
    <div ref={caja} className="relative">
      <button type="button" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} aria-label={`Notificaciones, ${noLeidas} sin leer`} className="co-icono-boton">
        <Bell size={18} strokeWidth={1.5} aria-hidden />
        {noLeidas > 0 && <span className="co-contador co-contador-rojo">{noLeidas}</span>}
      </button>
      {abierto && (
        <div className="co-panel-alertas" role="dialog" aria-label="Notificaciones">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--borde)] px-4 py-3">
            <h2 className="co-h3">Alertas recientes</h2>
            <button type="button" onClick={b.marcarTodasLeidas} disabled={!noLeidas} className="co-boton co-boton-linea co-boton-chico">
              <CheckCheck size={14} strokeWidth={1.5} aria-hidden /> Marcar todas leídas
            </button>
          </div>
          <ul className="max-h-[26rem] overflow-y-auto">
            {b.notificaciones.map((n) => {
              const Icono = ICONO[n.tipo];
              return (
                <li key={n.id} className="co-alerta" data-leida={n.leida ? "" : undefined}>
                  <Icono size={18} strokeWidth={1.5} aria-hidden style={{ color: COLOR[n.tipo], marginTop: 2 }} />
                  <div className="min-w-0">
                    <p className="text-[var(--tinta)]">{n.texto}</p>
                    <p className="text-xs">{momentoDe(n.ts)}</p>
                  </div>
                  {!n.leida && <button type="button" onClick={() => b.marcarLeida(n.id)} className="co-boton co-boton-linea co-boton-chico self-start">Leída</button>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
