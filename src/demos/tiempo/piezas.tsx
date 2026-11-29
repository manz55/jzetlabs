import { type ReactNode } from "react";
import { type EstadoEstadia, type Pais, type Solicitud, type TipoSolicitud } from "./datos";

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

const LADO_QR = 25;
const LADO_ESQUINA = 7;

function celdasQR(codigo: string) {
  let semilla = [...codigo].reduce((acumulado, letra) => (acumulado * 31 + letra.charCodeAt(0)) % 2147483647, 7);
  return Array.from({ length: LADO_QR * LADO_QR }, (_, i) => {
    const fila = Math.floor(i / LADO_QR);
    const columna = i % LADO_QR;
    semilla = (semilla * 48271) % 2147483647;
    const arriba = fila <= LADO_ESQUINA;
    const abajo = fila >= LADO_QR - LADO_ESQUINA - 1;
    const izquierda = columna <= LADO_ESQUINA;
    const derecha = columna >= LADO_QR - LADO_ESQUINA - 1;
    const enEsquina = (arriba && (izquierda || derecha)) || (abajo && izquierda);
    if (!enEsquina) return semilla % 100 < 48;
    const filaLocal = abajo ? fila - (LADO_QR - LADO_ESQUINA) : fila;
    const columnaLocal = derecha ? columna - (LADO_QR - LADO_ESQUINA) : columna;
    if (filaLocal < 0 || filaLocal >= LADO_ESQUINA || columnaLocal < 0 || columnaLocal >= LADO_ESQUINA) return false;
    const anillo = Math.max(Math.abs(filaLocal - 3), Math.abs(columnaLocal - 3));
    return anillo === 3 || anillo <= 1;
  });
}

export function CodigoQR({ codigo, etiqueta, className = "" }: { codigo: string; etiqueta: string; className?: string }) {
  return (
    <div role="img" aria-label={etiqueta} className={`c-qr ${className}`}>
      {celdasQR(codigo).map((lleno, i) => (
        <span key={i} className={lleno ? "c-qr-lleno" : undefined} />
      ))}
    </div>
  );
}

const ESTADOS_ESTADIA: Record<EstadoEstadia, { texto: string; tono: string }> = {
  confirmada: { texto: "Confirmada", tono: "c-verde" },
  checkin: { texto: "En resort", tono: "c-azul" },
  transito: { texto: "En tránsito inter-sede", tono: "c-ambar" },
  checkout: { texto: "Check-out", tono: "c-gris" },
};

export function InsigniaEstadia({ estado }: { estado: EstadoEstadia }) {
  return <span className={`c-insignia ${ESTADOS_ESTADIA[estado].tono}`}>{ESTADOS_ESTADIA[estado].texto}</span>;
}

const PENDIENTE_POR_TIPO: Record<TipoSolicitud, string> = {
  fecha: "Pendiente de aprobación del Club",
  upgrade: "Pendiente de aprobación del Club",
  huesped: "Pendiente de aprobación del Club",
  transporte: "Pendiente de aprobación del Club",
  pase: "Pendiente de validación",
  recarga: "Pago por validar",
  pago: "En verificación por el Club",
  efectivo: "Pago pendiente en sala",
};

export function InsigniaSolicitud({ solicitud }: { solicitud: Solicitud }) {
  if (solicitud.estado === "pendiente") return <span className="c-insignia c-ambar">{PENDIENTE_POR_TIPO[solicitud.tipo]}</span>;
  if (solicitud.estado === "rechazada") return <span className="c-insignia c-rojo">No aprobada</span>;
  return <span className="c-insignia c-verde">{solicitud.tipo === "pase" ? "Autorizado" : "Aprobada"}</span>;
}

export function Pildoras<T extends string | number>({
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

export function SinResortPropio({ pais }: { pais: Pais }) {
  return (
    <div className="c-tarjeta p-6 text-center">
      <p className="c-serif text-[1.25rem]">Todavía no tenemos resort en {pais}</p>
      <p className="c-suave mx-auto mt-1 max-w-md text-[0.86rem]">
        Los socios Gold y Platinum pueden viajar allí por intercambio RCI. Consulte disponibilidad en cualquiera de nuestras salas.
      </p>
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

export function Sobretitulo({ children }: { children: ReactNode }) {
  return <p className="text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-[var(--dorado)]">{children}</p>;
}

export const CARBON_COLOR = CARBON;
export const DORADO_COLOR = DORADO;
export const TURQUESA_COLOR = TURQUESA;
