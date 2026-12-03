import { useState, type FormEvent } from "react";
import { BedDouble, Ruler, Users } from "lucide-react";
import { dolares, entradaTexto, hoyIso, noches, quetzales, salidaTexto, sumarDias, textoHuespedes, textoNoches } from "./cuentas";
import { EXTRAS, FOTOS, HORA_ENTRADA, HORA_SALIDA, HOTEL, MAX_NOCHES, QUETZALES_POR_DOLAR, TIPOS, type TipoId } from "./datos";
import { cuartosLibres, type Controles } from "./estado";
import { irA } from "./animar";
import Marca from "./Marca";
import ReservaModal from "./ReservaModal";

export type Busqueda = { entrada: string; salida: string; huespedes: number };

const ENLACES = [
  ["ca-habitaciones", "Habitaciones"],
  ["ca-experiencias", "Experiencias"],
  ["ca-ubicacion", "Ubicación"],
] as const;

type Props = { controles: Controles; busqueda: Busqueda; alBuscar: (b: Busqueda) => void; alVerEstadia: () => void };

export default function Portada({ controles, busqueda, alBuscar, alVerEstadia }: Props) {
  const [elegida, setElegida] = useState<TipoId | null>(null);
  const { entrada, salida, huespedes } = busqueda;
  const total = noches(entrada, salida);
  const hoy = hoyIso();

  const cambiarEntrada = (dia: string) => {
    if (!dia || dia < hoy) return;
    const sigueValida = salida > dia && noches(dia, salida) <= MAX_NOCHES;
    alBuscar({ ...busqueda, entrada: dia, salida: sigueValida ? salida : sumarDias(dia, 1) });
  };
  const cambiarSalida = (dia: string) => {
    if (!dia || dia <= entrada || noches(entrada, dia) > MAX_NOCHES) return;
    alBuscar({ ...busqueda, salida: dia });
  };
  const buscar = (e: FormEvent) => {
    e.preventDefault();
    irA("ca-habitaciones");
  };

  return (
    <>
      <header className="ca-cabecera">
        <div className="ca-ancho flex items-center justify-between gap-4 py-3">
          <Marca />
          <nav aria-label="Secciones" className="hidden gap-8 md:flex">
            {ENLACES.map(([id, nombre]) => (
              <button key={id} type="button" className="ca-enlace" onClick={() => irA(id)}>
                {nombre}
              </button>
            ))}
          </nav>
          <button type="button" className="ca-boton" onClick={() => irA("ca-habitaciones")}>
            Reservar
          </button>
        </div>
      </header>

      <main>
        <section className="ca-hero">
          <img src={FOTOS.portada} alt="Patio colonial con arcos blancos, faroles encendidos y una fuente de piedra" width={1400} height={1650} fetchPriority="high" />
          <div className="ca-ancho pt-24 pb-28 sm:pt-36 sm:pb-36">
            <p className="text-[0.95rem] font-semibold">{HOTEL}, Antigua Guatemala</p>
            <h1 className="mt-4 max-w-3xl">Catorce habitaciones alrededor de un patio antigüeño</h1>
            <p className="mt-5 max-w-xl text-white/90">A cuatro cuadras del Parque Central. Reserve directo con la casa y deje su llegada lista antes de viajar.</p>
          </div>
        </section>

        <div className="ca-ancho">
          <form className="ca-buscador" onSubmit={buscar}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="ca-campo">
                Entrada
                <input type="date" value={entrada} min={hoy} onChange={(e) => cambiarEntrada(e.target.value)} />
              </label>
              <label className="ca-campo">
                Salida
                <input type="date" value={salida} min={sumarDias(entrada, 1)} max={sumarDias(entrada, MAX_NOCHES)} onChange={(e) => cambiarSalida(e.target.value)} />
              </label>
              <label className="ca-campo">
                Huéspedes
                <select value={huespedes} onChange={(e) => alBuscar({ ...busqueda, huespedes: Number(e.target.value) })}>
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>
                      {textoHuespedes(n)}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="ca-boton ca-boton-grande self-end">
                Ver disponibilidad
              </button>
            </div>
            <p className="ca-suave mt-3 text-[0.9rem] tabular-nums">
              {textoNoches(total)}. Entrada {entradaTexto(entrada)}. Salida {salidaTexto(salida)}.
            </p>
          </form>
        </div>

        <section id="ca-habitaciones" className="ca-seccion">
          <div className="ca-ancho">
            <h2>Habitaciones y suites</h2>
            <p className="ca-suave mt-3 max-w-2xl tabular-nums">
              Tarifa por noche para sus fechas. Los precios en dólares usan un cambio de Q{QUETZALES_POR_DOLAR.toFixed(2)}. A la tarifa se suman 12% de IVA y 10% de INGUAT.
            </p>
            <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {TIPOS.map((t) => {
                const libres = cuartosLibres(controles.hotel, t.id, entrada, salida).length;
                const pequena = t.personas < huespedes;
                return (
                  <li key={t.id} className="ca-ficha flex min-w-0 flex-col">
                    <img src={t.foto} alt={t.alt} width={900} height={675} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    <div className="flex flex-1 flex-col gap-4 p-6">
                      <div>
                        <h3 className="ca-h2-chico">{t.nombre}</h3>
                        <p className="ca-suave mt-2 line-clamp-2 text-[0.92rem]">{t.resumen}</p>
                      </div>
                      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.82rem] tabular-nums">
                        <li className="flex items-center gap-1.5">
                          <Users size={15} aria-hidden /> Hasta {t.personas}
                        </li>
                        <li className="flex items-center gap-1.5">
                          <BedDouble size={15} aria-hidden /> {t.cama}
                        </li>
                        <li className="flex items-center gap-1.5">
                          <Ruler size={15} aria-hidden /> {t.metros} m²
                        </li>
                      </ul>
                      <ul className="flex flex-wrap gap-2">
                        {t.amenidades.map((a) => (
                          <li key={a} className="ca-etiqueta">
                            {a}
                          </li>
                        ))}
                      </ul>
                      <div className="ca-pie-ficha mt-auto pt-4 tabular-nums">
                        <p>
                          <span className="ca-precio">{quetzales(t.tarifa)}</span>
                          <span className="ca-suave text-[0.9rem]"> / {dolares(t.tarifa)} por noche</span>
                        </p>
                        <p className={`text-[0.88rem] font-semibold ${libres === 0 || pequena ? "ca-alerta" : "ca-bien"}`}>
                          {pequena
                            ? `No alcanza para ${textoHuespedes(huespedes)}`
                            : libres === 0
                              ? "Agotada en estas fechas"
                              : libres === 1
                                ? "Queda 1 disponible"
                                : `Quedan ${libres} disponibles`}
                        </p>
                        <button type="button" className="ca-boton ca-boton-grande mt-4 w-full" disabled={libres === 0 || pequena} aria-haspopup="dialog" onClick={() => setElegida(t.id)}>
                          Reservar esta habitación
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section id="ca-experiencias" className="ca-seccion ca-tinte">
          <div className="ca-ancho">
            <h2>Detalles que puede sumar a su estadía</h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {EXTRAS.map((x) => (
                <li key={x.id} className="ca-ficha flex flex-col p-6">
                  <h3 className="ca-h3-chico">{x.nombre}</h3>
                  <p className="ca-suave mt-3">{x.detalle}</p>
                  <p className="mt-auto pt-5 tabular-nums">
                    <span className="ca-precio">{quetzales(x.precio)}</span>
                    <span className="ca-suave">
                      {" "}
                      o {dolares(x.precio)} {x.unidad}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                [FOTOS.desayuno, "Desayuno con huevos estrellados, frijoles negros y salsa", "El desayuno de la casa"],
                [FOTOS.jardin, "Jardín de patio con árboles, setos y columnas de piedra", "El jardín del segundo patio"],
                [FOTOS.corredor, "Corredor con arcos blancos, faroles y macetas de barro", "Los corredores al atardecer"],
                [FOTOS.arco, "El Arco de Santa Catalina sobre una calle empedrada de Antigua Guatemala", "El Arco de Santa Catalina"],
              ].map(([foto, alt, pie]) => (
                <figure key={pie} className="min-w-0">
                  <img src={foto} alt={alt} width={900} height={900} loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                  <figcaption className="mt-2 text-[0.85rem] font-semibold leading-snug">{pie}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="ca-ubicacion" className="ca-seccion">
          <div className="ca-ancho grid items-center gap-10 md:grid-cols-2">
            <img src={FOTOS.volcan} alt="El Volcán de Agua detrás de un edificio colonial de Antigua Guatemala" width={900} height={675} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
            <div>
              <h2>En el centro de Antigua Guatemala</h2>
              <p className="ca-suave mt-4">El Parque Central, el Arco de Santa Catalina y el mercado se recorren a pie. Desde el Aeropuerto La Aurora calcule entre una hora y hora y media de camino.</p>
              <dl className="mt-7 grid grid-cols-2 gap-4 tabular-nums">
                <div className="ca-ficha p-5">
                  <dt className="ca-suave text-[0.85rem] font-semibold">Entrada desde</dt>
                  <dd className="ca-precio">{HORA_ENTRADA}</dd>
                </div>
                <div className="ca-ficha p-5">
                  <dt className="ca-suave text-[0.85rem] font-semibold">Salida hasta</dt>
                  <dd className="ca-precio">{HORA_SALIDA}</dd>
                </div>
              </dl>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Parque+Central+Antigua+Guatemala"
                target="_blank"
                rel="noopener noreferrer"
                className="ca-boton ca-boton-linea ca-boton-grande mt-6"
              >
                Ver el Parque Central en el mapa
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="ca-pie">
        <div className="ca-ancho flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <Marca />
          <p className="max-w-md text-[0.9rem] tabular-nums">Antigua Guatemala, Sacatepéquez. Cancelación sin costo hasta 72 horas antes de su entrada.</p>
          <a href="/" className="text-[0.9rem] underline underline-offset-4">
            Sitio desarrollado por Jzet Labs
          </a>
        </div>
      </footer>

      {elegida && <ReservaModal controles={controles} busqueda={busqueda} tipoInicial={elegida} alCerrar={() => setElegida(null)} alVerEstadia={alVerEstadia} />}
    </>
  );
}
