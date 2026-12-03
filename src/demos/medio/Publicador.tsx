import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { DIRECTORIO, NOTAS, SECCIONES, nombreSeccion, type SeccionId } from "./datos";
import { useEdicion, type Borrador } from "./edicion";

const SECCIONES_DE_NOTICIAS = SECCIONES.filter((s) => s.id !== "portada") as { id: SeccionId; nombre: string }[];
const VACIO: Borrador = { titulo: "", seccion: "nacionales", urgente: false, resumen: "", cuerpo: "", autor: DIRECTORIO[1][1] };

const fotosDe = (seccion: SeccionId) => NOTAS.filter((n) => n.seccion === seccion && n.foto).slice(0, 4).map((n) => n.foto!);

const REQUISITOS = [
  { campo: "titulo", minimo: 15, falla: "El titular necesita al menos 15 caracteres." },
  { campo: "resumen", minimo: 30, falla: "El resumen necesita al menos 30 caracteres." },
  { campo: "cuerpo", minimo: 80, falla: "El cuerpo de la nota necesita al menos 80 caracteres." },
] as const;

export default function Publicador({ alVerPortada }: { alVerPortada: () => void }) {
  const { publicar } = useEdicion();
  const [borrador, setBorrador] = useState(VACIO);
  const [foto, setFoto] = useState(0);
  const [intentado, setIntentado] = useState(false);
  const [publicado, setPublicado] = useState("");
  const fotos = fotosDe(borrador.seccion);
  const fallas = REQUISITOS.filter((r) => borrador[r.campo].trim().length < r.minimo);
  const fallaDe = (campo: (typeof REQUISITOS)[number]["campo"]) => (intentado ? fallas.find((f) => f.campo === campo)?.falla : undefined);

  const cambiar = (cambios: Partial<Borrador>) => {
    setBorrador((b) => ({ ...b, ...cambios }));
    setPublicado("");
  };

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIntentado(true);
    if (fallas.length) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${fallas[0].campo}"]`)?.focus();
      return;
    }
    publicar({ ...borrador, foto: fotos[foto] });
    setPublicado(borrador.titulo.trim());
    setBorrador({ ...VACIO, seccion: borrador.seccion, autor: borrador.autor });
    setIntentado(false);
  };

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6" aria-labelledby="sala-publicador">
      <h2 id="sala-publicador" className="text-2xl">Publicador de noticias</h2>
      <form onSubmit={enviar} noValidate className="mt-5 grid gap-4">
        <label className="sala-campo">
          <span>Titular</span>
          <input id="sala-titular" name="titulo" value={borrador.titulo} maxLength={140} onChange={(e) => cambiar({ titulo: e.target.value })} placeholder="Qué pasó y dónde" aria-invalid={Boolean(fallaDe("titulo"))} />
          <small data-mal={Boolean(fallaDe("titulo"))}>{fallaDe("titulo") ?? <span className="tabular-nums">{borrador.titulo.length} de 140 caracteres</span>}</small>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="sala-campo">
            <span>Sección</span>
            <select
              value={borrador.seccion}
              onChange={(e) => {
                cambiar({ seccion: e.target.value as SeccionId });
                setFoto(0);
              }}
            >
              {SECCIONES_DE_NOTICIAS.map((s) => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </label>
          <label className="sala-campo">
            <span>Firma</span>
            <select value={borrador.autor} onChange={(e) => cambiar({ autor: e.target.value })}>
              {DIRECTORIO.map(([cargo, nombre]) => (
                <option key={nombre} value={nombre}>{nombre}, {cargo}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-zinc-300 px-4 py-3">
          <input type="checkbox" className="h-5 w-5 accent-red-600" checked={borrador.urgente} onChange={(e) => cambiar({ urgente: e.target.checked })} />
          <span className="min-w-0 text-sm">
            <b className="block">Última Hora</b>
            <span className="text-zinc-600">Aparece en el cintillo rojo de la portada</span>
          </span>
        </label>
        <label className="sala-campo">
          <span>Resumen</span>
          <textarea name="resumen" rows={2} value={borrador.resumen} onChange={(e) => cambiar({ resumen: e.target.value })} placeholder="Dos líneas que se leen debajo del titular" aria-invalid={Boolean(fallaDe("resumen"))} />
          {fallaDe("resumen") && <small data-mal="true">{fallaDe("resumen")}</small>}
        </label>
        <label className="sala-campo">
          <span>Cuerpo de la nota</span>
          <textarea name="cuerpo" rows={6} value={borrador.cuerpo} onChange={(e) => cambiar({ cuerpo: e.target.value })} placeholder="Escriba la nota completa. Cada salto de línea abre un párrafo." aria-invalid={Boolean(fallaDe("cuerpo"))} />
          {fallaDe("cuerpo") && <small data-mal="true">{fallaDe("cuerpo")}</small>}
        </label>
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-sm font-bold">Foto de {nombreSeccion(borrador.seccion)}</legend>
          <div className="grid grid-cols-5 gap-2">
            {fotos.map((f, i) => (
              <button key={f.id} type="button" onClick={() => setFoto(i)} aria-pressed={foto === i} aria-label={f.alt} className={`aspect-square overflow-hidden rounded-md border-2 bg-zinc-200 ${foto === i ? "border-zinc-950" : "border-transparent opacity-70"}`}>
                <img src={`https://images.unsplash.com/${f.id}?auto=format&fit=crop&w=160&h=160&q=60`} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
            <button type="button" onClick={() => setFoto(-1)} aria-pressed={foto === -1} className={`aspect-square rounded-md border-2 text-[0.72rem] font-bold ${foto === -1 ? "border-zinc-950" : "border-zinc-200 text-zinc-600"}`}>
              Sin foto
            </button>
          </div>
        </fieldset>
        <button type="submit" className="cc-boton">
          <Send size={16} strokeWidth={1.75} aria-hidden /> Publicar en portada
        </button>
      </form>
      <div role="status">
        {publicado && (
          <div className="mt-4 rounded-md border border-green-700 bg-green-50 p-4 text-sm">
            <p><b>Publicada en portada:</b> {publicado}</p>
            <button type="button" onClick={alVerPortada} className="mt-2 font-bold underline underline-offset-4">Ver en la Edición del Día</button>
          </div>
        )}
      </div>
    </section>
  );
}
