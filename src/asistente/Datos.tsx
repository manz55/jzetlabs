import { useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";

export type Dato = { id: string; texto: string; fecha: string };

export const nuevoDato = (texto: string): Dato => ({ id: crypto.randomUUID(), texto, fecha: new Date().toLocaleDateString("es-GT") });

export default function Datos({ datos, alCambiar }: { datos: Dato[]; alCambiar: (datos: Dato[]) => void }) {
  const [texto, setTexto] = useState("");

  return (
    <section className="panel">
      <h2>Datos importantes</h2>
      <p className="nota">Se guardan solo en este iPad y no se envían a la inteligencia artificial.</p>
      <form
        className="tarjeta"
        onSubmit={(e) => {
          e.preventDefault();
          alCambiar([nuevoDato(texto.trim()), ...datos]);
          setTexto("");
        }}
      >
        <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Teléfono de un cliente, un pendiente, una idea" />
        <button type="submit" className="principal" disabled={!texto.trim()}><Plus size={18} /> Guardar</button>
      </form>
      {!datos.length && <p className="vacio">También puedes guardar aquí cualquier respuesta del chat.</p>}
      {datos.map((d) => (
        <article key={d.id} className="tarjeta">
          <p>{d.texto}</p>
          <footer>
            <small>{d.fecha}</small>
            <button type="button" aria-label="Copiar" onClick={() => void navigator.clipboard.writeText(d.texto)}><Copy size={16} /></button>
            <button type="button" aria-label="Borrar" onClick={() => confirm("¿Borrar este dato?") && alCambiar(datos.filter((x) => x.id !== d.id))}><Trash2 size={16} /></button>
          </footer>
        </article>
      ))}
    </section>
  );
}
