import { useState } from "react";
import { CalendarCheck, Users } from "lucide-react";
import { Modal } from "@/components/Modal";
import { HOY, PAISES, RESORTS, ULTIMA_FECHA_RESERVABLE, type Busqueda, type Resort } from "./datos";
import {
  cotizar,
  errorDeFechas,
  estadiaQueOcupaA,
  nuevaEstadia,
  numero,
  plural,
  puntosDe,
  rangoFechas,
  sumarDias,
} from "./club";
import { Campo } from "./formulario";
import { CabezaModal, Pildoras } from "./piezas";
import type { PropsPortal } from "./VistaPortal";

export default function PortalExplorar({
  busqueda,
  onBusqueda,
  onReservada,
  ...props
}: PropsPortal & { busqueda: Busqueda; onBusqueda: (b: Busqueda) => void; onReservada: () => void }) {
  const { club, socio, despachar, avisar } = props;
  const [elegido, setElegido] = useState<Resort | null>(null);
  const { pais, entrada, salida } = busqueda;
  const error = errorDeFechas(entrada, salida);
  const { disponibles } = puntosDe(club, socio);
  const resultados = error
    ? []
    : RESORTS.filter((r) => pais === "Todos" || r.pais === pais)
        .map((resort) => ({ resort, cotizacion: cotizar(club, resort.id, entrada, salida) }))
        .sort((a, b) => Number(a.cotizacion.libres.length === 0) - Number(b.cotizacion.libres.length === 0));

  return (
    <div className="grid gap-5">
      <section className="c-tarjeta grid gap-4 p-5 sm:p-6">
        <div>
          <h2 className="c-serif text-[1.35rem]">¿Cuándo quiere viajar?</h2>
          <p className="c-suave text-[0.82rem]">Elija país y fechas exactas. La disponibilidad y los puntos se calculan al instante.</p>
        </div>
        <Pildoras
          etiqueta="País"
          activa={pais}
          onElegir={(p) => onBusqueda({ ...busqueda, pais: p })}
          opciones={(["Todos", ...PAISES] as const).map((p) => ({ id: p, texto: p }))}
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:max-w-xl">
          <Campo etiqueta="Fecha entrada">
            <input
              type="date"
              className="c-campo"
              min={HOY}
              max={ULTIMA_FECHA_RESERVABLE}
              value={entrada}
              onChange={(e) => {
                const nueva = e.target.value;
                onBusqueda({ ...busqueda, entrada: nueva, salida: nueva && salida <= nueva ? sumarDias(nueva, 3) : salida });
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
              onChange={(e) => onBusqueda({ ...busqueda, salida: e.target.value })}
            />
          </Campo>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-[0.84rem] font-bold text-[#991b1b]">
            {error}
          </p>
        )}
        {socio.restringido && (
          <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-[0.84rem] font-bold text-[#991b1b]">
            Las reservas de este contrato están restringidas por cuota pendiente.
          </p>
        )}
      </section>

      {!error && (
        <p role="status" className="text-[0.88rem] font-bold">
          {rangoFechas(entrada, salida)} · {plural(resultados[0]?.cotizacion.noches ?? 0, "noche")} · usted tiene{" "}
          {numero(disponibles)} pts
        </p>
      )}

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resultados.map(({ resort, cotizacion }) => {
          const { libres, totalVillas, puntos, nochesAltas } = cotizacion;
          const falta = puntos - disponibles;
          const bloqueo =
            libres.length === 0
              ? "Sin villas libres en esas fechas"
              : socio.restringido
                ? "Reservas restringidas"
                : falta > 0
                  ? `Le faltan ${numero(falta)} pts`
                  : null;
          return (
            <li key={resort.id} className="c-tarjeta flex min-w-0 flex-col overflow-hidden">
              <img src={resort.foto} alt={resort.nombre} loading="lazy" className="h-40 w-full object-cover" />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <div>
                  <h3 className="c-serif text-[1.2rem] leading-tight">{resort.nombre}</h3>
                  <p className="c-suave text-[0.78rem]">
                    {resort.pais} · {resort.subtitulo}
                  </p>
                </div>
                <p className="flex flex-wrap items-center gap-2">
                  <span className={`c-insignia ${libres.length ? "c-verde" : "c-rojo"}`}>
                    {libres.length} de {totalVillas} villas libres
                  </span>
                  {libres.length > 0 && (
                    <span className="c-suave flex items-center gap-1 text-[0.76rem] font-semibold">
                      <Users size={13} /> hasta {libres.at(-1)!.huespedes}
                    </span>
                  )}
                </p>
                <div className="mt-auto">
                  <p className="text-[1.7rem] font-extrabold leading-tight">{numero(puntos)} pts</p>
                  <p className="c-suave text-[0.76rem] font-semibold">
                    {nochesAltas > 0 ? `${plural(nochesAltas, "noche")} en temporada alta` : "Temporada media"}
                  </p>
                </div>
                <button
                  type="button"
                  className="c-btn c-btn-turquesa !py-3"
                  disabled={Boolean(bloqueo)}
                  onClick={() => setElegido(resort)}
                >
                  {bloqueo ?? (
                    <>
                      <CalendarCheck size={16} /> Reservar estas fechas en 1 clic
                    </>
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {elegido && !error && (
        <ModalReserva
          {...props}
          resort={elegido}
          busqueda={busqueda}
          alCerrar={() => setElegido(null)}
          alConfirmar={(estadia) => {
            despachar({ tipo: "reservar", estadia });
            setElegido(null);
            avisar(`Reserva ${estadia.id} confirmada en ${estadia.villa}.`);
            onReservada();
          }}
        />
      )}
    </div>
  );
}

function ModalReserva({
  club,
  socio,
  resort,
  busqueda: { entrada, salida },
  alConfirmar,
  alCerrar,
}: PropsPortal & {
  resort: Resort;
  busqueda: Busqueda;
  alConfirmar: (estadia: ReturnType<typeof nuevaEstadia>) => void;
  alCerrar: () => void;
}) {
  const { libres, puntos } = cotizar(club, resort.id, entrada, salida);
  const cupoMaximo = libres.at(-1)?.huespedes ?? 0;
  const personas = socio.grupo.map((persona) => ({
    persona,
    ocupada: estadiaQueOcupaA(club, persona.id, entrada, salida),
  }));
  const [marcadas, setMarcadas] = useState(() =>
    personas
      .filter((p) => !p.ocupada)
      .slice(0, cupoMaximo)
      .map((p) => p.persona.id),
  );
  const viajeros = personas.filter((p) => !p.ocupada && marcadas.includes(p.persona.id)).map((p) => p.persona);
  const villa = libres.find((v) => v.huespedes >= viajeros.length);
  const motivo =
    viajeros.length === 0
      ? "Marque al menos una persona."
      : !villa
        ? `La villa libre más grande recibe hasta ${cupoMaximo} personas.`
        : !viajeros.some((p) => p.edad >= 18)
          ? "Debe viajar al menos un adulto."
          : null;

  return (
    <Modal abierto alCerrar={alCerrar} titulo="¿Quiénes viajan?" ancho="sm:w-[min(30rem,92vw)]">
      <div className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="¿Quiénes viajan?" detalle={`${resort.nombre} · ${rangoFechas(entrada, salida)}`} />
        <ul className="grid gap-2">
          {personas.map(({ persona, ocupada }) => (
            <li key={persona.id}>
              <label className={`c-viajero ${ocupada ? "opacity-55" : ""}`}>
                <input
                  type="checkbox"
                  disabled={Boolean(ocupada)}
                  checked={!ocupada && marcadas.includes(persona.id)}
                  onChange={(e) =>
                    setMarcadas((lista) => (e.target.checked ? [...lista, persona.id] : lista.filter((id) => id !== persona.id)))
                  }
                />
                <span className="min-w-0">
                  <span className="block text-[0.9rem] font-bold">{persona.nombre}</span>
                  <span className="c-suave block text-[0.76rem]">
                    {ocupada ? `Ya viaja en esas fechas (${ocupada.id})` : `${persona.parentesco} · ${persona.edad} años`}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <dl className="grid gap-2 rounded-2xl bg-[var(--crema)] p-4 text-[0.86rem]">
          {[
            ["Villa asignada", villa?.nombre ?? "Sin villa"],
            ["Personas", String(viajeros.length)],
            ["Costo", `${numero(puntos)} pts`],
            ["Le quedarán", `${numero(puntosDe(club, socio).disponibles - puntos)} pts`],
          ].map(([etiqueta, valor]) => (
            <div key={etiqueta} className="flex justify-between gap-4">
              <dt className="c-suave">{etiqueta}</dt>
              <dd className="font-bold">{valor}</dd>
            </div>
          ))}
        </dl>
        {motivo && (
          <p role="alert" className="text-[0.82rem] font-bold text-[#991b1b]">
            {motivo}
          </p>
        )}
        <button
          type="button"
          className="c-btn c-btn-turquesa !py-3"
          disabled={Boolean(motivo)}
          onClick={() =>
            alConfirmar(
              nuevaEstadia(club, {
                socioId: socio.id,
                resortId: resort.id,
                villa: villa!.nombre,
                entrada,
                salida,
                puntos,
                huespedes: viajeros,
              }),
            )
          }
        >
          Confirmar reserva
        </button>
      </div>
    </Modal>
  );
}
