import { useState } from "react";
import { X } from "lucide-react";
import { SET_AROMAS, SET_ML, SET_PRECIO, precioDe, q } from "./datos";
import type { Controles } from "./estado";

export default function Armador({ b, alAgregar }: { b: Controles; alAgregar: () => void }) {
  const [elegidos, setElegidos] = useState<string[]>([]);
  const perfumes = b.productos.filter((p) => p.tipo === "perfume" && !p.oculto);
  const seleccion = elegidos.map((id) => perfumes.find((p) => p.id === id)).filter((p) => !!p);
  const completo = seleccion.length === SET_AROMAS;
  const suelto = seleccion.reduce((s, p) => s + precioDe(p, SET_ML), 0);
  const lleno = elegidos.length === SET_AROMAS;

  const alternar = (id: string) => setElegidos((e) => (e.includes(id) ? e.filter((x) => x !== id) : e.length < SET_AROMAS ? [...e, id] : e));

  return (
    <section id="set" className="ae-seccion mx-auto max-w-7xl px-4 sm:px-6">
      <p className="ae-sobre">Set de Descubrimiento</p>
      <h2 className="ae-h2 mt-2">3 aromas × {SET_ML} ml por {q(SET_PRECIO)}</h2>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <div className="ae-tarjeta grid min-w-0 content-start gap-4 p-5 sm:p-6">
          <p className="ae-rotulo">Su caja</p>
          <ul className="grid gap-3">
            {Array.from({ length: SET_AROMAS }, (_, i) => {
              const p = seleccion[i];
              return (
                <li key={i} className="ae-ranura" data-llena={p ? "" : undefined}>
                  {p ? <img src={p.foto} alt="" /> : <span className="ae-ranura-vacia">{i + 1}</span>}
                  <span>{p ? p.nombre : "Espacio libre"}</span>
                  {p && <button type="button" onClick={() => alternar(p.id)} aria-label={`Quitar ${p.nombre}`}><X size={16} strokeWidth={1.75} aria-hidden /></button>}
                </li>
              );
            })}
          </ul>
          <dl className="ae-cuentas">
            {completo && <div><dt>Los tres decants por separado</dt><dd>{q(suelto)}</dd></div>}
            <div><dt>Total del set</dt><dd className="text-lg">{q(SET_PRECIO)}</dd></div>
          </dl>
          <button type="button" disabled={!completo} onClick={() => { b.agregarSet(elegidos); setElegidos([]); alAgregar(); }} className="ae-boton ae-boton-grande w-full">
            Agregar set al pedido
          </button>
        </div>
        <div className="ae-tarjeta min-w-0 p-5 sm:p-6">
          <p className="ae-rotulo">Elija {SET_AROMAS} fragancias ({seleccion.length} de {SET_AROMAS})</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-3" role="group" aria-label="Fragancias para el set">
            {perfumes.map((p) => {
              const puesto = elegidos.includes(p.id);
              const bloqueado = !puesto && (lleno || b.disponibleMl(p) < SET_ML);
              return (
                <button key={p.id} type="button" className="ae-mini" aria-pressed={puesto} disabled={bloqueado} onClick={() => alternar(p.id)}>
                  <img src={p.foto} alt="" />
                  <span className="ae-clamp">{p.nombre}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
