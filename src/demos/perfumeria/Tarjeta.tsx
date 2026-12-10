import { useState } from "react";
import { PRESENTACIONES, esBajo, etiquetaDe, precioDe, q, type Producto } from "./datos";
import type { Controles } from "./estado";

export default function Tarjeta({ p, b, preferirDecant, alAgregar }: { p: Producto; b: Controles; preferirDecant: boolean; alAgregar: () => void }) {
  const presentaciones = PRESENTACIONES[p.tipo];
  const [preferido, setMlElegido] = useState(preferirDecant ? presentaciones[0] : presentaciones[1]);
  const disponible = b.disponibleMl(p);
  const mlElegido = disponible >= preferido ? preferido : ([...presentaciones].reverse().find((m) => m <= disponible) ?? preferido);
  const alcanza = disponible >= mlElegido;
  const etiqueta = etiquetaDe(p);
  return (
    <article className="ae-tarjeta flex h-full min-w-0 flex-col overflow-hidden">
      <div className="relative">
        <img src={p.foto} alt={p.nombre} loading="lazy" className="aspect-[4/5] w-full object-cover" />
        {etiqueta && <span className={`ae-etiqueta ${etiqueta === "Edición limitada" ? "ae-etiqueta-ambar" : ""}`}>{etiqueta}</span>}
      </div>
      <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        <div>
          <h3 className="ae-h3 ae-clamp">{p.nombre}</h3>
          <p className="ae-clamp mt-1 min-h-[2.6em] text-sm leading-snug">{p.notas}</p>
        </div>
        <div className="grid gap-3">
          <div className="ae-pildoras" role="group" aria-label={`Presentación de ${p.nombre}`}>
            {presentaciones.map((m) => (
              <button key={m} type="button" aria-pressed={mlElegido === m} disabled={disponible < m} onClick={() => setMlElegido(m)}>
                {m} ml
              </button>
            ))}
          </div>
          <div className="flex items-end justify-between gap-3">
            <p className="ae-precio">{q(precioDe(p, mlElegido))}</p>
            {esBajo(p) && <p className="text-xs font-bold text-[var(--ambar-texto)]">Últimas unidades</p>}
          </div>
          <button type="button" disabled={!alcanza} onClick={() => { b.agregar(p.id, mlElegido); alAgregar(); }} className="ae-boton w-full">
            {alcanza ? "Agregar al pedido" : "Agotado"}
          </button>
        </div>
      </div>
    </article>
  );
}
