import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, UserRound } from "lucide-react";
import { RUBROS, type RubroId } from "./rubros";
import { Encabezado } from "./piezas";
import { RESORTE, SUAVE } from "./movimiento";

const DEMOS = RUBROS.flatMap(({ id, nombre, demos }) => demos.map((demo) => ({ ...demo, rubroId: id, rubro: nombre })));

type Filtro = RubroId | "todos";

const FILTROS: { id: Filtro; nombre: string; cuenta: number }[] = [
  { id: "todos", nombre: "Todos", cuenta: DEMOS.length },
  ...RUBROS.map(({ id, nombre, demos }) => ({ id, nombre, cuenta: demos.length })),
];

const DESTACADAS = RUBROS.map(({ demos }) => demos[0].href);

const DEMOS_EN_CELULAR = [...DEMOS].sort((a, b) => Number(DESTACADAS.includes(b.href)) - Number(DESTACADAS.includes(a.href)));

const CELULAR = "(max-width: 767px)";

function useEsCelular() {
  return useSyncExternalStore(
    (avisar) => {
      const consulta = window.matchMedia(CELULAR);
      consulta.addEventListener("change", avisar);
      return () => consulta.removeEventListener("change", avisar);
    },
    () => window.matchMedia(CELULAR).matches,
  );
}

const REACOMODO = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 } as const;

function AlturaFluida({ children }: { children: ReactNode }) {
  const contenido = useRef<HTMLDivElement>(null);
  const [altura, setAltura] = useState<number | "auto">("auto");

  useEffect(() => {
    const nodo = contenido.current;
    if (!nodo) return;
    const observador = new ResizeObserver(() => setAltura(nodo.offsetHeight));
    observador.observe(nodo);
    return () => observador.disconnect();
  }, []);

  return (
    <motion.div className="-mx-2 mt-4 overflow-hidden" initial={false} animate={{ height: altura }} transition={{ duration: 0.45, ease: SUAVE }}>
      <div ref={contenido} className="p-2">
        {children}
      </div>
    </motion.div>
  );
}

export function Pruebas() {
  const [activo, setActivo] = useState<Filtro>("todos");
  const [desplegado, setDesplegado] = useState(false);
  const filtros = useRef<HTMLDivElement>(null);
  const esCelular = useEsCelular();
  const recortable = esCelular && activo === "todos";
  const todas = esCelular ? DEMOS_EN_CELULAR : DEMOS;
  const delFiltro = activo === "todos" ? todas : DEMOS.filter(({ rubroId }) => rubroId === activo);
  const visibles = recortable && !desplegado ? delFiltro.slice(0, DESTACADAS.length) : delFiltro;

  function alternar() {
    if (desplegado) filtros.current?.scrollIntoView({ block: "start" });
    setDesplegado(!desplegado);
  }

  return (
    <section id="pruebas" className="border-b border-slate-200" aria-labelledby="pruebas-titulo">
      <div className="jz-ancho py-16 sm:py-24">
        <Encabezado id="pruebas-titulo" antetitulo={`${DEMOS.length} demos por rubro`} titulo="Pruébelo como su cliente y como dueño">
          Vea todas o filtre por su tipo de negocio. En cada demo puede pedir o agendar desde la vista del cliente y ver cómo le llega en el panel del dueño.
        </Encabezado>

        <div ref={filtros} role="group" aria-label="Rubro de negocio" className="mt-8 flex scroll-mt-24 flex-wrap gap-2">
          {FILTROS.map(({ id, nombre, cuenta }) => {
            const elegido = id === activo;
            return (
              <motion.button
                key={id}
                type="button"
                aria-pressed={elegido}
                onClick={() => setActivo(id)}
                whileTap={{ scale: 0.96 }}
                className={`relative inline-flex min-h-11 items-center rounded-full border px-4 text-[0.88rem] font-bold transition-colors duration-300 ${elegido ? "border-transparent text-white" : "border-slate-200 text-slate-600 hover:border-[#09090B] hover:text-[#09090B]"}`}
              >
                {elegido && <motion.span layoutId="filtro-rubro" aria-hidden className="absolute -inset-px rounded-full bg-[#09090B]" transition={RESORTE} />}
                <span className="relative inline-flex items-center gap-2">
                  {nombre}
                  <span className={`text-[0.76rem] tabular-nums ${elegido ? "text-slate-300" : "text-slate-400"}`}>{cuenta}</span>
                </span>
              </motion.button>
            );
          })}
        </div>

        <AlturaFluida>
          <ul className="relative grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visibles.map(({ nombre, href, panel, resuelve, rubro }) => (
                <motion.li
                  key={href}
                  layout="position"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18, ease: SUAVE } }}
                  transition={{ layout: REACOMODO, duration: 0.35, ease: SUAVE }}
                  className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-[border-color,box-shadow,translate] duration-300 ease-out hover:border-slate-300 hover:shadow-[0_14px_32px_-18px_rgba(9,9,11,0.28)] motion-safe:hover:-translate-y-0.5 sm:p-6"
                >
                  <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-slate-500">{rubro}</p>
                  <h3 className="mt-2 text-[1.15rem] font-extrabold text-[#09090B]">{nombre}</h3>
                  <p className="mt-2 flex-1 text-[0.94rem] font-medium tabular-nums text-slate-600">{resuelve}</p>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <a href={href} aria-label={`${nombre}: vista del cliente`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 px-2 text-center text-[0.8rem] min-[420px]:px-3 min-[420px]:text-[0.84rem] font-bold text-[#09090B] transition-colors duration-200 hover:border-[#09090B]">
                      <UserRound size={16} aria-hidden className="hidden shrink-0 min-[420px]:block" /> Vista del cliente
                    </a>
                    <a href={`${href}${panel}`} aria-label={`${nombre}: panel del dueño`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#09090B] px-2 text-center text-[0.8rem] min-[420px]:px-3 min-[420px]:text-[0.84rem] font-bold text-white transition-colors duration-200 hover:bg-[#1D4ED8]">
                      <LayoutDashboard size={16} aria-hidden className="hidden shrink-0 min-[420px]:block" /> Panel del dueño
                    </a>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </AlturaFluida>

        {recortable && (
          <motion.button
            type="button"
            aria-expanded={desplegado}
            onClick={alternar}
            whileTap={{ scale: 0.97 }}
            className="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-[#09090B] px-4 text-[0.9rem] font-bold tabular-nums text-[#09090B]"
          >
            {desplegado ? "Ver menos" : `Ver todas (${DEMOS.length})`}
          </motion.button>
        )}
      </div>
    </section>
  );
}
