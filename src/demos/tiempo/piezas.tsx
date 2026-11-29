import { type ReactNode } from "react";
import { type EstadoEstadia, type Solicitud } from "./datos";

const CARBON = "#1C1917";
const DORADO = "#B45309";
const TURQUESA = "#0F766E";

export function LogoCoralis({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const escala = size === "sm" ? "text-[1rem]" : size === "lg" ? "text-[1.6rem]" : "text-[1.25rem]";
  const sub = size === "sm" ? "text-[0.48rem]" : size === "lg" ? "text-[0.65rem]" : "text-[0.56rem]";
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className="relative shrink-0 rounded-full"
        style={{
          width: size === "sm" ? 24 : size === "lg" ? 36 : 28,
          height: size === "sm" ? 24 : size === "lg" ? 36 : 28,
          background: CARBON,
        }}
      >
        <span
          className="absolute inset-x-0 bottom-0 overflow-hidden"
          style={{ height: "50%", borderRadius: "0 0 9999px 9999px" }}
        >
          <span
            className="absolute inset-x-0 bottom-0"
            style={{ height: "100%", background: DORADO, borderRadius: "50% 50% 9999px 9999px" }}
          />
        </span>
        <span
          className="absolute inset-x-0"
          style={{
            height: 1.5,
            background: "white",
            top: "50%",
            transform: "translateY(-50%)",
          }}
        />
      </span>
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span
          className={`font-bold tracking-tight ${escala}`}
          style={{ fontFamily: '"Playfair Display", Georgia, serif', color: "inherit" }}
        >
          CORALIS
        </span>
        <span
          className={`font-semibold ${sub}`}
          style={{
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            letterSpacing: "0.18em",
            color: "inherit",
            opacity: 0.7,
          }}
        >
          TIEMPO COMPARTIDO &amp; RESORTS
        </span>
      </span>
    </span>
  );
}

const ESTADOS_ESTADIA: Record<EstadoEstadia, { texto: string; tono: string }> = {
  confirmada: { texto: "Confirmada", tono: "c-verde" },
  checkin: { texto: "Check-in realizado", tono: "c-azul" },
  checkout: { texto: "Check-out", tono: "c-gris" },
};

export function InsigniaEstadia({ estado }: { estado: EstadoEstadia }) {
  return <span className={`c-insignia ${ESTADOS_ESTADIA[estado].tono}`}>{ESTADOS_ESTADIA[estado].texto}</span>;
}

const PENDIENTE_POR_TIPO: Record<Solicitud["tipo"], string> = {
  pase: "Pendiente de validación",
  cambio: "Pendiente de aprobación del Club",
  pago: "En verificación por el Club",
};

export function InsigniaSolicitud({ solicitud }: { solicitud: Solicitud }) {
  if (solicitud.estado === "pendiente") return <span className="c-insignia c-ambar">{PENDIENTE_POR_TIPO[solicitud.tipo]}</span>;
  if (solicitud.estado === "rechazada") return <span className="c-insignia c-rojo">No aprobada</span>;
  return <span className="c-insignia c-verde">{solicitud.tipo === "pase" ? "Autorizado" : "Aprobada"}</span>;
}

export function Pildoras<T extends string>({
  etiqueta,
  opciones,
  activa,
  onElegir,
}: {
  etiqueta: string;
  opciones: { id: T; texto: string }[];
  activa: T;
  onElegir: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={etiqueta} className="flex flex-wrap gap-1.5">
      {opciones.map((o) => (
        <button key={o.id} type="button" className="c-pildora" aria-pressed={activa === o.id} onClick={() => onElegir(o.id)}>
          {o.texto}
        </button>
      ))}
    </div>
  );
}

export function CabezaModal({ titulo, detalle }: { titulo: string; detalle: ReactNode }) {
  return (
    <div className="pr-12">
      <h2 className="c-serif text-[1.35rem] leading-tight">{titulo}</h2>
      <p className="c-suave mt-1 text-[0.84rem]">{detalle}</p>
    </div>
  );
}

export function BtnPrimario({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="c-btn c-btn-turquesa">
      {children}
    </button>
  );
}

export const CARBON_COLOR = CARBON;
export const DORADO_COLOR = DORADO;
export const TURQUESA_COLOR = TURQUESA;
export const CREMA_COLOR = "#F5F5F4";
export const SERIF = '"Playfair Display", Georgia, serif';
export const SANS = '"Plus Jakarta Sans", system-ui, sans-serif';
