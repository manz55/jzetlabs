import { SITIOS } from "./catalogo";
import type { Posicion } from "./tipos";

const LIMITES = { norte: 14.66, sur: 14.5, oeste: -90.64, este: -90.44 };

const aPorcentaje = (p: { lat: number; lng: number }) => {
  const x = ((p.lng - LIMITES.oeste) / (LIMITES.este - LIMITES.oeste)) * 100;
  const y = ((LIMITES.norte - p.lat) / (LIMITES.norte - LIMITES.sur)) * 100;
  return x < 0 || x > 100 || y < 0 || y > 100 ? null : { x, y };
};

export type PuntoTecnico = { id: string; nombre: string; posicion: Posicion | null; tono: "ok" | "aviso" | "error" };

const TONO = { ok: "bg-emerald-600", aviso: "bg-amber-500", error: "bg-rose-600" };

export function Mapa({ puntos, elegido, alElegir }: { puntos: PuntoTecnico[]; elegido: string | null; alElegir: (id: string) => void }) {
  return (
    <div className="rn-mapa relative aspect-[6/5] w-full overflow-hidden rounded-2xl border border-slate-200" role="group" aria-label="Mapa de sitios y técnicos del área metropolitana">
      {SITIOS.map((s) => {
        const p = aPorcentaje(s);
        if (!p) return null;
        return (
          <span key={s.id} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            <span className="size-3 rounded-[3px] border-2 border-[#0E1A2B] bg-white" />
            <span className="mt-0.5 whitespace-nowrap rounded bg-white/85 px-1 text-[0.6rem] font-bold text-slate-600">{s.zona}</span>
          </span>
        );
      })}
      {puntos.map((t) => {
        const p = t.posicion ? aPorcentaje(t.posicion) : null;
        if (!p) return null;
        const activo = elegido === t.id;
        return (
          <button
            key={t.id}
            type="button"
            aria-label={`Ver a ${t.nombre}`}
            aria-pressed={activo}
            onClick={() => alElegir(t.id)}
            className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white text-[0.58rem] font-extrabold text-white shadow-md transition ${TONO[t.tono]} ${activo ? "z-10 size-9 ring-4 ring-[#1D4ED8]/40" : "size-7 hover:scale-110"}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            {t.nombre
              .split(" ")
              .slice(0, 2)
              .map((w) => w[0])
              .join("")}
          </button>
        );
      })}
      <ul className="absolute bottom-2 left-2 flex flex-wrap gap-x-3 gap-y-1 rounded-lg bg-white/90 px-2.5 py-1.5 text-[0.66rem] font-bold text-slate-600">
        <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-emerald-600" />En zona</li>
        <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-amber-500" />Sin ubicación reciente</li>
        <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-rose-600" />Fuera de zona</li>
        <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] border-2 border-[#0E1A2B] bg-white" />Sitio</li>
      </ul>
    </div>
  );
}

