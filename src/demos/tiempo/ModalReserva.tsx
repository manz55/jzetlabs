import { useState } from "react";
import { Check } from "lucide-react";
import { Modal } from "@/components/Modal";
import {
  BANCOS_CUOTAS,
  HOY,
  MARCAS_CUOTAS,
  MEDIOS_DINERO,
  MODOS_PAGO,
  PLAZOS_CUOTAS,
  SEDES_ATENCION,
  ULTIMA_FECHA_RESERVABLE,
  type Busqueda,
  type Estadia,
  type MarcaCuotas,
  type MedioDinero,
  type ModoPago,
  type Moneda,
  type Pago,
  type ResortId,
  type Socio,
} from "./datos";
import {
  cotizar,
  dineroDe,
  enMoneda,
  errorDeFechas,
  estadiaQueOcupaA,
  liquidar,
  nuevaReserva,
  numero,
  plural,
  puntosDe,
  quetzales,
  rangoFechas,
  resortDe,
  sumarDias,
  titularDe,
  type Club,
} from "./club";
import { Campo } from "./formulario";
import { CabezaModal, Pildoras } from "./piezas";

const PASO_DE_PUNTOS = 100;

export default function ModalReserva({
  club,
  socio,
  resortId,
  busqueda,
  alConfirmar,
  alRecargar,
  alAfiliar,
  alCerrar,
}: {
  club: Club;
  socio: Socio;
  resortId: ResortId;
  busqueda: Busqueda;
  alConfirmar: (estadia: Estadia, pago?: Pago) => void;
  alRecargar: () => void;
  alAfiliar?: () => void;
  alCerrar: () => void;
}) {
  const resort = resortDe(resortId);
  const [entrada, setEntrada] = useState(busqueda.entrada);
  const [salida, setSalida] = useState(busqueda.salida);
  const [modo, setModo] = useState<ModoPago>(busqueda.pago);
  const [puntosElegidos, setPuntosElegidos] = useState<number | null>(null);
  const [moneda, setMoneda] = useState<Moneda>("GTQ");
  const [medio, setMedio] = useState<MedioDinero>("tarjeta");
  const [marca, setMarca] = useState<MarcaCuotas>(MARCAS_CUOTAS[0]);
  const [banco, setBanco] = useState(BANCOS_CUOTAS[0]);
  const [meses, setMeses] = useState(6);
  const [sala, setSala] = useState(SEDES_ATENCION[0].nombre);
  const [marcadas, setMarcadas] = useState<string[] | null>(null);

  const error = errorDeFechas(entrada, salida);
  const { libres, puntos: total, noches } = cotizar(club, resortId, error ? HOY : entrada, error ? HOY : salida);
  const { disponibles } = puntosDe(club, socio);
  const cupoMaximo = Math.max(0, ...libres.map((v) => v.huespedes));
  const personas = socio.grupo.map((persona) => ({
    persona,
    ocupada: error ? undefined : estadiaQueOcupaA(club, persona.id, entrada, salida),
  }));
  const elegidas =
    marcadas ??
    personas
      .filter((p) => !p.ocupada)
      .slice(0, cupoMaximo)
      .map((p) => p.persona.id);
  const viajeros = personas.filter((p) => !p.ocupada && elegidas.includes(p.persona.id)).map((p) => p.persona);
  const villa = libres.find((v) => v.huespedes >= viajeros.length);

  const maximoMixto = Math.max(0, Math.floor(Math.min(disponibles, total - PASO_DE_PUNTOS) / PASO_DE_PUNTOS) * PASO_DE_PUNTOS);
  const sugerido = disponibles < total ? maximoMixto : Math.round(total / 2 / PASO_DE_PUNTOS) * PASO_DE_PUNTOS;
  const puntosMixtos = Math.min(puntosElegidos ?? sugerido, maximoMixto);
  const cuenta = liquidar(total, modo, puntosMixtos);
  const pagaDinero = cuenta.usd > 0;
  const monedaDeCobro: Moneda = medio === "cuotas" ? "GTQ" : moneda;
  const mensualidad = quetzales(Math.ceil((cuenta.q / meses) * 100) / 100);
  const metodo = {
    tarjeta: "Tarjeta de crédito o débito",
    cuotas: `${marca} ${meses} meses · ${banco}`,
    efectivo: `Efectivo en ${sala}`,
  }[medio];
  const enEfectivo = medio === "efectivo";
  const saldoFinal = disponibles - cuenta.puntos + (pagaDinero && !enEfectivo ? cuenta.ganados : 0);

  const motivo =
    error ??
    (socio.restringido
      ? "Las reservas de este contrato están restringidas por cuota pendiente."
      : libres.length === 0
        ? "No quedan villas libres en esas fechas."
        : viajeros.length === 0
          ? "Marque al menos una persona."
          : !villa
            ? `La villa libre más grande recibe hasta ${cupoMaximo} personas.`
            : !viajeros.some((p) => p.edad >= 18)
              ? "Debe viajar al menos un adulto."
              : modo === "mixto" && puntosMixtos === 0
                ? "No tiene puntos para combinar. Elija tarjeta o efectivo, o recargue puntos."
                : cuenta.puntos > disponibles
                  ? `Le faltan ${numero(cuenta.puntos - disponibles)} pts para pagar solo con puntos.`
                  : null);

  const detalleDeModo: Record<ModoPago, string> = {
    puntos: `${numero(total)} pts`,
    dinero: enMoneda(dineroDe(total), "USD"),
    mixto: "Usted decide cuántos puntos usa",
  };

  function confirmar() {
    if (motivo || !villa) return;
    const { estadia, pago } = nuevaReserva(
      club,
      { socioId: socio.id, resortId, villa: villa.nombre, entrada, salida, huespedes: viajeros },
      cuenta,
      { moneda: monedaDeCobro, metodo, enEfectivo },
    );
    alConfirmar(estadia, pago);
  }

  return (
    <Modal abierto alCerrar={alCerrar} titulo={`Reservar en ${resort.nombre}`} ancho="sm:w-[min(38rem,94vw)]">
      <div className="grid gap-5 p-5 pt-6 sm:p-6">
        <CabezaModal titulo={`Reservar en ${resort.nombre}`} detalle={`${resort.subtitulo} · ${resort.pais}`} />
        <p className="rounded-xl bg-[var(--crema)] px-3.5 py-2.5 text-[0.8rem] font-semibold">
          Reserva a nombre de {titularDe(socio).nombre} · #{socio.contrato}
          {alAfiliar && (
            <button type="button" className="ml-2 cursor-pointer font-bold text-[var(--turquesa)] underline" onClick={alAfiliar}>
              ¿Aún no es socio?
            </button>
          )}
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Campo etiqueta="Fecha entrada">
            <input
              type="date"
              className="c-campo"
              min={HOY}
              max={ULTIMA_FECHA_RESERVABLE}
              value={entrada}
              onChange={(e) => {
                const nueva = e.target.value;
                setEntrada(nueva);
                if (nueva && salida <= nueva) setSalida(sumarDias(nueva, 3));
              }}
            />
          </Campo>
          <Campo etiqueta="Fecha salida">
            <input
              type="date"
              className="c-campo"
              min={entrada ? sumarDias(entrada, 1) : HOY}
              max={ULTIMA_FECHA_RESERVABLE}
              value={salida}
              onChange={(e) => setSalida(e.target.value)}
            />
          </Campo>
        </div>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-[0.9rem] font-bold">¿Quiénes viajan?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {personas.map(({ persona, ocupada }) => (
              <label key={persona.id} className={`c-viajero ${ocupada ? "opacity-55" : ""}`}>
                <input
                  type="checkbox"
                  disabled={Boolean(ocupada)}
                  checked={!ocupada && elegidas.includes(persona.id)}
                  onChange={(e) =>
                    setMarcadas(e.target.checked ? [...elegidas, persona.id] : elegidas.filter((id) => id !== persona.id))
                  }
                />
                <span className="min-w-0">
                  <span className="block text-[0.86rem] font-bold">{persona.nombre}</span>
                  <span className="c-suave block text-[0.74rem]">
                    {ocupada ? `Ya viaja en esas fechas (${ocupada.id})` : `${persona.parentesco} · ${persona.edad} años`}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-2 text-[0.9rem] font-bold">¿Cómo quiere pagar?</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {MODOS_PAGO.map((m) => (
              <label key={m.id} className="c-opcion">
                <input type="radio" name="modo-de-pago" checked={modo === m.id} onChange={() => setModo(m.id)} />
                <span className="pr-6 text-[0.86rem] font-bold">{m.texto}</span>
                <span className="c-suave text-[0.72rem]">{m.detalle}</span>
                <span className="mt-1 text-[0.84rem] font-extrabold text-[var(--turquesa)]">{detalleDeModo[m.id]}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {modo === "mixto" && maximoMixto > 0 && (
          <div className="grid gap-2 rounded-2xl bg-[var(--crema)] p-4">
            <label className="c-etiqueta">
              <span className="flex flex-wrap justify-between gap-2">
                Puntos que va a usar
                <b className="text-[var(--carbon)]">
                  {numero(puntosMixtos)} pts + {enMoneda(cuenta, monedaDeCobro)}
                </b>
              </span>
              <input
                type="range"
                className="w-full accent-[var(--turquesa)]"
                min={0}
                max={maximoMixto}
                step={PASO_DE_PUNTOS}
                value={puntosMixtos}
                onChange={(e) => setPuntosElegidos(Number(e.target.value))}
              />
            </label>
            <p className="c-suave text-[0.76rem]">
              Tiene {numero(disponibles)} pts. Lo que no cubran sus puntos se paga en dólares o quetzales.
            </p>
          </div>
        )}

        {pagaDinero && (
          <div className="grid gap-3 rounded-2xl border border-[var(--linea)] p-4">
            <Pildoras etiqueta="Medio de pago" activa={medio} onElegir={setMedio} opciones={MEDIOS_DINERO} />
            {medio === "cuotas" ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Campo etiqueta="Tarjeta">
                    <select className="c-campo" value={marca} onChange={(e) => setMarca(e.target.value as MarcaCuotas)}>
                      {MARCAS_CUOTAS.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </Campo>
                  <Campo etiqueta="Banco emisor">
                    <select className="c-campo" value={banco} onChange={(e) => setBanco(e.target.value)}>
                      {BANCOS_CUOTAS.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </Campo>
                </div>
                <Pildoras
                  etiqueta="Número de meses"
                  activa={meses}
                  onElegir={setMeses}
                  opciones={PLAZOS_CUOTAS.map((p) => ({ id: p, texto: `${p} meses` }))}
                />
                <p className="text-[0.84rem] font-bold">
                  {meses} cuotas de {mensualidad} sin intereses
                </p>
              </>
            ) : (
              <>
                <Pildoras
                  etiqueta="Moneda"
                  activa={moneda}
                  onElegir={setMoneda}
                  opciones={[
                    { id: "GTQ", texto: "Quetzales (Q)" },
                    { id: "USD", texto: "Dólares (USD)" },
                  ]}
                />
                {medio === "efectivo" ? (
                  <Campo etiqueta="¿En qué sala va a pagar?">
                    <select className="c-campo" value={sala} onChange={(e) => setSala(e.target.value)}>
                      {SEDES_ATENCION.map((s) => (
                        <option key={s.nombre}>{s.nombre}</option>
                      ))}
                    </select>
                  </Campo>
                ) : (
                  <p className="c-suave text-[0.78rem]">El cobro se hace en la página segura de su banco.</p>
                )}
              </>
            )}
          </div>
        )}

        <dl className="grid gap-2 rounded-2xl bg-[var(--carbon)] p-4 text-[0.86rem] text-white">
          {[
            ["Estadía", error ? "Revise las fechas" : `${rangoFechas(entrada, salida)} · ${plural(noches, "noche")}`],
            ["Villa asignada", villa?.nombre ?? "Sin villa"],
            ["Puntos a descontar", `${numero(cuenta.puntos)} pts`],
            ["Total a pagar", pagaDinero ? `${enMoneda(cuenta, "USD")} · ${quetzales(cuenta.q)}` : "Q0"],
            ["Saldo de puntos después", saldoFinal < 0 ? "No le alcanza" : `${numero(saldoFinal)} pts`],
          ].map(([etiqueta, valor]) => (
            <div key={etiqueta} className="flex justify-between gap-4">
              <dt className="text-white/60">{etiqueta}</dt>
              <dd className="text-right font-bold">{valor}</dd>
            </div>
          ))}
        </dl>

        {pagaDinero && !motivo && (
          <p className="rounded-xl bg-[#dcfce7] p-3 text-[0.86rem] font-bold text-[#166534]">
            {enEfectivo
              ? `Se acreditan +${numero(cuenta.ganados)} puntos cuando la sala registre su pago.`
              : `Esta compra acredita +${numero(cuenta.ganados)} puntos a su cuenta.`}
          </p>
        )}
        {motivo && (
          <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-[0.84rem] font-bold text-[#991b1b]">
            {motivo}
          </p>
        )}

        <div className="grid gap-2">
          <button type="button" className="c-btn c-btn-turquesa !py-3" disabled={Boolean(motivo)} onClick={confirmar}>
            <Check size={16} /> {enEfectivo && pagaDinero ? "Apartar y pagar en sala" : "Confirmar reserva"}
          </button>
          {cuenta.puntos > disponibles || (modo === "mixto" && disponibles < total) ? (
            <button type="button" className="c-btn c-btn-borde" onClick={alRecargar}>
              Comprar más puntos
            </button>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
