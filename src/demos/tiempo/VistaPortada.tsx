import { useEffect, useState } from "react";
import { ArrowRight, Building2, Check, Clock, MapPin, Star, Users } from "lucide-react";
import {
  HOY,
  MEMBRESIAS,
  PAISES,
  PUNTOS_BIENVENIDA,
  RESORTS,
  SEDES_ATENCION,
  ULTIMA_FECHA_RESERVABLE,
  type Busqueda,
  type Nivel,
} from "./datos";
import { numero, sumarDias } from "./club";
import { Pildoras, Sobretitulo } from "./piezas";
import { Alianzas, Preguntas } from "./PortadaInfo";

type Props = {
  busqueda: Busqueda;
  onExplorar: (busqueda: Busqueda) => void;
  onAfiliar: (nivel?: Nivel) => void;
};

export default function VistaPortada({ busqueda, onExplorar, onAfiliar }: Props) {
  return (
    <div>
      <Hero busqueda={busqueda} onExplorar={onExplorar} />
      <Oferta onAfiliar={() => onAfiliar()} />
      <Destinos busqueda={busqueda} onExplorar={onExplorar} />
      <ComoFunciona />
      <Membresias onAfiliar={onAfiliar} />
      <Alianzas />
      <Preguntas />
    </div>
  );
}

function Hero({ busqueda, onExplorar }: Pick<Props, "busqueda" | "onExplorar">) {
  const [filtro, setFiltro] = useState(busqueda);

  return (
    <section className="relative flex min-h-[74svh] flex-col text-white">
      <img
        src="https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1600&q=80"
        alt="Piscina infinita con vista al océano"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(28,25,23,.65),rgba(28,25,23,.2)_40%,rgba(28,25,23,.82))]" />

      <div className="relative z-10 mx-auto mt-auto w-full max-w-7xl px-5 pb-10 pt-12 sm:pb-14">
        <div className="mb-5 flex flex-wrap gap-5 text-[0.82rem] text-white/80">
          {[
            [String(RESORTS.length), "resorts en la región"],
            [String(PAISES.length), "países"],
            [String(SEDES_ATENCION.length), "salas de atención al socio"],
          ].map(([n, t]) => (
            <span key={t} className="flex items-center gap-1.5">
              <span className="c-serif font-bold text-white">{n}</span>
              {t}
            </span>
          ))}
        </div>
        <h1 className="c-serif max-w-4xl text-[2.3rem] leading-[1.03] !text-white sm:text-[3.4rem] lg:text-[4.1rem]">
          Su semana garantizada cada año en playa, lago y ciudad colonial
        </h1>
        <p className="mt-4 max-w-2xl text-[1rem] text-white/85">
          Un club de puntos para descansar en Guatemala, El Salvador, Honduras y México. Inscríbase en línea, sin ir a una sala de
          ventas.
        </p>

        <form
          className="mt-7 grid gap-1 rounded-2xl bg-[rgba(250,250,249,0.97)] p-2 text-[var(--carbon)] shadow-[0_24px_60px_rgba(0,0,0,.35)] sm:grid-cols-[1.3fr_1fr_1fr_auto]"
          onSubmit={(evento) => {
            evento.preventDefault();
            onExplorar(filtro);
          }}
        >
          <label className="flex min-w-0 flex-col px-4 py-2 sm:border-r sm:border-[var(--linea)]">
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] opacity-55">Destino</span>
            <select
              value={filtro.pais}
              onChange={(e) => setFiltro({ ...filtro, pais: e.target.value as Busqueda["pais"] })}
              className="min-w-0 bg-transparent py-0.5 font-semibold"
            >
              <option value="Todos">Todos los países</option>
              {PAISES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="flex min-w-0 flex-col px-4 py-2 sm:border-r sm:border-[var(--linea)]">
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] opacity-55">Fecha entrada</span>
            <input
              type="date"
              required
              min={HOY}
              max={ULTIMA_FECHA_RESERVABLE}
              value={filtro.entrada}
              onChange={(e) => {
                const entrada = e.target.value;
                const salida = entrada && filtro.salida <= entrada ? sumarDias(entrada, 3) : filtro.salida;
                setFiltro({ ...filtro, entrada, salida });
              }}
              className="min-w-0 bg-transparent font-semibold"
            />
          </label>
          <label className="flex min-w-0 flex-col px-4 py-2">
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] opacity-55">Fecha salida</span>
            <input
              type="date"
              required
              min={filtro.entrada ? sumarDias(filtro.entrada, 1) : HOY}
              max={ULTIMA_FECHA_RESERVABLE}
              value={filtro.salida}
              onChange={(e) => setFiltro({ ...filtro, salida: e.target.value })}
              className="min-w-0 bg-transparent font-semibold"
            />
          </label>
          <button type="submit" className="c-btn c-btn-turquesa !rounded-xl px-6 !text-[0.95rem]">
            Ver disponibilidad <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </section>
  );
}

