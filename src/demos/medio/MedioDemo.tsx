import { useEffect, useRef, useState } from "react";
import { BandaDemos, CierreJzet } from "../comun";
import { sinMovimiento, useDemora, useEscalonado } from "./animar";
import Anuncio from "./Anuncio";
import Boletin from "./Boletin";
import Buscador from "./Buscador";
import Cabecera from "./Cabecera";
import Cintillo from "./Cintillo";
import { SECCIONES, TAMANOS, type Vista } from "./datos";
import { ContextoEdicion, useSalaDeRedaccion } from "./edicion";
import { ESTILOS, LETRAS } from "./estilos";
import Lector from "./Lector";
import Pie from "./Pie";
import { Esqueleto, Portada, PortadaBaja, Seccion } from "./Portada";
import Redaccion from "./Redaccion";
import Selector, { type Espacio } from "./Selector";

const LETRA_GUARDADA = "jz-medio-letra";
const HASH_REDACCION = "#redaccion";

const notaDeHash = () => (location.hash.startsWith("#nota/") ? location.hash.slice(6) : null);
const espacioDeHash = (): Espacio => (location.hash === HASH_REDACCION ? "redaccion" : "edicion");
const vistaDeHash = (): Vista | null => {
  if (location.hash.startsWith("#nota/") || location.hash === HASH_REDACCION) return null;
  return SECCIONES.find((s) => `#${s.id}` === location.hash)?.id ?? "portada";
};

function pasoGuardado() {
  try {
    const g = localStorage.getItem(LETRA_GUARDADA);
    const n = g === null ? 1 : Number(g);
    return Number.isInteger(n) && n >= 0 && n < TAMANOS.length ? n : 1;
  } catch {
    return 1;
  }
}

export default function MedioDemo() {
  const edicion = useSalaDeRedaccion();
  const [abierto] = useState(() => new Date());
  const [espacio, setEspacio] = useState(espacioDeHash);
  const [vista, setVista] = useState<Vista>(() => vistaDeHash() ?? "portada");
  const [notaId, setNotaId] = useState(notaDeHash);
  const [paso, setPaso] = useState(pasoGuardado);
  const [buscando, setBuscando] = useState(false);
  const principal = useRef<HTMLElement>(null);
  const cerrando = useRef(false);
  const [lista, cargando] = useDemora(vista, 300);
  const enEdicion = espacio === "edicion";
  useEscalonado(principal, `${espacio}-${lista}`, !cargando && enEdicion);

  useEffect(() => {
    if (document.querySelector(`link[href="${LETRAS}"]`)) return;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = LETRAS;
    document.head.appendChild(l);
  }, []);

  useEffect(() => {
    const leer = () => {
      cerrando.current = false;
      setNotaId(notaDeHash());
      if (notaDeHash()) return;
      setEspacio(espacioDeHash());
      const v = vistaDeHash();
      if (v) setVista(v);
    };
    addEventListener("popstate", leer);
    addEventListener("hashchange", leer);
    return () => {
      removeEventListener("popstate", leer);
      removeEventListener("hashchange", leer);
    };
  }, []);

  const alInicio = () => {
    const el = principal.current;
    if (!el) return;
    const fija = (document.querySelector(".cc-franja")?.clientHeight ?? 0) + (document.querySelector(".cc-nav")?.clientHeight ?? 0);
    const destino = el.getBoundingClientRect().top + scrollY - fija - 2;
    if (scrollY > destino) scrollTo({ top: destino, behavior: "instant" });
  };

  const direccionDe = (v: Vista) => (v === "portada" ? location.pathname : `#${v}`);

  const elegir = (v: Vista) => {
    if (v !== vista) {
      history.pushState(null, "", direccionDe(v));
      setVista(v);
    }
    alInicio();
  };

  const irA = (destino: Espacio) => {
    if (destino === espacio) return;
    history.pushState(null, "", destino === "redaccion" ? HASH_REDACCION : location.pathname);
    setEspacio(destino);
    setVista("portada");
    scrollTo({ top: 0, behavior: "instant" });
  };

  const abrir = (id: string) => {
    const leyendo = location.hash.startsWith("#nota/");
    history[leyendo ? "replaceState" : "pushState"](leyendo ? history.state : { cc: true }, "", `#nota/${id}`);
    setNotaId(id);
    edicion.contarLectura();
  };

  const cerrar = () => {
    if (cerrando.current || !location.hash.startsWith("#nota/")) return;
    if (history.state?.cc) {
      cerrando.current = true;
      history.back();
      return;
    }
    history.replaceState(null, "", direccionDe(vista));
    setNotaId(null);
  };

  const cambiarPaso = (p: number) => {
    const n = Math.max(0, Math.min(TAMANOS.length - 1, p));
    setPaso(n);
    try {
      localStorage.setItem(LETRA_GUARDADA, String(n));
    } catch {
      return;
    }
  };

  const irAlBoletin = () => {
    document.getElementById("boletin")?.scrollIntoView({ behavior: sinMovimiento() ? "instant" : "smooth", block: "start" });
    document.getElementById("cc-correo")?.focus({ preventScroll: true });
  };

  const nota = edicion.porId(notaId);
  useEffect(() => {
    const seccion = SECCIONES.find((s) => s.id === vista)!;
    if (nota) document.title = `${nota.titulo}, Crónica Central`;
    else if (!enEdicion) document.title = "Sala de Redacción, Crónica Central";
    else document.title = vista === "portada" ? "Crónica Central | Demo de Jzet Labs" : `${seccion.nombre}, Crónica Central`;
  }, [nota, vista, enEdicion]);

  return (
    <ContextoEdicion value={edicion}>
      <div className="cronica">
        <style>{ESTILOS}</style>
        <BandaDemos />
        <Selector actual={espacio} contadores={{ edicion: edicion.activas.length, redaccion: edicion.urgentes.length }} ir={irA} />

        {enEdicion ? (
          <>
            <Cintillo alAbrir={abrir} />
            <Cabecera vista={vista} ahora={abierto} alElegir={elegir} alBuscar={() => setBuscando(true)} alBoletin={irAlBoletin} />
            <main ref={principal} aria-busy={cargando}>
              <div className="cc-contenido">
                {cargando ? <Esqueleto /> : lista === "portada" ? <Portada alAbrir={abrir} /> : <Seccion id={lista} alAbrir={abrir} />}
              </div>
              <div className="cc-ancho pb-6 empty:hidden">
                <Anuncio id="boletin" />
              </div>
              <Boletin />
              {!cargando && lista === "portada" && <PortadaBaja alAbrir={abrir} alElegir={elegir} />}
            </main>
            <CierreJzet demo="diario digital" />
            <Pie ahora={abierto} alElegir={elegir} alBoletin={irAlBoletin} />
          </>
        ) : (
          <Redaccion ahora={abierto} alVerPortada={() => irA("edicion")} alAbrir={abrir} />
        )}

        <Buscador abierto={buscando} alCerrar={() => setBuscando(false)} alAbrir={abrir} />
        <Lector nota={nota} paso={paso} alCambiarPaso={cambiarPaso} alCerrar={cerrar} alAbrir={abrir} />
      </div>
    </ContextoEdicion>
  );
}
