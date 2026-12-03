import { useState } from "react";
import { Archive, ArchiveRestore, Newspaper, PenLine, RotateCcw, Star, Zap } from "lucide-react";
import { fechaLarga, horaYFecha, momento, nombreSeccion, recientes } from "./datos";
import { ANUNCIOS, useEdicion } from "./edicion";
import { Logo } from "./Piezas";
import Publicador from "./Publicador";

const FILTROS = [
  { id: "publicadas", nombre: "Publicadas" },
  { id: "urgentes", nombre: "Última Hora" },
  { id: "archivadas", nombre: "Archivadas" },
] as const;

type Filtro = (typeof FILTROS)[number]["id"];

const POR_TANDA = 6;
const cifra = (n: number) => n.toLocaleString("en-US");

function Indicadores() {
  const { totalLecturas, noticias, opinion, totalSuscriptores, nuevosSuscriptores, anuncios } = useEdicion();
  const activos = ANUNCIOS.filter((a) => anuncios[a.id]);
  const indicadores = [
    { nombre: "Lecturas activas hoy", valor: cifra(totalLecturas), detalle: "Suma cada nota abierta" },
    { nombre: "Notas publicadas", valor: cifra(noticias.length + opinion.length), detalle: `${opinion.length} de opinión` },
    { nombre: "Suscriptores al boletín", valor: cifra(totalSuscriptores), detalle: nuevosSuscriptores.length ? `Más reciente: ${nuevosSuscriptores[0]}` : "Envío de lunes a viernes, 06:30" },
    { nombre: "Espacios publicitarios activos", valor: `${activos.length} de ${ANUNCIOS.length}`, detalle: `Q${cifra(activos.reduce((t, a) => t + a.tarifa, 0))} al mes` },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {indicadores.map((k) => (
        <div key={k.nombre} className="min-w-0 rounded-lg border border-zinc-200 bg-white p-4 sm:p-5">
          <dt className="text-xs font-semibold text-zinc-600 sm:text-sm">{k.nombre}</dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums sm:text-3xl">{k.valor}</dd>
          <dd className="mt-1 truncate text-xs tabular-nums text-zinc-500">{k.detalle}</dd>
        </div>
      ))}
    </dl>
  );
}