function segundosHastaMedianoche() {
  const ahora = new Date();
  const medianoche = new Date(ahora);
  medianoche.setHours(24, 0, 0, 0);
  return Math.max(0, Math.floor((medianoche.getTime() - ahora.getTime()) / 1000));
}

function CuentaRegresiva() {
  const [segundos, setSegundos] = useState(segundosHastaMedianoche);

  useEffect(() => {
    const reloj = setInterval(() => setSegundos(segundosHastaMedianoche()), 1000);
    return () => clearInterval(reloj);
  }, []);

  const partes = [
    ["horas", Math.floor(segundos / 3600)],
    ["min", Math.floor((segundos % 3600) / 60)],
    ["seg", segundos % 60],
  ] as const;

  return (
    <div role="timer" aria-label="Tiempo restante de la tarifa preferencial" className="flex items-center gap-1.5">
      {partes.map(([unidad, valor]) => (
        <span key={unidad} className="grid min-w-[3.1rem] justify-items-center rounded-lg bg-white/10 px-2 py-1">
          <span className="text-[1.15rem] font-extrabold leading-tight">{String(valor).padStart(2, "0")}</span>
          <span className="text-[0.6rem] font-semibold text-white/60">{unidad}</span>
        </span>
      ))}
    </div>
  );
}

