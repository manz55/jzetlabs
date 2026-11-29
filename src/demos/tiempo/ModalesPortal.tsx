import { useState, type FormEvent } from "react";
import { ArrowRight, Send } from "lucide-react";
import { Modal } from "@/components/Modal";
import { HOY, METODOS_PAGO, ULTIMA_FECHA_RESERVABLE, type DatosSolicitud, type Estadia, type Socio, type TipoCambio } from "./datos";
import { diasEntre, fechaCorta, numero, planDe, puntosDe, resortDe, sumarDias, villaOcupadaEn, type Club } from "./club";
import { CabezaModal, Pildoras } from "./piezas";

const HORAS_TRASLADO = ["08:00", "11:00", "14:00", "17:00"];
const HORAS_SALIDA_TARDIA = ["13:00", "15:00"];

const TIPOS_CAMBIO: { id: TipoCambio; texto: string }[] = [
  { id: "fecha", texto: "Cambio de fecha" },
  { id: "traslado", texto: "Traslado" },
  { id: "late", texto: "Late check-out" },
];

export function ModalCambio({
  club,
  estadia,
  restringido,
  alEnviar,
  alCerrar,
}: {
  club: Club;
  estadia: Estadia;
  restringido: boolean;
  alEnviar: (datos: DatosSolicitud) => void;
  alCerrar: () => void;
}) {
  const resort = resortDe(estadia.resortId);
  const noches = diasEntre(estadia.entrada, estadia.salida);
  const pendientes = club.solicitudes.flatMap((s) =>
    s.tipo === "cambio" && s.estadiaId === estadia.id && s.estado === "pendiente" ? [s.cambio] : [],
  );
  const bloqueos: Record<TipoCambio, string | null> = {
    fecha: restringido
      ? "Las reservas del contrato están restringidas."
      : estadia.estado !== "confirmada"
        ? "Ya no es posible mover una estadía en curso."
        : null,
    traslado: null,
    late: null,
  };
  const disponible = (t: TipoCambio) => !pendientes.includes(t) && !bloqueos[t];

  const [tipo, setTipo] = useState<TipoCambio>(() => TIPOS_CAMBIO.find((t) => disponible(t.id))?.id ?? "fecha");
  const [fecha, setFecha] = useState(() => sumarDias(estadia.entrada, 7));
  const [servicio, setServicio] = useState(resort.traslados[0]);
  const [horaTraslado, setHoraTraslado] = useState(HORAS_TRASLADO[2]);
  const [horaSalida, setHoraSalida] = useState(HORAS_SALIDA_TARDIA[0]);
  const motivo = pendientes.includes(tipo) ? "Ya tiene una solicitud de este tipo en revisión." : bloqueos[tipo];
  const salidaNueva = fecha ? sumarDias(fecha, noches) : "";
  const errorFecha =
    !fecha || fecha <= HOY || salidaNueva > ULTIMA_FECHA_RESERVABLE
      ? "Elija una fecha de entrada dentro del calendario abierto."
      : fecha === estadia.entrada
        ? "Esa es su fecha actual."
        : villaOcupadaEn(club, estadia.villa, fecha, salidaNueva, estadia.id)
          ? "La villa ya está ocupada en esas fechas."
          : null;
  const puedeEnviar = disponible(tipo) && !(tipo === "fecha" && errorFecha);

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!puedeEnviar) return;
    const valor = tipo === "fecha" ? fecha : tipo === "late" ? horaSalida : `${servicio}, ${horaTraslado}`;
    alEnviar({ tipo: "cambio", estadiaId: estadia.id, cambio: tipo, valor });
  }

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Solicitar cambio o traslado" ancho="sm:w-[min(30rem,92vw)]">
      <form onSubmit={enviar} className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="Solicitar cambio o traslado" detalle={`${estadia.villa} · ${estadia.id}`} />
        <Pildoras etiqueta="Tipo de solicitud" opciones={TIPOS_CAMBIO} activa={tipo} onElegir={setTipo} />

        {motivo ? (
          <p role="status" className="rounded-xl bg-[var(--crema)] p-3 text-[0.84rem] font-semibold">{motivo}</p>
        ) : tipo === "fecha" ? (
          <label className="c-etiqueta">
            Nueva fecha de entrada ({noches} noches)
            <input
              type="date"
              className="c-campo"
              min={sumarDias(HOY, 1)}
              max={sumarDias(ULTIMA_FECHA_RESERVABLE, -noches)}
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
            />
            <span className={errorFecha ? "font-bold text-[#991b1b]" : "font-bold text-[#166534]"}>
              {errorFecha ?? `Villa libre del ${fechaCorta(fecha)} al ${fechaCorta(salidaNueva)}.`}
            </span>
          </label>
        ) : tipo === "traslado" ? (
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <label className="c-etiqueta">
              Servicio
              <select className="c-campo" value={servicio} onChange={(e) => setServicio(e.target.value)}>
                {resort.traslados.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="c-etiqueta">
              Hora
              <select className="c-campo" value={horaTraslado} onChange={(e) => setHoraTraslado(e.target.value)}>
                {HORAS_TRASLADO.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <label className="c-etiqueta">
            Hora de salida solicitada el {fechaCorta(estadia.salida)}
            <select className="c-campo" value={horaSalida} onChange={(e) => setHoraSalida(e.target.value)}>
              {HORAS_SALIDA_TARDIA.map((h) => (
                <option key={h}>{h}</option>
              ))}
            </select>
          </label>
        )}

        <p className="c-suave text-[0.8rem]">Su reserva se mantiene igual hasta que el Club apruebe la solicitud.</p>
        <button type="submit" className="c-btn c-btn-turquesa" disabled={!puedeEnviar}>
          <Send size={15} /> Enviar solicitud al Club
        </button>
      </form>
    </Modal>
  );
}

