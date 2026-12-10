import { useState } from "react";
import { Check } from "lucide-react";
import { SET_AROMAS, SET_ML, SET_PRECIO, precioDe, q } from "./datos";
import type { Controles } from "./estado";

export default function Armador({ b, alAgregar }: { b: Controles; alAgregar: () => void }) {
  const [elegidos, setElegidos] = useState<string[]>([]);
  const perfumes = b.productos.filter((p) => p.tipo === "perfume" && !p.oculto);
  const seleccion = elegidos.map((id) => perfumes.find((p) => p.id === id)).filter((p) => !!p);
  const completo = seleccion.length === SET_AROMAS;
  const suelto = seleccion.reduce((s, p) => s + precioDe(p, SET_ML), 0);

  const alternar = (id: string) =>
    setElegidos((e) => (e.includes(id) ? e.filter((x) => x !== id) : e.length < SET_AROMAS ? [...e, id] : e));

  return (
    <section id="set" className="ae-seccion border-y border-[var(--linea)] bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="ae-sobre">Set de Descubrimiento</p>
          <h2 className="ae-h2 mt-2">Tres aromas de {SET_ML} ml por {q(SET_PRECIO)}</h2>
          <p className="mt-4 max-w-lg">Pruebe tres fragancias en su piel durante una semana antes de comprar el frasco grande. Escoja de la lista los aromas que quiere en la caja.</p>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {Array.from({ length: SET_AROMAS }, (_, i) => {
              const p = seleccion[i];
              return (
                <div key={i} className="ae-ranura" data-llena={p ? "" : undefined}>
                  {p ? <img src={p.foto} alt="" style={{ objectPosition: p.encuadre }} /> : <span className="ae-vacia">{i + 1}</span>}
                  <span className="min-w-0 break-words">{p ? p.nombre : "Espacio libre"}</span>
                </div>
              );
            })}
          </div>
          <dl className="ae-cuentas mt-5">
            <div><dt>Espacios llenos</dt><dd>{seleccion.length} de {SET_AROMAS}</dd></div>
            {completo && <div><dt>Los tres decants por separado</dt><dd>{q(suelto)}</dd></div>}
            <div><dt>Precio del set</dt><dd>{q(SET_PRECIO)}</dd></div>
          </dl>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" disabled={!completo} onClick={() => { b.agregarSet(elegidos); setElegidos([]); alAgregar(); }} className="ae-boton ae-boton-grande ae-boton-ambar">
              Agregar set al pedido
            </button>
            {!!seleccion.length && <button type="button" onClick={() => setElegidos([])} className="ae-boton ae-boton-grande ae-boton-linea">Vaciar caja</button>}
          </div>
        </div>
        <div className="min-w-0">
          <p className="ae-rotulo">Fragancias disponibles en {SET_ML} ml</p>
          <div className="ae-elegir mt-3" role="group" aria-label="Fragancias para el set">
            {perfumes.map((p) => {
              const puesto = elegidos.includes(p.id);
              const sinStock = b.disponibleMl(p) < SET_ML && !puesto;
              const lleno = !puesto && elegidos.length === SET_AROMAS;
              return (
                <button key={p.id} type="button" aria-pressed={puesto} disabled={sinStock || lleno} onClick={() => alternar(p.id)}>
                  <img src={p.foto} alt="" style={{ objectPosition: p.encuadre }} />
                  <span className="min-w-0 flex-1">{p.nombre}<small>{p.notas}</small></span>
                  {puesto && <Check size={18} strokeWidth={2} aria-hidden />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