function Oferta({ onAfiliar }: { onAfiliar: () => void }) {
  return (
    <aside aria-label="Oferta de inscripción" className="bg-[var(--carbon)] text-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-5 py-4 text-center lg:flex-row lg:justify-between lg:text-left">
        <p className="text-[0.95rem] font-bold">
          Tarifa preferencial de inscripción + {numero(PUNTOS_BIENVENIDA)} puntos de bienvenida
          <span className="block text-[0.76rem] font-medium text-white/60">Solo en línea · se renueva a medianoche</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <CuentaRegresiva />
          <button type="button" className="c-btn c-btn-dorado" onClick={onAfiliar}>
            Activar membresía en línea <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function Destinos({ busqueda, onExplorar }: Pick<Props, "busqueda" | "onExplorar">) {
  const [pais, setPais] = useState<Busqueda["pais"]>("Todos");
  const visibles = RESORTS.filter((r) => pais === "Todos" || r.pais === pais);

  return (
    <section id="sedes" className="mx-auto max-w-7xl scroll-mt-32 px-5 py-16 sm:py-24">
      <Sobretitulo>Nuestras sedes físicas y destinos</Sobretitulo>
      <h2 className="c-serif mt-1 text-[2.2rem] leading-none sm:text-[3rem]">Dónde le atendemos y dónde descansa</h2>

      <h3 className="mt-10 flex items-center gap-2 text-[1.1rem] font-bold">
        <Building2 size={18} className="text-[var(--dorado)]" /> Salas de Atención y Lounges
      </h3>
      <p className="c-suave mt-1 text-[0.88rem]">Para resolver trámites en persona. No son hospedaje.</p>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {SEDES_ATENCION.map((sede) => (
          <li key={sede.nombre} className="c-tarjeta border-l-4 !border-l-[var(--dorado)] p-5">
            <p className="c-serif text-[1.15rem]">{sede.nombre}</p>
            <p className="c-suave mt-2 flex items-start gap-2 text-[0.82rem]">
              <MapPin size={14} className="mt-0.5 shrink-0" /> {sede.direccion}
            </p>
            <p className="c-suave mt-1 flex items-start gap-2 text-[0.82rem]">
              <Clock size={14} className="mt-0.5 shrink-0" /> {sede.horario}
            </p>
            <p className="mt-3 text-[0.82rem] font-semibold">{sede.servicios}</p>
          </li>
        ))}
      </ul>

      <div id="resorts" className="mt-14 flex scroll-mt-32 flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="flex items-center gap-2 text-[1.1rem] font-bold">
            <Star size={18} className="text-[var(--turquesa)]" /> Resorts Vacacionales
          </h3>
          <p className="c-suave mt-1 text-[0.88rem]">Donde usa sus puntos y su carné de socio.</p>
        </div>
        <Pildoras
          etiqueta="Filtrar resorts por país"
          activa={pais}
          onElegir={setPais}
          opciones={(["Todos", ...PAISES] as const).map((p) => ({ id: p, texto: p }))}
        />
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibles.map((resort) => (
          <article key={resort.id} className="c-tarjeta group flex flex-col overflow-hidden">
            <div className="relative h-52 overflow-hidden">
              <img
                src={resort.foto}
                alt={resort.nombre}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <span className="c-insignia absolute right-3 top-3 bg-white text-[var(--carbon)]">{resort.pais}</span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h4 className="c-serif text-[1.15rem] font-bold leading-tight">{resort.nombre}</h4>
              <p className="c-suave mt-1 flex items-center gap-1 text-[0.82rem]">
                <MapPin size={12} /> {resort.subtitulo}
              </p>
              <p className="mt-2 flex items-center gap-1 text-[0.78rem] font-semibold text-[var(--dorado)]">
                <Users size={13} /> {resort.capacidad}
              </p>
              <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                <div>
                  <p className="c-suave text-[0.72rem]">Puntos por semana</p>
                  <p className="text-[1.05rem] font-bold">
                    {numero(resort.puntosMin)} – {numero(resort.puntosMax)}
                  </p>
                </div>
                <button
                  type="button"
                  className="c-btn c-btn-turquesa"
                  onClick={() => onExplorar({ ...busqueda, pais: resort.pais })}
                >
                  Ver fechas y reservar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ComoFunciona() {
  const pasos = [
    {
      n: "01",
      titulo: "Elige su nivel y se inscribe en línea",
      desc: "Silver, Gold o Platinum. Paga de contado o en cuotas sin intereses y recibe su número de contrato al momento.",
    },
    {
      n: "02",
      titulo: "Reserva fechas exactas con sus puntos",
      desc: "Use todos sus puntos en una semana seguida o divídalos en escapadas durante el año. Ve el costo antes de confirmar.",
    },
    {
      n: "03",
      titulo: "Llega con su carné y viaja su familia",
      desc: "Cada persona autorizada queda registrada con su documento, así la recepción los recibe sin papeleo.",
    },
  ];
  return (
    <section id="como-funciona" className="scroll-mt-32 bg-[var(--crema)]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24">
        <Sobretitulo>Así funciona</Sobretitulo>
        <h2 className="c-serif mt-1 text-[2.2rem] leading-none sm:text-[3rem]">Simple como llegar y descansar</h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {pasos.map((paso) => (
            <li key={paso.n} className="border-t-2 border-[var(--dorado)] pt-6">
              <span className="c-serif text-[3.2rem] leading-none text-[#b4530955]">{paso.n}</span>
              <p className="mt-3 text-[1.15rem] font-bold leading-snug">{paso.titulo}</p>
              <p className="c-suave mt-2 text-[0.92rem]">{paso.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Membresias({ onAfiliar }: { onAfiliar: (nivel: Nivel) => void }) {
  return (
    <section id="membresias" className="mx-auto max-w-7xl scroll-mt-32 px-5 py-16 sm:py-24">
      <div className="text-center">
        <Sobretitulo>Planes de membresía</Sobretitulo>
        <h2 className="c-serif mt-1 text-[2.2rem] leading-none sm:text-[3rem]">Tres niveles, cuotas claras</h2>
        <p className="c-suave mt-3">Inscripción con tarifa en línea y mantenimiento anual publicado desde el inicio.</p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {MEMBRESIAS.map((m) => (
          <article
            key={m.nombre}
            className={`relative flex flex-col rounded-2xl p-6 sm:p-7 ${
              m.destacada ? "bg-[var(--carbon)] text-white" : "border border-[var(--linea)] bg-white"
            }`}
          >
            {m.destacada && (
              <span className="c-insignia absolute -top-3 left-7 bg-[var(--dorado)] tracking-[0.12em] text-white">MÁS POPULAR</span>
            )}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.14em] opacity-60">Membresía</p>
                <h3 className="c-serif text-[2rem] font-bold">{m.nombre}</h3>
              </div>
              <Star size={20} fill={m.destacada ? "var(--dorado)" : "none"} className="text-[var(--dorado)]" />
            </div>

            <p className="c-serif mt-5 text-[2.4rem] font-bold leading-none">
              {numero(m.pts)}
              <span className="text-[1rem] font-normal opacity-60"> pts al año</span>
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className={`rounded-xl p-3 ${m.destacada ? "bg-white/10" : "bg-[var(--crema)]"}`}>
                <p className="text-[0.68rem] opacity-60">Inscripción en línea</p>
                <p className="text-[0.95rem] font-bold">${numero(m.usd)} USD</p>
                <p className="text-[0.75rem] opacity-70">Q{numero(m.q)}</p>
                <p className="text-[0.72rem] opacity-60">
                  Regular <s>${numero(m.usdRegular)}</s>
                </p>
              </div>
              <div className={`rounded-xl p-3 ${m.destacada ? "bg-white/10" : "bg-[var(--crema)]"}`}>
                <p className="text-[0.68rem] opacity-60">Mantenimiento al año</p>
                <p className="text-[0.95rem] font-bold">${numero(m.mantenimientoUSD)} USD</p>
                <p className="text-[0.75rem] opacity-70">Q{numero(m.mantenimientoQ)}</p>
                <p className="text-[0.72rem] opacity-60">Desde {Number(HOY.slice(0, 4)) + 1}</p>
              </div>
            </div>

            <ul className="mt-6 flex-1 space-y-2.5">
              {m.beneficios.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-[0.88rem]">
                  <Check size={15} className={`mt-0.5 shrink-0 ${m.destacada ? "text-[#f59e0b]" : "text-[var(--turquesa)]"}`} />
                  <span className="opacity-85">{b}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className={`c-btn mt-7 !py-3 !text-[0.9rem] ${m.destacada ? "c-btn-dorado" : "c-btn-turquesa"}`}
              onClick={() => onAfiliar(m.nombre)}
            >
              Hacerme socio {m.nombre}
            </button>
          </article>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-[var(--turquesa)] p-6 text-white sm:p-8">
        <div>
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-white/75">Red de intercambio</p>
          <h3 className="c-serif mt-1 text-[1.6rem] font-bold leading-tight">Destinos internacionales por intercambio RCI</h3>
          <p className="mt-2 max-w-2xl text-[0.9rem] text-white/85">
            Los socios Gold y Platinum pueden cambiar sus puntos por estadías en la red de intercambio fuera de los resorts del club.
          </p>
        </div>
        <button type="button" className="c-btn bg-white text-[var(--carbon)]" onClick={() => onAfiliar("Gold")}>
          Activar con Gold
        </button>
      </div>
    </section>
  );
}
