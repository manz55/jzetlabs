import { useState, type FormEvent } from "react";
import { Wrench } from "lucide-react";
import { Modal } from "@/components/Modal";
import { METODOS_PAGO, PAISES, RESORTS, type Pais, type ResortId, type Socio } from "./datos";
import { enMora, estadoVilla, fechaCorta, numero, ocupacion, planDe, type Accion, type Club } from "./club";
import { CabezaModal, Pildoras } from "./piezas";

const PAISES_CON_RESORT = PAISES.filter((pais) => RESORTS.some((r) => r.pais === pais));

type Props = { club: Club; despachar: (accion: Accion) => void; avisar: (mensaje: string) => void };

export function Disponibilidad({ club, despachar, avisar }: Props) {
  const [eligiendo, setEligiendo] = useState<ResortId | null>(null);
  const [pais, setPais] = useState<Pais>(PAISES_CON_RESORT[0]);

  function bloquear(villa: string, bloqueada: boolean) {
    despachar({ tipo: "bloquearVilla", villa, bloqueada });
    setEligiendo(null);
    avisar(bloqueada ? `${villa} bloqueada por mantenimiento.` : `${villa} liberada y disponible.`);
  }

  return (
    <section className="c-tarjeta p-5">
      <h2 className="text-[1rem] font-bold">Disponibilidad por Resort</h2>
      <p className="c-suave text-[0.76rem]">Semana del 28 nov al 4 dic 2026</p>
      <div className="mt-3">
        <Pildoras
          etiqueta="Filtrar disponibilidad por país"
          activa={pais}
          onElegir={setPais}
          opciones={PAISES_CON_RESORT.map((p) => ({ id: p, texto: p }))}
        />
      </div>
      <ul className="mt-4 grid gap-4">
        {RESORTS.filter((r) => r.pais === pais).map((resort) => {
          const { total, ocupadas, libres, bloqueadas } = ocupacion(club, resort.id);
          const villas = club.villas.filter((v) => v.resortId === resort.id);
          const disponibles = villas.filter((v) => estadoVilla(club, v) === "libre");
          return (
            <li key={resort.id}>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[0.86rem] font-bold">{resort.nombreCorto}</p>
                <span className={`c-insignia ${libres === 0 ? "c-rojo" : "c-verde"}`}>
                  {libres === 1 ? "1 libre" : `${libres} libres`}
                </span>
              </div>
              <div
                className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-[var(--crema)]"
                role="img"
                aria-label={`${ocupadas} ocupadas, ${bloqueadas} en mantenimiento y ${libres} libres de ${total} villas`}
              >
                <span className="bg-[var(--turquesa)]" style={{ width: `${(ocupadas / total) * 100}%` }} />
                <span className="bg-[#a8a29e]" style={{ width: `${(bloqueadas / total) * 100}%` }} />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <p className="c-suave text-[0.74rem]">
                  {ocupadas} de {total} ocupadas
                </p>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 py-1 text-[0.74rem] font-bold text-[var(--turquesa)] disabled:cursor-not-allowed disabled:opacity-40"
                  aria-expanded={eligiendo === resort.id}
                  disabled={disponibles.length === 0}
                  onClick={() => setEligiendo(eligiendo === resort.id ? null : resort.id)}
                >
                  <Wrench size={13} /> Bloquear villa
                </button>
              </div>
              {eligiendo === resort.id && disponibles.length > 0 && (
                <div className="mt-1 grid gap-1.5 rounded-xl bg-[var(--crema)] p-2.5">
                  <p className="text-[0.74rem] font-bold">Elija la villa a bloquear</p>
                  {disponibles.map((v) => {
                    const siguiente = club.estadias
                      .filter((e) => e.villa === v.nombre && e.estado === "confirmada")
                      .map((e) => e.entrada)
                      .sort()[0];
                    return (
                      <button key={v.nombre} type="button" className="c-btn c-btn-borde justify-between" onClick={() => bloquear(v.nombre, true)}>
                        <span>{v.nombre}</span>
                        {siguiente && <span className="c-suave text-[0.7rem]">Reserva {fechaCorta(siguiente)}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
              {villas
                .filter((v) => estadoVilla(club, v) === "bloqueada")
                .map((v) => (
                  <div key={v.nombre} className="mt-1 flex items-center justify-between gap-2 rounded-xl bg-[var(--crema)] py-1.5 pl-3 pr-1.5">
                    <p className="text-[0.76rem] font-semibold">{v.nombre} · mantenimiento</p>
                    <button type="button" className="c-btn c-btn-borde" onClick={() => bloquear(v.nombre, false)}>
                      Liberar
                    </button>
                  </div>
                ))}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function CobrosPendientes({ club, despachar, avisar, onRevisarBoleta }: Props & { onRevisarBoleta: () => void }) {
  const [cobrando, setCobrando] = useState<Socio | null>(null);
  const pendientes = club.socios.filter((s) => enMora(s) || s.cuota.estado === "verificacion");

  return (
    <section className="c-tarjeta p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[1rem] font-bold">Cobros de Mantenimiento Pendientes</h2>
        <span className={`c-insignia ${pendientes.length ? "c-rojo" : "c-verde"}`}>{pendientes.length}</span>
      </div>
      {pendientes.length === 0 ? (
        <p className="c-suave mt-3 text-[0.84rem]">Todas las cuotas vencidas están cobradas.</p>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--linea)]">
          {pendientes.map((s) => (
            <li key={s.id} className="grid gap-2 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[0.84rem] font-bold">{s.familia}</p>
                  <p className="c-suave text-[0.74rem]">
                    #{s.contrato} · Cuota {s.cuota.anio}
                  </p>
                </div>
                <p className="shrink-0 text-right text-[0.84rem] font-bold">
                  Q{numero(planDe(s).mantenimientoQ)}
                  <span className="c-suave block text-[0.72rem]">${numero(planDe(s).mantenimientoUSD)} USD</span>
                </p>
              </div>
              {s.cuota.estado === "verificacion" ? (
                <button type="button" className="c-btn c-btn-borde" onClick={onRevisarBoleta}>
                  Revisar boleta reportada
                </button>
              ) : (
                <button type="button" className="c-btn c-btn-turquesa" onClick={() => setCobrando(s)}>
                  Registrar cobro
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {cobrando && (
        <ModalCobro
          socio={cobrando}
          alCerrar={() => setCobrando(null)}
          alRegistrar={(metodo, referencia) => {
            despachar({ tipo: "registrarCobro", socioId: cobrando.id, metodo, referencia });
            setCobrando(null);
            avisar(`Cobro registrado. ${cobrando.familia} quedó al día.`);
          }}
        />
      )}
    </section>
  );
}

function ModalCobro({
  socio,
  alRegistrar,
  alCerrar,
}: {
  socio: Socio;
  alRegistrar: (metodo: string, referencia: string) => void;
  alCerrar: () => void;
}) {
  const plan = planDe(socio);
  const [metodo, setMetodo] = useState(METODOS_PAGO[0]);
  const [referencia, setReferencia] = useState("");
  const valida = referencia.trim().length >= 4;

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (valida) alRegistrar(metodo, referencia.trim());
  }

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Registrar cobro" ancho="sm:w-[min(27rem,92vw)]">
      <form onSubmit={enviar} className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="Registrar cobro" detalle={`${socio.familia} · ${socio.contrato}`} />
        <p className="rounded-xl bg-[var(--crema)] p-3.5 text-[0.9rem]">
          Cuota {socio.cuota.anio}:{" "}
          <b>
            Q{numero(plan.mantenimientoQ)} · ${numero(plan.mantenimientoUSD)} USD
          </b>
        </p>
        <label className="c-etiqueta">
          Medio de pago
          <select className="c-campo" value={metodo} onChange={(e) => setMetodo(e.target.value)}>
            {METODOS_PAGO.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="c-etiqueta">
          Boleta o autorización
          <input className="c-campo" autoComplete="off" value={referencia} onChange={(e) => setReferencia(e.target.value)} />
          <span className="font-medium">Mínimo 4 caracteres.</span>
        </label>
        <button type="submit" className="c-btn c-btn-turquesa" disabled={!valida}>
          Registrar cobro
        </button>
      </form>
    </Modal>
  );
}
