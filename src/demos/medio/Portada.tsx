import type { ReactNode } from "react";
import { Foto, Meta, Tarjeta, Titular } from "./Piezas";
import Anuncio from "./Anuncio";
import { SECCIONES, hace, horaYFecha, iniciales, momento, recientes, type Nota, type SeccionId, type Vista } from "./datos";
import { useEdicion } from "./edicion";

type Comunes = { alAbrir: (id: string) => void };

const BLOQUES: SeccionId[] = ["economia", "tecnologia", "deportes"];

function Recientes({ notas, titulo, alAbrir, children }: Comunes & { notas: Nota[]; titulo: string; children?: ReactNode }) {
  return (
    <aside className="cc-ultima" aria-label={titulo}>
      <div className="cc-rotulo">
        <h2>{titulo}</h2>
        <span className="cc-envivo">En vivo</span>
      </div>
      <ol>
        {notas.map((n) => {
          const cuando = momento(n);
          return (
            <li key={n.id} data-entra>
              <p className="cc-marca">
                <time dateTime={cuando.toISOString()}>{horaYFecha(cuando)}</time>
                <span>{hace(n.minutos)}</span>
              </p>
              <Titular nota={n} alAbrir={alAbrir} />
            </li>
          );
        })}
      </ol>
      {children}
    </aside>
  );
}

function Principal({ nota, alAbrir, deSeccion = false, urgente }: Comunes & { nota: Nota; deSeccion?: boolean; urgente?: boolean }) {
  const { idsUrgentes } = useEdicion();
  return (
    <article className="cc-principal" data-entra>
      <Foto nota={nota} ancho={deSeccion ? 1200 : 1280} alto={deSeccion ? 675 : 640} tamanos="(min-width: 1024px) 48rem, 100vw" primera decorativa={false} />
      <p className="cc-antetitulo cc-antetitulo-principal">{(urgente ?? idsUrgentes.includes(nota.id)) ? "Última Hora" : nota.antetitulo === "Última Hora" ? "Recién publicado" : nota.antetitulo}</p>
      <Titular nota={nota} alAbrir={alAbrir} nivel="h2" />
      <p className="cc-bajada">{nota.bajada}</p>
      <Meta nota={nota} />
    </article>
  );
}

