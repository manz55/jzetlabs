import { useState } from "react";
import { MapPin, Users, Star, Search, ChevronRight, ArrowRight, Check } from "lucide-react";
import { RESORTS, MEMBRESIAS, type ResortId } from "./datos";
import { BtnPrimario, CARBON_COLOR, DORADO_COLOR, TURQUESA_COLOR, CREMA_COLOR, SERIF, SANS } from "./piezas";

export default function VistaPortada({ onReservar }: { onReservar: (resortId: ResortId, temporada: string) => void }) {
  const [destinoBuscado, setDestinoBuscado] = useState("todos");
  const [temporada, setTemporada] = useState("Temporada Alta");

  const resortsFiltrados = destinoBuscado === "todos"
    ? RESORTS
    : RESORTS.filter((r) => r.id === destinoBuscado);

  return (
    <div>
      <Hero
        destinoBuscado={destinoBuscado}
        setDestinoBuscado={setDestinoBuscado}
        temporada={temporada}
        setTemporada={setTemporada}
      />

      <section id="resorts" className="scroll-mt-32 mx-auto max-w-7xl px-5 py-16 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.78rem] font-semibold uppercase tracking-[0.16em]" style={{ color: DORADO_COLOR }}>
              Catálogo de Resorts
            </p>
            <h2 className="mt-1 text-[2.4rem] sm:text-[3rem] leading-none" style={{ fontFamily: SERIF }}>
              5 destinos propios del club
            </h2>
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
            <select
              value={destinoBuscado}
              onChange={(e) => setDestinoBuscado(e.target.value)}
              className="rounded-full border pl-9 pr-4 py-2.5 text-[0.88rem] font-medium bg-white focus:outline-none"
              style={{ borderColor: `${CARBON_COLOR}20` }}
            >
              <option value="todos">Todos los destinos</option>
              {RESORTS.map((r) => (
                <option key={r.id} value={r.id}>{r.nombre}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resortsFiltrados.map((resort) => (
            <article
              key={resort.id}
              className="group overflow-hidden rounded-2xl bg-white"
              style={{ boxShadow: "0 2px 20px rgba(28,25,23,0.07)" }}
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={resort.foto}
                  alt={resort.nombre}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <span
                  className="absolute top-3 right-3 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold text-white"
                  style={{ background: "rgba(28,25,23,0.6)", backdropFilter: "blur(4px)" }}
                >
                  {resort.temporadas[0]}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[1.1rem] font-bold leading-tight" style={{ fontFamily: SERIF }}>
                      {resort.nombre}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 text-[0.82rem] opacity-60">
                      <MapPin size={12} /> {resort.subtitulo}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-[0.78rem] font-semibold" style={{ color: DORADO_COLOR }}>
                    <Users size={13} /> {resort.capacidad}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-[0.72rem] opacity-50">Puntos por semana</p>
                    <p
                      className="text-[1.1rem] font-bold tabular-nums"
                      style={{ fontFamily: SANS }}
                    >
                      {resort.puntosMin.toLocaleString("en-US")}
                      <span className="text-[0.75rem] font-normal opacity-50"> – {resort.puntosMax.toLocaleString("en-US")}</span>
                    </p>
                  </div>
                  <BtnPrimario onClick={() => onReservar(resort.id, temporada)}>
                    Reservar con mis puntos <ChevronRight size={15} />
                  </BtnPrimario>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ComoFunciona />
      <Membresias />
    </div>
  );
}

function Hero({
  destinoBuscado,
  setDestinoBuscado,
  temporada,
  setTemporada,
}: {
  destinoBuscado: string;
  setDestinoBuscado: (v: string) => void;
  temporada: string;
  setTemporada: (v: string) => void;
}) {
  return (
    <section className="relative min-h-[88svh] flex flex-col text-white">
      <img
        src="https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1600&q=80"
        alt="Piscina infinita con vista al océano"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(28,25,23,.65),rgba(28,25,23,.2)_40%,rgba(28,25,23,.82))]" />

      <div className="relative z-10 mt-auto mx-auto w-full max-w-7xl px-5 pb-14 sm:pb-20">
        <div className="mb-5 flex flex-wrap gap-5 text-[0.82rem] text-white/80">
          {[
            ["5", "resorts propios en la región"],
            ["+40", "destinos de intercambio"],
            ["∞", "transferencia inter-anual"],
          ].map(([n, t]) => (
            <span key={t} className="flex items-center gap-1.5">
              <span className="font-bold text-white" style={{ fontFamily: SERIF }}>{n}</span>
              {t}
            </span>
          ))}
        </div>
        <h1
          className="max-w-4xl text-[2.6rem] sm:text-[4rem] lg:text-[5rem] leading-[0.97] text-white"
          style={{ fontFamily: SERIF }}
        >
          Tu semana garantizada cada año en los mejores destinos de playa y montaña con intercambio flexible de puntos
        </h1>

        <div
          className="mt-8 grid gap-2 sm:gap-0 sm:grid-cols-[1.5fr_1.2fr_auto] rounded-2xl p-2 text-[#1C1917]"
          style={{ background: "rgba(250,250,249,0.96)", backdropFilter: "blur(16px)", boxShadow: "0 24px 60px rgba(0,0,0,.35)" }}
        >
          <label className="flex flex-col px-4 py-2 sm:border-r" style={{ borderColor: "rgba(28,25,23,.12)" }}>
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] opacity-55">Destino</span>
            <select
              value={destinoBuscado}
              onChange={(e) => setDestinoBuscado(e.target.value)}
              className="bg-transparent font-semibold focus:outline-none"
            >
              <option value="todos">Todos los destinos</option>
              {RESORTS.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
            </select>
          </label>
          <label className="flex flex-col px-4 py-2">
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] opacity-55">Temporada</span>
            <select
              value={temporada}
              onChange={(e) => setTemporada(e.target.value)}
              className="bg-transparent font-semibold focus:outline-none"
            >
              <option>Temporada Alta</option>
              <option>Temporada Media</option>
            </select>
          </label>
          <a
            href="#resorts"
            className="flex items-center gap-2 rounded-xl px-6 py-3.5 font-semibold text-white transition hover:brightness-110 active:scale-95"
            style={{ background: TURQUESA_COLOR }}
          >
            Ver disponibilidad <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

function ComoFunciona() {
  return (
    <section id="como-funciona" className="scroll-mt-32" style={{ background: CREMA_COLOR }}>
      <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24">
        <p className="text-[0.78rem] font-semibold uppercase tracking-[0.16em]" style={{ color: DORADO_COLOR }}>
          Así funciona
        </p>
        <h2 className="mt-1 text-[2.4rem] sm:text-[3rem] leading-none" style={{ fontFamily: SERIF }}>
          Simple como llegar y descansar
        </h2>
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            {
              n: "01",
              titulo: "Eliges tu nivel de puntos anuales",
              desc: "Silver, Gold o Platinum según cuántas semanas y destinos quieres al año. Tu cuota anual incluye mantenimiento.",
            },
            {
              n: "02",
              titulo: "Reservas tu semana fija o fraccionas en fines de semana",
              desc: "Usa todos tus puntos en una semana seguida o divídelos en escapadas de fin de semana durante el año.",
            },
            {
              n: "03",
              titulo: "Prestás o transferís tus puntos a familiares o al siguiente año",
              desc: "Emitís un pase de invitado para que un familiar disfrute tu semana, o guardás los puntos para el 2027.",
            },
          ].map((paso) => (
            <li key={paso.n} className="border-t-2 pt-6" style={{ borderColor: DORADO_COLOR }}>
              <span
                className="text-[3.5rem] leading-none"
                style={{ fontFamily: SERIF, color: `${DORADO_COLOR}30` }}
              >
                {paso.n}
              </span>
              <p className="mt-3 text-[1.15rem] font-bold leading-snug">{paso.titulo}</p>
              <p className="mt-2 text-[0.92rem] opacity-65">{paso.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Membresias() {
  return (
    <section id="membresias" className="scroll-mt-32 mx-auto max-w-7xl px-5 py-16 sm:py-24">
      <div className="text-center">
        <p className="text-[0.78rem] font-semibold uppercase tracking-[0.16em]" style={{ color: DORADO_COLOR }}>
          Planes de membresía
        </p>
        <h2 className="mt-1 text-[2.4rem] sm:text-[3rem] leading-none" style={{ fontFamily: SERIF }}>
          Tres niveles, cero sorpresas
        </h2>
        <p className="mt-3 opacity-60">Cuota anual de mantenimiento incluida y transparente desde el inicio.</p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {MEMBRESIAS.map((m) => (
          <div
            key={m.id}
            className="relative flex flex-col rounded-2xl p-7"
            style={
              m.destacada
                ? { background: CARBON_COLOR, color: "white" }
                : { background: "white", border: `1px solid ${CARBON_COLOR}12` }
            }
          >
            {m.destacada && (
              <span
                className="absolute -top-3 left-7 rounded-full px-3 py-0.5 text-[0.7rem] font-bold tracking-[0.12em] text-white"
                style={{ background: DORADO_COLOR }}
              >
                MÁS POPULAR
              </span>
            )}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[0.78rem] font-semibold uppercase tracking-[0.14em] opacity-50">
                  Membresía
                </p>
                <p className="text-[2rem] font-bold" style={{ fontFamily: SERIF }}>
                  {m.nombre}
                </p>
              </div>
              <Star
                size={20}
                fill={m.destacada ? DORADO_COLOR : "none"}
                style={{ color: DORADO_COLOR }}
              />
            </div>

            <div className="mt-5">
              <p className="text-[0.72rem] opacity-50">Puntos anuales</p>
              <p className="text-[2.4rem] font-bold leading-none tabular-nums" style={{ fontFamily: SERIF }}>
                {m.pts.toLocaleString("en-US")}
                <span className="text-[1rem] font-normal opacity-50"> pts</span>
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl p-3" style={{ background: m.destacada ? "rgba(255,255,255,0.08)" : CREMA_COLOR }}>
                <p className="text-[0.68rem] opacity-50">Membresía</p>
                <p className="text-[0.95rem] font-bold tabular-nums">${m.usd.toLocaleString("en-US")} USD</p>
                <p className="text-[0.75rem] opacity-60 tabular-nums">Q{m.q.toLocaleString("en-US")}</p>
              </div>
              <div className="rounded-xl p-3" style={{ background: m.destacada ? "rgba(255,255,255,0.08)" : CREMA_COLOR }}>
                <p className="text-[0.68rem] opacity-50">Mantenimiento/año</p>
                <p className="text-[0.95rem] font-bold tabular-nums">${m.mantenimientoUSD} USD</p>
                <p className="text-[0.75rem] opacity-60 tabular-nums">Q{m.mantenimientoQ.toLocaleString("en-US")}</p>
              </div>
            </div>

            <ul className="mt-6 flex-1 space-y-2.5">
              {m.beneficios.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-[0.88rem]">
                  <Check size={15} className="mt-0.5 shrink-0" style={{ color: m.destacada ? DORADO_COLOR : TURQUESA_COLOR }} />
                  <span className={m.destacada ? "opacity-85" : "opacity-70"}>{b}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <a
                href="#resorts"
                className="flex items-center justify-center gap-2 rounded-full py-3 text-[0.9rem] font-semibold text-white transition hover:brightness-110 active:scale-[0.98]"
                style={{ background: m.destacada ? DORADO_COLOR : TURQUESA_COLOR }}
              >
                Comenzar con {m.nombre}
              </a>
            </div>
          </div>
        ))}
      </div>

      <div id="intercambios" className="scroll-mt-32 mt-12 rounded-2xl p-8 text-white" style={{ background: TURQUESA_COLOR }}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-[0.78rem] font-semibold uppercase tracking-[0.16em] opacity-70">Red de intercambio</p>
            <h3 className="mt-1 text-[1.6rem] font-bold leading-tight" style={{ fontFamily: SERIF }}>
              +40 destinos internacionales disponibles
            </h3>
            <p className="mt-2 text-[0.9rem] opacity-75">
              Miembros Gold y Platinum intercambian sus puntos en resorts de México, Belice, Costa Rica, Colombia, España y más.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-white/15 px-6 py-3 text-[0.9rem] font-semibold">
            Disponible para Gold y Platinum
          </span>
        </div>
      </div>
    </section>
  );
}
