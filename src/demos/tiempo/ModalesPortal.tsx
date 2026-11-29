import { useState, type FormEvent } from "react";
import { ArrowRight, Send } from "lucide-react";
import { Modal } from "@/components/Modal";
import { HOY, METODOS_PAGO, PAQUETES_PUNTOS, type DatosSolicitud, type Moneda, type Socio } from "./datos";
import { dolares, fechaCorta, montosDe, numero, planDe, puntosDe, quetzales, type Club } from "./club";
import { CabezaModal, Pildoras } from "./piezas";

export function ModalRecarga({
  club,
  socio,
  alEnviar,
  alCerrar,
}: {
  club: Club;
  socio: Socio;
  alEnviar: (datos: DatosSolicitud) => void;
  alCerrar: () => void;
}) {
  const [puntos, setPuntos] = useState(PAQUETES_PUNTOS[1].puntos);
  const [moneda, setMoneda] = useState<Moneda>("GTQ");
  const [metodo, setMetodo] = useState(METODOS_PAGO[0]);
  const [referencia, setReferencia] = useState("");
  const { disponibles } = puntosDe(club, socio);
  const pendiente = club.solicitudes.find((s) => s.tipo === "recarga" && s.socioId === socio.id && s.estado === "pendiente");
  const valida = /^\d{4,14}$/.test(referencia.trim());

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (valida && !pendiente) alEnviar({ tipo: "recarga", puntos, moneda, metodo, referencia: referencia.trim() });
  }

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Comprar puntos extra" ancho="sm:w-[min(34rem,94vw)]">
      <form onSubmit={enviar} className="grid gap-4 p-5 pt-6 sm:p-6">
        <CabezaModal titulo="Comprar puntos extra" detalle={`Hoy tiene ${numero(disponibles)} puntos disponibles.`} />
        <fieldset className="grid gap-2 sm:grid-cols-3">
          <legend className="sr-only">Paquete de puntos</legend>
          {PAQUETES_PUNTOS.map((p) => (
            <label key={p.puntos} className="c-opcion">
              <input type="radio" name="paquete" checked={puntos === p.puntos} onChange={() => setPuntos(p.puntos)} />
              <span className="text-[1.3rem] font-extrabold">{numero(p.puntos)}</span>
              <span className="c-suave text-[0.74rem] font-semibold">puntos</span>
              <span className="mt-1 text-[0.9rem] font-bold">{dolares(p.usd)} USD</span>
              <span className="c-suave text-[0.76rem]">{quetzales(montosDe(p.usd).q)}</span>
            </label>
          ))}
        </fieldset>
        <Pildoras
          etiqueta="Moneda"
          activa={moneda}
          onElegir={setMoneda}
          opciones={[
            { id: "GTQ", texto: "Pagué en quetzales" },
            { id: "USD", texto: "Pagué en dólares" },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="c-etiqueta">
            Banco o procesador
            <select className="c-campo" value={metodo} onChange={(e) => setMetodo(e.target.value)}>
              {METODOS_PAGO.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className="c-etiqueta">
            Boleta o autorización
            <input
              className="c-campo"
              inputMode="numeric"
              autoComplete="off"
              value={referencia}
              onChange={(e) => setReferencia(e.target.value)}
            />
            <span className="font-medium">Entre 4 y 14 dígitos.</span>
          </label>
        </div>
        {pendiente && (
          <p role="status" className="rounded-xl bg-[#fffbeb] p-3 text-[0.82rem] font-bold text-[#92400e]">
            Ya tiene una recarga en revisión. Podrá enviar otra cuando el Club la resuelva.
          </p>
        )}
        <p className="c-suave text-[0.8rem]">Los puntos se acreditan cuando el Club valida su pago.</p>
        <button type="submit" className="c-btn c-btn-turquesa !py-3" disabled={!valida || Boolean(pendiente)}>
          <Send size={15} /> Enviar recarga al Club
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
