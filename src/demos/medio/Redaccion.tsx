import { useState } from "react";
import { Archive, ArchiveRestore, Newspaper, PenLine, RotateCcw, Star, Zap } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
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
const TEMA = { tinta: "#09090b", linea: "#e4e4e7", radio: ".5rem" };
type ModuloSala = "publicar" | "notas" | "pauta";
const cifra = (n: number) => n.toLocaleString("en-US");

function Indicadores() {
  const { totalLecturas, noticias, opinion, totalSuscriptores, nuevosSuscriptores, anuncios } = useEdicion();
  const activos = ANUNCIOS.filter((a) => anuncios[a.id]);
  return (
    <Kpis
      tema={TEMA}
      items={[
        { etiqueta: "Lecturas activas hoy", valor: cifra(totalLecturas), nota: "suma cada nota abierta" },
        { etiqueta: "Notas publicadas", valor: cifra(noticias.length + opinion.length), nota: `${opinion.length} de opinión` },
        { etiqueta: "Suscriptores al boletín", valor: cifra(totalSuscriptores), nota: nuevosSuscriptores.length ? `Más reciente: ${nuevosSuscriptores[0]}` : "envío de lunes a viernes, 06:30" },
        { etiqueta: "Espacios publicitarios activos", valor: `${activos.length} de ${ANUNCIOS.length}`, nota: `Q${cifra(activos.reduce((t, a) => t + a.tarifa, 0))} al mes` },
      ]}
    />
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
  const [modulo, setModulo] = useState<ModuloSala>("publicar");

  function abrir(destino: ModuloSala) {
    setModulo(destino);
    mostrarModulos();
  }

  function escribir() {
    abrir("publicar");
    requestAnimationFrame(() => document.getElementById("sala-titular")?.focus({ preventScroll: true }));
  }
  return (
    <main className="sala min-h-[80vh] bg-zinc-100 pb-12">
      <div className="cc-ancho pt-6">
        <div className="mb-5 border-b border-zinc-950 pb-4">
          <Logo className="text-base" />
          <h1 className="mt-2 text-3xl sm:text-4xl">Sala de Redacción</h1>
          <p className="text-sm text-zinc-600">{fechaLarga(ahora)}</p>
        </div>
        <Indicadores />
        <Atajos
          tema={TEMA}
          items={[
            { texto: "Escribir nota", Icono: PenLine, alTocar: escribir },
            { texto: "Gestionar Última Hora", Icono: Zap, alTocar: () => abrir("notas") },
            { texto: "Ver portada", Icono: Newspaper, alTocar: alVerPortada },
            { texto: "Restablecer edición", Icono: RotateCcw, alTocar: restablecer },
          ]}
        />
        <Modulos
          tema={TEMA}
          actual={modulo}
          alCambiar={setModulo}
          items={[
            { id: "publicar", nombre: "Publicar nota" },
            { id: "notas", nombre: "Gestión de notas" },
            { id: "pauta", nombre: "Pauta publicitaria" },
          ]}
        />
        {modulo === "publicar" && (
          <div className="mx-auto max-w-3xl">
            <Publicador alVerPortada={alVerPortada} />
          </div>
        )}
        {modulo === "notas" && <Notas alAbrir={alAbrir} />}
        {modulo === "pauta" && <Pauta />}
      </div>
    </main>
  );
}
