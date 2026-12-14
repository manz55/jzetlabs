import { CircleCheck, MapPinOff, ShieldAlert, TriangleAlert } from "lucide-react";
import { llegoTarde, minutosTarde } from "./reglas";
import type { Jornada, Marca, NivelServicio } from "./tipos";

export function ChipLlegada({ jornada }: { jornada: Jornada }) {
  return llegoTarde(jornada) ? (
    <span className="rn-chip rn-aviso">Tarde {minutosTarde(jornada)} min</span>
  ) : (
    <span className="rn-chip rn-ok">Puntual</span>
  );
}

export function ChipZona({ marca }: { marca: Marca }) {
  if (marca.sinGps)
    return (
      <span className="rn-chip rn-aviso">
        <MapPinOff size={12} aria-hidden /> Sin ubicación
      </span>
    );
  if (marca.enZona === false)
    return (
      <span className="rn-chip rn-error">
        <TriangleAlert size={12} aria-hidden /> Fuera de zona
      </span>
    );
  return (
    <span className="rn-chip rn-ok">
      <CircleCheck size={12} aria-hidden /> En zona
    </span>
  );
}

const SERVICIO: Record<NivelServicio, { clase: string; texto: string }> = {
  vencido: { clase: "rn-error", texto: "Servicio vencido" },
  proximo: { clase: "rn-aviso", texto: "Servicio próximo" },
  aldia: { clase: "rn-ok", texto: "Al día" },
};

export function ChipServicio({ nivel }: { nivel: NivelServicio }) {
  return <span className={`rn-chip ${SERVICIO[nivel].clase}`}>{SERVICIO[nivel].texto}</span>;
}

export function ChipCritica({ critica }: { critica: boolean }) {
  return critica ? (
    <span className="rn-chip rn-error">
      <ShieldAlert size={12} aria-hidden /> Crítica
    </span>
  ) : (
    <span className="rn-chip rn-aviso">Aviso</span>
  );
}
