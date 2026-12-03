import { useState, type FormEvent } from "react";
import { Pin, PinOff, Trash2 } from "lucide-react";
import { fechaCorta, type TipoNota } from "./agenda";
import type { Controles } from "./estado";

const TIPOS: TipoNota[] = ["Clienta", "Conferencia", "Acuerdo"];

export default function Bitacora({ oficina, agregarNota, fijarNota, eliminarNota }: Controles) {
  const [filtro, setFiltro] = useState<TipoNota | "Todas">("Todas");
  const [tipo, setTipo] = useState<TipoNota>("Clienta");
  const [texto, setTexto] = useState("");
  const [porBorrar, setPorBorrar] = useState<string | null>(null);
  const notas = oficina.notas.filter((n) => filtro === "Todas" || n.tipo === filtro).sort((a, b) => Number(b.fijada) - Number(a.fijada));

  const guardar = (e: FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;
    agregarNota({ tipo, texto: texto.trim() });
    setTexto("");
    setFiltro("Todas");
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <form className="of-caja grid content-start gap-4 xl:col-span-4 xl:self-start" onSubmit={guardar}>
        <h2>Escribir nota</h2>
        <label className="cv-campo">Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoNota)}>
            {TIPOS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="cv-campo">Nota<textarea rows={6} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Acuerdo con una clienta, idea de conferencia…" /></label>
        <button type="submit" className="cv-boton" disabled={!texto.trim()}>Guardar nota</button>
      </form>
      <section className="min-w-0 xl:col-span-8">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar notas">
          {(["Todas", ...TIPOS] as const).map((t) => (
            <button key={t} type="button" className="of-pildora" aria-pressed={t === filtro} onClick={() => setFiltro(t)}>{t}</button>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {notas.map((n) => (
            <article key={n.id} className={`of-hoja ${n.fijada ? "of-fijada" : ""}`}>
              <p className="of-nota">{n.tipo}, {fechaCorta(n.fecha)}{n.fijada ? ", fijada" : ""}</p>
              <p className="of-texto">{n.texto}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <button type="button" className="cv-boton cv-boton-claro cv-boton-chico gap-1.5" onClick={() => fijarNota(n.id)}>{n.fijada ? <PinOff size={14} aria-hidden /> : <Pin size={14} aria-hidden />}{n.fijada ? "Soltar" : "Fijar"}</button>
                <button type="button" className="cv-boton cv-boton-claro cv-boton-chico gap-1.5" onClick={() => (porBorrar === n.id ? eliminarNota(n.id) : setPorBorrar(n.id))} onBlur={() => setPorBorrar(null)}><Trash2 size={14} aria-hidden />{porBorrar === n.id ? "Confirmar" : "Eliminar"}</button>
              </div>
            </article>
          ))}
        </div>
        {!notas.length && <p className="of-nota mt-4">Todavía no hay notas de este tipo.</p>}
      </section>
    </div>
  );
}
