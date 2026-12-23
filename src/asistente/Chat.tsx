import { useEffect, useRef, useState } from "react";
import { Camera, Copy, FileText, ImagePlus, Lightbulb, MessageSquareReply, MessagesSquare, Plus, Send, Trash2, X } from "lucide-react";
import { necesitaInternet, preguntar, prepararFoto, type Foto, type Mensaje } from "./gemini";
import { useGuardado } from "./guardado";
import { tituloDe, useChats } from "./chats";
import Mascota from "./Mascota";

const fuenteDeFoto = (foto: Foto) => `data:${foto.tipo};base64,${foto.datos}`;

const sugeridas = [
  { titulo: "Cotizar", texto: "Cotízame una página para una barbería", Icono: FileText },
  { titulo: "Responder a un cliente", texto: "Ayúdame a responderle a un cliente que dice que está caro", Icono: MessageSquareReply },
  { titulo: "Conseguir clientes", texto: "Dame 3 ideas para conseguir clientes esta semana", Icono: Lightbulb },
  { titulo: "Resolver con foto", texto: "Resuelve lo que aparece en esta foto", Icono: Camera },
];

function saludo() {
  const hora = new Date().getHours();
  if (hora < 12) return "Buenos días";
  return hora < 19 ? "Buenas tardes" : "Buenas noches";
}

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
  const { lista, actual, guardarMensajes, abrir, crear, borrar } = useChats();
  const mensajes = actual.mensajes;
  const historialDeChats = useRef<HTMLDialogElement>(null);
  const [borrador, setBorrador] = useState("");
  const [foto, setFoto] = useState<Foto>();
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
    guardarMensajes(historial);
    setBorrador("");
    setFoto(undefined);
    setError("");
    setEsperando(true);
    try {
      const respuesta = await preguntar({ clave, modelos, historial, aFondo, propias, alEscribir: setParcial });
      guardarMensajes([...historial, respuesta]);
    } catch (fallo) {
      guardarMensajes(mensajes);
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
      <div className="chats-barra">
        <button type="button" onClick={() => historialDeChats.current?.showModal()} disabled={esperando}>
          <MessagesSquare size={18} strokeWidth={1.75} /> Mis chats
        </button>
        <button type="button" onClick={() => { crear(); setError(""); }} disabled={esperando || !mensajes.length}>
          <Plus size={18} strokeWidth={1.75} /> Chat nuevo
        </button>
      </div>

      <dialog ref={historialDeChats} className="chats-lista" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <header>
            <h2>Mis chats</h2>
            <button type="button" aria-label="Cerrar" onClick={() => historialDeChats.current?.close()}><X size={18} /></button>
          </header>
          <ul>
            {lista.map((c) => (
              <li key={c.id}>
                <button type="button" aria-current={c.id === actual.id} onClick={() => { abrir(c.id); setError(""); historialDeChats.current?.close(); }}>
                  {tituloDe(c)}
                </button>
                <button type="button" aria-label="Borrar chat" onClick={() => confirm("¿Borrar este chat?") && borrar(c.id)}>
                  <Trash2 size={18} strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </dialog>

      <div className="hilo">
        {mensajes.length === 0 && (
          <div className="bienvenida">
            <Mascota />
            <h1>{saludo()}</h1>
            <p>Soy Michu. Pregunta lo que quieras, o adjunta la foto de un problema, un producto o un documento.</p>
            <div className="sugeridas">
              {sugeridas.map(({ titulo, texto, Icono }) => (
                <button key={titulo} type="button" onClick={() => setBorrador(texto)}>
                  <Icono size={20} strokeWidth={1.75} />
                  <strong>{titulo}</strong>
                  <span>{texto}</span>
                </button>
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
                {m.conInternet === true && "Con búsqueda en internet, "}
                {m.conInternet === false && "No pude buscar en internet, puede estar desactualizado, "}
                {m.modelo}
              </small>
            )}
            {m.autor === "ia" && <Copiar texto={m.texto} />}
          </article>
        ))}
        {esperando &&
          (parcial ? (
            <article className="mensaje ia escribiendo">
              <Texto>{parcial}</Texto>
            </article>
          ) : (
            <div className="pensando" role="status" aria-label="Preparando la respuesta">
              <Mascota pensando />
              <span>
                {necesitaInternet(mensajes.at(-1)?.texto ?? "") ? "Buscando" : "Pensando"}
                <i /><i /><i />
              </span>
            </div>
          ))}
        {!esperando && mensajes.at(-1)?.autor === "ia" && <Mascota key={mensajes.length} />}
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
        <div className="redaccion">
          <textarea
            rows={2}
            value={borrador}
            onChange={(e) => setBorrador(e.target.value)}
            placeholder="Escribe tu pregunta"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void enviar();
              }
            }}
          />
          <div className="opciones">
            <label className="boton-foto" aria-label="Adjuntar foto">
              <ImagePlus size={20} strokeWidth={1.75} />
              <input type="file" accept="image/*" hidden onChange={(e) => { void elegirFoto(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            <label className="interruptor">
              <input type="checkbox" checked={aFondo} onChange={(e) => setAFondo(e.target.checked)} />
              Pensar a fondo
            </label>
            <button type="submit" className="principal" aria-label="Enviar" disabled={esperando || (!borrador.trim() && !foto)}>
              <Send size={20} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
