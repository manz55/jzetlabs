import { useEffect, useRef, useState } from "react";
import { Copy, ImagePlus, Send, Trash2, X } from "lucide-react";
import { preguntar, prepararFoto, type Foto, type Mensaje } from "./gemini";
import { useGuardado } from "./guardado";

const fuenteDeFoto = (foto: Foto) => `data:${foto.tipo};base64,${foto.datos}`;

const sugeridas = [
  "Cotízame una página para una barbería",
  "Ayúdame a responderle a un cliente que dice que está caro",
  "Dame 3 ideas para conseguir clientes esta semana",
];

const sinMarcas = (texto: string) => texto.replace(/^#{1,6}\s+(.*)$/gm, "**$1**").replace(/^(\s*)[*-]\s+/gm, "$1• ");

function Copiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      className="copiar"
      onClick={async () => {
        await navigator.clipboard.writeText(texto.replaceAll("**", ""));
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
      }}
    >
      <Copy size={15} /> {copiado ? "Copiado" : "Copiar"}
    </button>
  );
}

function Texto({ children }: { children: string }) {
  return (
    <p className="mensaje-texto">
      {sinMarcas(children).split(/\*\*(.+?)\*\*/g).map((parte, i) => (i % 2 ? <strong key={i}>{parte}</strong> : parte))}
    </p>
  );
}

type Props = { clave: string; modelos: string[]; propias: string };

export default function Chat({ clave, modelos, propias }: Props) {
  const [mensajes, setMensajes] = useGuardado<Mensaje[]>("asistente.chat.v1", []);
  const [borrador, setBorrador] = useState("");
  const [foto, setFoto] = useState<Foto>();
  const [buscar, setBuscar] = useGuardado("asistente.buscar.v1", false);
  const [aFondo, setAFondo] = useGuardado("asistente.afondo.v1", false);
  const [esperando, setEsperando] = useState(false);
  const [error, setError] = useState("");
  const [parcial, setParcial] = useState("");
  const final = useRef<HTMLDivElement>(null);

  useEffect(() => {
    final.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, esperando, parcial]);

  async function enviar() {
    const texto = borrador.trim() || (foto ? "¿Qué hay en esta foto?" : "");
    if (!texto || esperando) return;
    const historial: Mensaje[] = [...mensajes, { autor: "yo", texto, foto }];
    setMensajes(historial);
    setBorrador("");
    setFoto(undefined);
    setError("");
    setEsperando(true);
    try {
      const respuesta = await preguntar({ clave, modelos, historial, buscar, aFondo, propias, alEscribir: setParcial });
      setMensajes([...historial, respuesta]);
    } catch (fallo) {
      setMensajes(mensajes);
      setBorrador(texto);
      setFoto(foto);
      setError(fallo instanceof Error ? fallo.message : "No se pudo enviar.");
    } finally {
      setEsperando(false);
      setParcial("");
    }
  }

  async function elegirFoto(archivo?: File) {
    if (!archivo) return;
    setError("");
    try {
      setFoto(await prepararFoto(archivo));
    } catch {
      setError("No pude abrir esa foto.");
    }
  }

  return (
    <section className="chat">
      <div className="hilo">
        {mensajes.length === 0 && (
          <div className="vacio">
            <p>Pregunta lo que quieras, o adjunta la foto de un problema, un producto o un documento.</p>
            <div className="sugeridas">
              {sugeridas.map((s) => (
                <button key={s} type="button" onClick={() => setBorrador(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}
        {mensajes.map((m, i) => (
          <article key={i} className={`mensaje ${m.autor}`}>
            {m.foto && <img src={fuenteDeFoto(m.foto)} alt="Foto adjunta" />}
            <Texto>{m.texto}</Texto>
            {!!m.fuentes?.length && (
              <ul className="fuentes">
                {m.fuentes.map((f) => (
                  <li key={f.url}>
                    <a href={f.url} target="_blank" rel="noreferrer">{f.titulo}</a>
                  </li>
                ))}
              </ul>
            )}
            {m.sugerencias && (
              <iframe className="sugerencias" title="Búsquedas de Google" sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={`<base target="_blank">${m.sugerencias}`} />
            )}
            {m.autor === "ia" && (
              <small>
                {m.conInternet ? "Con búsqueda en internet" : "Sin búsqueda en internet, puede estar desactualizado"}, {m.modelo}
              </small>
            )}
            {m.autor === "ia" && <Copiar texto={m.texto} />}
          </article>
        ))}
        {esperando &&
          (parcial ? (
            <article className="mensaje ia">
              <Texto>{parcial}</Texto>
            </article>
          ) : (
            <p className="vacio">Pensando…</p>
          ))}
        <div ref={final} />
      </div>

      <form
        className="redactar"
        onSubmit={(e) => {
          e.preventDefault();
          void enviar();
        }}
      >
        {error && <p className="error" role="alert">{error}</p>}
        {foto && (
          <div className="adjunto">
            <img src={fuenteDeFoto(foto)} alt="Foto por enviar" />
            <button type="button" aria-label="Quitar foto" onClick={() => setFoto(undefined)}><X size={18} /></button>
          </div>
        )}
        <div className="opciones">
          <label>
            <input type="checkbox" checked={buscar} onChange={(e) => setBuscar(e.target.checked)} />
            Buscar en internet
          </label>
          <label>
            <input type="checkbox" checked={aFondo} onChange={(e) => setAFondo(e.target.checked)} />
            Pensar a fondo
          </label>
          <button type="button" onClick={() => confirm("¿Borrar toda la conversación?") && setMensajes([])} disabled={esperando || !mensajes.length}>
            <Trash2 size={16} /> Borrar
          </button>
        </div>
        <div className="entrada">
          <label className="boton-foto" aria-label="Adjuntar foto">
            <ImagePlus size={22} />
            <input type="file" accept="image/*" hidden onChange={(e) => { void elegirFoto(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          <textarea rows={2} value={borrador} onChange={(e) => setBorrador(e.target.value)} placeholder="Escribe tu pregunta"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void enviar();
              }
            }}
          />
          <button type="submit" className="principal" aria-label="Enviar" disabled={esperando || (!borrador.trim() && !foto)}>
            <Send size={20} />
          </button>
        </div>
      </form>
    </section>
  );
}
