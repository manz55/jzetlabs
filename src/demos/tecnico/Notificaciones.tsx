import { useEffect, useRef, useState } from "react";
import { Bell, BellRing, Camera, CheckCheck, Clock, MapPin, MapPinOff, Package, ShieldAlert, Wrench } from "lucide-react";
import { momentoDe, type NotificacionDirecta, type TipoAlerta } from "./modelos";

const ICONO = { llegada: MapPin, flota: Wrench, evidencia: Camera, tardanza: Clock, material: Package, aviso: BellRing, fraude: ShieldAlert, gps: MapPinOff } satisfies Record<TipoAlerta, unknown>;
const COLOR: Record<TipoAlerta, string> = { llegada: "var(--verde)", flota: "var(--ambar)", evidencia: "var(--marino)", tardanza: "var(--rojo)", material: "var(--acero)", aviso: "var(--ambar)", fraude: "var(--rojo)", gps: "var(--rojo)" };

type Props = { items: NotificacionDirecta[]; alLeer: (id: string) => void; alLeerTodas?: () => void; rotuloLeer: string };

export default function Notificaciones({ items, alLeer, alLeerTodas, rotuloLeer }: Props) {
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

  const noLeidas = items.filter((n) => !n.leida).length;
  return (
    <div ref={caja} className="relative">
      <button type="button" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} aria-label={`Notificaciones, ${noLeidas} sin leer`} className="cl-boton cl-boton-linea cl-campana">
        <Bell size={18} strokeWidth={1.5} aria-hidden />
        {noLeidas > 0 && <span className="cl-contador">{noLeidas}</span>}
      </button>
      {abierto && (
        <div className="cl-alertas" role="dialog" aria-label="Notificaciones">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--borde)] px-4 py-3">
            <h2 className="cl-h2">Notificaciones</h2>
            {alLeerTodas && (
              <button type="button" onClick={alLeerTodas} disabled={!noLeidas} className="cl-boton cl-boton-linea cl-boton-chico">
                <CheckCheck size={14} strokeWidth={1.5} aria-hidden /> Marcar todas leídas
              </button>
            )}
          </div>
          <ul className="max-h-[26rem] overflow-y-auto">
            {items.map((n) => {
              const Icono = ICONO[n.tipo];
              return (
                <li key={n.id} className="cl-alerta" data-leida={n.leida ? "" : undefined}>
                  <Icono size={18} strokeWidth={1.5} aria-hidden style={{ color: COLOR[n.tipo], marginTop: 2 }} />
                  <div className="min-w-0">
                    <p className="text-[var(--marino)]">{n.texto}</p>
                    <p className="text-xs">{momentoDe(n.ts)}</p>
                  </div>
                  {!n.leida && (
                    <button type="button" onClick={() => alLeer(n.id)} className="cl-boton cl-boton-linea cl-boton-chico self-start">
                      {rotuloLeer}
                    </button>
                  )}
                </li>
              );
            })}
            {!items.length && <li className="px-4 py-6 text-sm">Sin notificaciones.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