function Notas({ alAbrir }: { alAbrir: (id: string) => void }) {
  const { notas, portada, idsUrgentes, idsArchivadas, alternarUrgente, destacar, alternarArchivo } = useEdicion();
  const [filtro, setFiltro] = useState<Filtro>("publicadas");
  const [visibles, setVisibles] = useState(POR_TANDA);
  const noticias = recientes(notas.filter((n) => n.seccion !== "opinion"));
  const grupos: Record<Filtro, typeof noticias> = {
    publicadas: noticias.filter((n) => !idsArchivadas.includes(n.id)),
    urgentes: noticias.filter((n) => idsUrgentes.includes(n.id)),
    archivadas: noticias.filter((n) => idsArchivadas.includes(n.id)),
  };
  const lista = grupos[filtro];
  const principal = portada[0]?.id;

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6" aria-labelledby="sala-notas">
      <h2 id="sala-notas" className="text-2xl">Gestión de notas</h2>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar notas">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filtro === f.id}
            onClick={() => {
              setFiltro(f.id);
              setVisibles(POR_TANDA);
            }}
            className={`min-h-10 rounded-full border px-4 text-sm font-semibold ${filtro === f.id ? "border-zinc-950 bg-zinc-950 text-white" : "border-zinc-300 hover:border-zinc-950"}`}
          >
            {f.nombre} <span className="tabular-nums">({grupos[f.id].length})</span>
          </button>
        ))}
      </div>
      {lista.length === 0 && <p className="py-8 text-sm text-zinc-600">No hay notas en esta lista.</p>}
      <ul className="mt-2 divide-y divide-zinc-200">
        {lista.slice(0, visibles).map((n) => {
          const urgente = idsUrgentes.includes(n.id);
          const archivada = idsArchivadas.includes(n.id);
          return (
            <li key={n.id} className="py-4">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums text-zinc-600">
                <b className="text-red-600">{nombreSeccion(n.seccion)}</b>
                <time dateTime={momento(n).toISOString()}>{horaYFecha(momento(n))}</time>
                {n.id === principal && <span className="rounded-full bg-zinc-950 px-2 py-0.5 font-bold text-white">Nota principal</span>}
                {urgente && <span className="rounded-full bg-red-600 px-2 py-0.5 font-bold text-white">En cintillo</span>}
              </p>
              <button type="button" onClick={() => alAbrir(n.id)} className="mt-1 text-left font-[family-name:Newsreader] text-lg font-semibold leading-snug hover:underline">
                {n.titulo}
              </button>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {!archivada && (
                  <>
                    <button type="button" className="sala-accion" aria-pressed={urgente} onClick={() => alternarUrgente(n.id)}>
                      <Zap size={14} strokeWidth={1.75} aria-hidden /> Última Hora
                    </button>
                    <button type="button" className="sala-accion" disabled={n.id === principal} onClick={() => destacar(n.id)}>
                      <Star size={14} strokeWidth={1.75} aria-hidden /> {n.id === principal ? "Destacada" : "Destacar"}
                    </button>
                  </>
                )}
                <button type="button" className="sala-accion" onClick={() => alternarArchivo(n.id)}>
                  {archivada ? <ArchiveRestore size={14} strokeWidth={1.75} aria-hidden /> : <Archive size={14} strokeWidth={1.75} aria-hidden />}
                  {archivada ? "Restaurar" : "Archivar"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {lista.length > visibles && (
        <button type="button" onClick={() => setVisibles((v) => v + POR_TANDA)} className="mt-2 min-h-11 w-full rounded-md border border-zinc-300 text-sm font-bold hover:border-zinc-950">
          Mostrar más notas <span className="tabular-nums">({lista.length - visibles})</span>
        </button>
      )}
    </section>
  );
}

function Pauta() {
  const { anuncios, alternarAnuncio } = useEdicion();
  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6" aria-labelledby="sala-pauta">
      <h2 id="sala-pauta" className="text-2xl">Pauta publicitaria</h2>
      <ul className="mt-2 divide-y divide-zinc-200">
        {ANUNCIOS.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-4 py-3.5">
            <div className="min-w-0">
              <p className="text-sm font-bold">{a.anunciante}</p>
              <p className="text-xs tabular-nums text-zinc-600">{a.espacio}, Q{cifra(a.tarifa)} al mes</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={anuncios[a.id]}
              aria-label={`Banner de ${a.anunciante} en portada`}
              onClick={() => alternarAnuncio(a.id)}
              className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition ${anuncios[a.id] ? "justify-end bg-zinc-950" : "justify-start bg-zinc-300"}`}
            >
              <span className="block h-5 w-5 rounded-full bg-white" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Redaccion({ ahora, alVerPortada, alAbrir }: { ahora: Date; alVerPortada: () => void; alAbrir: (id: string) => void }) {
  const { restablecer } = useEdicion();
  return (
    <main className="sala min-h-[80vh] bg-zinc-100 pb-12">
      <div className="cc-ancho grid gap-6 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-950 pb-4">
          <div>
            <Logo className="text-base" />
            <h1 className="mt-2 text-3xl sm:text-4xl">Sala de Redacción</h1>
            <p className="text-sm text-zinc-600">{fechaLarga(ahora)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="sala-accion" onClick={() => document.getElementById("sala-titular")?.focus()}>
              <PenLine size={14} strokeWidth={1.75} aria-hidden /> Escribir nota
            </button>
            <button type="button" className="sala-accion" onClick={alVerPortada}>
              <Newspaper size={14} strokeWidth={1.75} aria-hidden /> Ver portada
            </button>
            <button type="button" className="sala-accion" onClick={restablecer}>
              <RotateCcw size={14} strokeWidth={1.75} aria-hidden /> Restablecer edición
            </button>
          </div>
        </div>
        <Indicadores />
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-5">
            <Publicador alVerPortada={alVerPortada} />
          </div>
          <div className="grid min-w-0 gap-6 xl:col-span-7">
            <Pauta />
            <Notas alAbrir={alAbrir} />
          </div>
        </div>
      </div>
    </main>
  );
}
