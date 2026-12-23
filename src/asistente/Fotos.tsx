import { Download } from "lucide-react";
import type { Conversacion } from "./chats";

export default function Fotos({ chats, alAbrir }: { chats: Conversacion[]; alAbrir: (id: string) => void }) {
  const fotos = chats.flatMap((c) => c.mensajes.flatMap((m, i) => (m.foto?.datos ? [{ clave: `${c.id}-${i}`, chat: c.id, texto: m.texto, foto: m.foto }] : [])));

  return (
    <section className="panel">
      <h2>Mis fotos</h2>
      {!fotos.length && <p className="vacio">Las fotos que envíes en el chat aparecen aquí.</p>}
      <div className="galeria">
        {fotos.map(({ clave, chat, texto, foto }) => {
          const fuente = `data:${foto.tipo};base64,${foto.datos}`;
          return (
            <figure key={clave}>
              <button type="button" onClick={() => alAbrir(chat)}>
                <img src={fuente} alt={texto} />
              </button>
              <figcaption>
                <span>{texto}</span>
                <a href={fuente} download="foto.jpg" aria-label="Descargar"><Download size={18} /></a>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
