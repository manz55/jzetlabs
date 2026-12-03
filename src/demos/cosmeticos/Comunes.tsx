import type { Estado } from "./estado";

export function Pildoras<T extends string>({ nombre, opciones, actual, alElegir, rotulo, bloqueada, blancas }: {
  nombre: string;
  opciones: readonly T[];
  actual: T;
  alElegir: (v: T) => void;
  rotulo?: (v: T) => string;
  bloqueada?: (v: T) => boolean;
  blancas?: boolean;
}) {
  return (
    <div className={`am-pildoras ${blancas ? "am-pildoras-blancas" : ""}`} role="group" aria-label={nombre}>
      {opciones.map((o) => (
        <button key={o} type="button" aria-pressed={actual === o} disabled={bloqueada?.(o)} onClick={() => alElegir(o)}>
          {rotulo ? rotulo(o) : o}
        </button>
      ))}
    </div>
  );
}

export function Sello({ estado }: { estado: Estado }) {
  const tono = estado === "Por confirmar" ? "am-estado-nuevo" : estado === "Entregado" || estado === "Atendida" ? "am-estado-cerrado" : "am-estado-listo";
  return <span className={`am-estado ${tono}`}>{estado}</span>;
}

export function Muestra({ color }: { color: string }) {
  return <span className="size-4 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: color }} aria-hidden />;
}
