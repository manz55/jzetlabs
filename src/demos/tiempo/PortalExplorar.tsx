import { CalendarCheck, Users } from "lucide-react";
import { HOY, MODOS_PAGO, PAISES, RESORTS, ULTIMA_FECHA_RESERVABLE, type Busqueda, type ResortId } from "./datos";
import {
  cotizar,
  dineroDe,
  dolares,
  errorDeFechas,
  numero,
  plural,
  puntosDe,
  puntosGanadosPor,
  quetzales,
  rangoFechas,
  sumarDias,
} from "./club";
import { Campo } from "./formulario";
import { Pildoras, SinResortPropio } from "./piezas";
import type { PropsPortal } from "./VistaPortal";

export default function PortalExplorar({
  club,
  socio,
  busqueda,
  onBusqueda,
  onReservar,
}: PropsPortal & { busqueda: Busqueda; onBusqueda: (b: Busqueda) => void; onReservar: (resortId: ResortId) => void }) {
  const { pais, entrada, salida, pago } = busqueda;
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
          <p className="c-suave text-[0.82rem]">Elija país, fechas y forma de pago. El precio aparece antes de reservar.</p>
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
        <div>
          <p className="c-suave mb-1.5 text-[0.76rem] font-bold">Forma de pago</p>
          <Pildoras
            etiqueta="Forma de pago"
            activa={pago}
            onElegir={(p) => onBusqueda({ ...busqueda, pago: p })}
            opciones={MODOS_PAGO}
          />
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

      {!error && resultados.length > 0 && (
        <p role="status" className="text-[0.88rem] font-bold">
          {rangoFechas(entrada, salida)} · {plural(resultados[0].cotizacion.noches, "noche")} ·{" "}
          {plural(resultados.length, "destino")} · usted tiene {numero(disponibles)} pts
        </p>
      )}
      {!error && resultados.length === 0 && pais !== "Todos" && <SinResortPropio pais={pais} />}

      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resultados.map(({ resort, cotizacion }) => {
          const { libres, totalVillas, puntos, nochesAltas } = cotizacion;
          const dinero = dineroDe(puntos);
          const falta = puntos - disponibles;
          const bloqueo =
            libres.length === 0 ? "Sin villas libres en esas fechas" : socio.restringido ? "Reservas restringidas" : null;
          const precio =
            pago === "dinero"
              ? `${dolares(dinero.usd)} · ${quetzales(dinero.q)}`
              : pago === "mixto" && falta > 0
                ? `${numero(disponibles)} pts + ${dolares(dineroDe(falta).usd)}`
                : `${numero(puntos)} pts`;
          const nota =
            pago === "dinero"
              ? `Gana +${numero(puntosGanadosPor(dinero.usd))} puntos`
              : pago === "mixto"
                ? falta > 0
                  ? "Sus puntos y la diferencia en dinero"
                  : `Puede combinar con dinero (total ${dolares(dinero.usd)})`
                : falta > 0
                  ? `Le faltan ${numero(falta)} pts: puede pagar la diferencia`
                  : `Le quedarían ${numero(disponibles - puntos)} pts`;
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
                      <Users size={13} /> hasta {Math.max(...libres.map((v) => v.huespedes))}
                    </span>
                  )}
                </p>
                <div className="mt-auto">
                  <p className="text-[1.5rem] font-extrabold leading-tight">{precio}</p>
                  <p className="text-[0.76rem] font-bold text-[var(--turquesa)]">{nota}</p>
                  <p className="c-suave text-[0.74rem] font-semibold">
                    {nochesAltas > 0 ? `${plural(nochesAltas, "noche")} en temporada alta` : "Temporada media"}
                  </p>
                </div>
                <button
                  type="button"
                  className="c-btn c-btn-turquesa !py-3"
                  disabled={Boolean(bloqueo)}
                  onClick={() => onReservar(resort.id)}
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
    </div>
  );
}