function Opinion({ alAbrir }: Comunes) {
  const { opinion } = useEdicion();
  return (
    <aside className="cc-opinion" aria-labelledby="cc-opinion-titulo" data-entra>
      <div className="cc-rotulo">
        <h2 id="cc-opinion-titulo">Opinión y análisis</h2>
      </div>
      <ul>
        {opinion.map((n) => (
          <li key={n.id}>
            <span className="cc-iniciales" aria-hidden>
              {iniciales(n.autor)}
            </span>
            <div>
              <p className="cc-firma">{n.autor}</p>
              <Titular nota={n} alAbrir={alAbrir} />
              <p className="cc-cargo">{n.cargo}</p>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function SinNotas() {
  return <p className="cc-ancho cc-vacio">No hay notas publicadas en este momento.</p>;
}

export function Portada({ alAbrir }: Comunes) {
  const { portada, noticias } = useEdicion();
  const [principal, ...siguientes] = portada;
  if (!principal) return <SinNotas />;
  const secundarias = siguientes.slice(0, 3);
  const enPortada = new Set([principal, ...secundarias].map((n) => n.id));
  const ultimas = recientes(noticias.filter((n) => !enPortada.has(n.id))).slice(0, 5);
  return (
    <div className="cc-ancho">
      <h1 className="sr-only">Crónica Central: edición del día</h1>
      <Anuncio id="superior" />
      <div className="cc-grilla cc-grilla-alta">
        <Principal nota={principal} alAbrir={alAbrir} />
        <Recientes notas={ultimas} titulo="Lo más reciente" alAbrir={alAbrir}>
          <Anuncio id="lateral" />
        </Recientes>
      </div>
      <div className="cc-grilla cc-grilla-baja">
        <div className="cc-secundarias">
          {secundarias.map((n) => (
            <Tarjeta key={n.id} nota={n} alAbrir={alAbrir} />
          ))}
        </div>
        <Opinion alAbrir={alAbrir} />
      </div>
    </div>
  );
}

export function PortadaBaja({ alAbrir, alElegir }: Comunes & { alElegir: (v: Vista) => void }) {
  const { portada, noticias } = useEdicion();
  const enPortada = new Set(portada.slice(0, 4).map((n) => n.id));
  const deSeccion = (id: SeccionId) => recientes(noticias.filter((n) => n.seccion === id && !enPortada.has(n.id)));
  const verSeccion = (id: SeccionId) => (
    <button type="button" className="cc-ver" onClick={() => alElegir(id)}>
      Ver sección
    </button>
  );
  return (
    <>
      <div className="cc-ancho">
        <Anuncio id="intermedio" />
      </div>
      <div className="cc-ancho cc-bloques">
        {BLOQUES.map((id) => {
          const [primera, ...resto] = deSeccion(id).slice(0, 3);
          const nombre = SECCIONES.find((s) => s.id === id)!.nombre;
          if (!primera) return null;
          return (
            <section key={id} aria-label={nombre}>
              <div className="cc-rotulo">
                <h2>{nombre}</h2>
                {verSeccion(id)}
              </div>
              <article className="cc-bloque-primera" data-entra>
                <Foto nota={primera} ancho={600} alto={338} tamanos="(min-width: 768px) 24rem, 100vw" />
                <Titular nota={primera} alAbrir={alAbrir} />
                <Meta nota={primera} conAutor={false} />
              </article>
              <ul>
                {resto.map((n) => (
                  <li key={n.id} data-entra>
                    <Titular nota={n} alAbrir={alAbrir} />
                    <Meta nota={n} conAutor={false} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="cc-ancho cc-mas">
        <div className="cc-rotulo">
          <h2>Más de Nacional</h2>
          {verSeccion("nacionales")}
        </div>
        <div className="cc-rejilla">
          {deSeccion("nacionales")
            .slice(0, 4)
            .map((n) => (
              <Tarjeta key={n.id} nota={n} alAbrir={alAbrir} />
            ))}
        </div>
      </div>
    </>
  );
}

export function Seccion({ id, alAbrir }: Comunes & { id: SeccionId }) {
  const { noticias, idsUrgentes } = useEdicion();
  const seccion = SECCIONES.find((s) => s.id === id)!;
  const [primera, ...resto] = recientes(noticias.filter((n) => n.seccion === id));
  const deOtras = recientes(noticias.filter((n) => n.seccion !== id)).slice(0, 5);
  return (
    <div className="cc-ancho">
      <div className="cc-seccion-titulo" data-entra>
        <h1>{seccion.nombre}</h1>
        <p>{seccion.lema}</p>
      </div>
      {primera ? (
        <div className="cc-grilla cc-grilla-alta">
          <div>
            <Principal nota={primera} alAbrir={alAbrir} deSeccion urgente={idsUrgentes.includes(primera.id)} />
            <div className="cc-rejilla cc-rejilla-seccion">
              {resto.map((n) => (
                <Tarjeta key={n.id} nota={n} alAbrir={alAbrir} />
              ))}
            </div>
          </div>
          <Recientes notas={deOtras} titulo="En otras secciones" alAbrir={alAbrir} />
        </div>
      ) : (
        <SinNotas />
      )}
    </div>
  );
}

export function Esqueleto() {
  return (
    <div className="cc-ancho cc-esqueleto" role="status">
      <span className="sr-only">Cargando las noticias</span>
      <div className="cc-grilla cc-grilla-alta" aria-hidden>
        <div>
          <i className="cc-hueso" style={{ aspectRatio: "16 / 9" }} />
          <i className="cc-hueso" style={{ height: 12, width: "22%", marginTop: 18 }} />
          <i className="cc-hueso" style={{ height: 30, width: "94%", marginTop: 14 }} />
          <i className="cc-hueso" style={{ height: 30, width: "68%", marginTop: 10 }} />
          <i className="cc-hueso" style={{ height: 14, width: "88%", marginTop: 18 }} />
          <i className="cc-hueso" style={{ height: 14, width: "56%", marginTop: 8 }} />
        </div>
        <div className="cc-esqueleto-lista">
          {[0, 1, 2, 3, 4].map((n) => (
            <div key={n}>
              <i className="cc-hueso" style={{ height: 10, width: "34%" }} />
              <i className="cc-hueso" style={{ height: 17, width: "96%", marginTop: 10 }} />
              <i className="cc-hueso" style={{ height: 17, width: "62%", marginTop: 7 }} />
            </div>
          ))}
        </div>
      </div>
      <div className="cc-rejilla cc-esqueleto-rejilla" aria-hidden>
        {[0, 1, 2].map((n) => (
          <div key={n}>
            <i className="cc-hueso" style={{ aspectRatio: "3 / 2" }} />
            <i className="cc-hueso" style={{ height: 18, width: "92%", marginTop: 12 }} />
            <i className="cc-hueso" style={{ height: 18, width: "60%", marginTop: 8 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
