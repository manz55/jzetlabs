import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { fecha } from "./datos";
import type { Controles } from "./estado";

export default function PerfilBeneficios({ ambar }: { ambar: Controles }) {
  const [copiado, setCopiado] = useState("");

  const copiar = async (codigo: string) => {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(codigo);
    } catch {
      setCopiado("");
    }
  };

  return (
    <section className="am-tarjeta p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="am-h3">Promociones y cupones</h2>
        <p className="text-[0.84rem] font-semibold">
          {ambar.vigentes.length} vigentes, {ambar.vigentes.filter((p) => ambar.activados.includes(p.codigo)).length} activados
        </p>
      </div>
      <p className="mt-1 text-[0.86rem]">El cupón que actives se adjunta a tu siguiente solicitud.</p>
      {ambar.vigentes.length ? (
        <ul className="mt-5 grid gap-5 sm:grid-cols-2">
          {ambar.vigentes.map((c) => {
            const activo = ambar.activados.includes(c.codigo);
            return (
              <li key={c.id} className="am-cupon">
                <div className="p-5">
                  <h3 className="am-h3 !text-[1.3rem]">{c.titulo}</h3>
                  <p className="mt-2 text-[0.88rem]">{c.detalle}</p>
                  <p className="mt-2 text-[0.78rem]">Vence el {fecha(c.vence)}</p>
                </div>
                <div className="am-cupon-talon">
                  <button type="button" onClick={() => copiar(c.codigo)} className="flex min-w-0 items-center gap-2 text-[0.86rem] font-extrabold text-[#1C1917]" aria-label={`Copiar código ${c.codigo}`}>
                    <span className="truncate">{c.codigo}</span>
                    {copiado === c.codigo ? <Check size={15} aria-hidden /> : <Copy size={15} strokeWidth={1.5} aria-hidden />}
                  </button>
                  <button type="button" aria-pressed={activo} onClick={() => ambar.alternarCupon(c.codigo)} className={`am-boton am-boton-chico ${activo ? "" : "am-boton-linea"}`}>
                    {activo ? "Activado" : "Activar"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-5">Por ahora no hay beneficios abiertos.</p>
      )}
      <p role="status" className="mt-4 min-h-5 text-[0.82rem] font-semibold">
        {copiado && `Copiaste ${copiado}`}
      </p>
    </section>
  );
}