export function ModalTraslado({
  club,
  socio,
  alConfirmar,
  alCerrar,
}: {
  club: Club;
  socio: Socio;
  alConfirmar: () => void;
  alCerrar: () => void;
}) {
  const { disponibles } = puntosDe(club, socio);
  return (
    <Modal abierto alCerrar={alCerrar} titulo="Transferir puntos a 2027" ancho="sm:w-[min(27rem,92vw)]">
      <div className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="Transferir puntos a 2027" detalle={`Contrato ${socio.contrato}`} />
        <p className="rounded-xl bg-[var(--crema)] p-4 text-[0.9rem]">
          Se trasladarán <b>{numero(disponibles)} puntos</b> disponibles de 2026 a su billetera 2027. El movimiento queda en su
          historial y no se puede revertir desde el portal.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="c-btn c-btn-borde" onClick={alCerrar}>
            Cancelar
          </button>
          <button type="button" className="c-btn c-btn-turquesa" onClick={alConfirmar}>
            Confirmar <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function ModalPago({
  socio,
  alEnviar,
  alCerrar,
}: {
  socio: Socio;
  alEnviar: (datos: DatosSolicitud) => void;
  alCerrar: () => void;
}) {
  const plan = planDe(socio);
  const [banco, setBanco] = useState(METODOS_PAGO[0]);
  const [boleta, setBoleta] = useState("");
  const valida = /^\d{5,14}$/.test(boleta.trim());

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (valida) alEnviar({ tipo: "pago", anio: socio.cuota.anio, banco, boleta: boleta.trim() });
  }

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Reportar comprobante de pago" ancho="sm:w-[min(28rem,92vw)]">
      <form onSubmit={enviar} className="grid gap-4 p-5 pt-6">
        <CabezaModal
          titulo="Reportar comprobante de pago"
          detalle={`Cuota ${socio.cuota.anio} · $${numero(plan.mantenimientoUSD)} USD · Q${numero(plan.mantenimientoQ)} · ${fechaCorta(HOY)}`}
        />
        <label className="c-etiqueta">
          Banco o procesador
          <select className="c-campo" value={banco} onChange={(e) => setBanco(e.target.value)}>
            {METODOS_PAGO.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="c-etiqueta">
          Número de boleta o autorización
          <input
            className="c-campo"
            inputMode="numeric"
            autoComplete="off"
            value={boleta}
            onChange={(e) => setBoleta(e.target.value)}
            aria-describedby="ayuda-boleta"
          />
          <span id="ayuda-boleta" className="font-medium">Entre 5 y 14 dígitos, sin espacios.</span>
        </label>
        <button type="submit" className="c-btn c-btn-turquesa" disabled={!valida}>
          <Send size={15} /> Enviar a verificación
        </button>
      </form>
    </Modal>
  );
}
