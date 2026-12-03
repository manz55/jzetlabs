import { CANJES, cifra, momento } from "./datos";
import { META_PUNTOS, NIVEL, type Controles } from "./estado";

export default function PerfilPuntos({ ambar }: { ambar: Controles }) {
  const faltan = Math.max(0, META_PUNTOS - ambar.puntos);
  return (
    <div className="grid gap-6">
      <section className="am-tarjeta p-6">
        <h2 className="am-h3">Mi balance</h2>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <p>
            <b className="text-[2.8rem] font-extrabold leading-none text-[#1C1917]">{cifra(ambar.puntos)}</b>
            <span className="ml-2 font-semibold">puntos</span>
          </p>
          <p className="text-[0.88rem]">
            {faltan ? `Te faltan ${cifra(faltan)} para Ámbar Platino` : "Ya alcanzaste Ámbar Platino"}
          </p>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EDE7DF]" role="progressbar" aria-label="Avance al siguiente nivel" aria-valuemin={0} aria-valuemax={META_PUNTOS} aria-valuenow={ambar.puntos}>
          <div className="h-full rounded-full bg-[#C26D53]" style={{ width: `${Math.min(100, (ambar.puntos / META_PUNTOS) * 100)}%` }} />
        </div>
        <p className="mt-3 flex justify-between text-[0.8rem] font-bold text-[#1C1917]">
          <span>{NIVEL}</span>
          <span>Ámbar Platino, {cifra(META_PUNTOS)}</span>
        </p>
        <p className="mt-3 text-[0.86rem]">Sumas un punto por cada quetzal cuando el salón registra tu compra o tu visita.</p>
      </section>

      <section className="am-tarjeta p-6">
        <h2 className="am-h3">Canjear ahora</h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {CANJES.map((c) => (
            <li key={c.id} className="flex flex-col rounded-2xl bg-[#FAF8F5] p-5">
              <p className="text-[0.78rem] font-bold text-[#9c4f38]">{c.tipo}</p>
              <p className="mt-1 font-bold text-[#1C1917]">{c.nombre}</p>
              <p className="flex-1 text-[0.84rem]">{c.detalle}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-extrabold text-[#1C1917]">{cifra(c.puntos)} puntos</p>
                <button type="button" disabled={ambar.puntos < c.puntos} onClick={() => ambar.canjear(c.id)} className="am-boton am-boton-chico">
                  {ambar.puntos < c.puntos ? `Faltan ${cifra(c.puntos - ambar.puntos)}` : "Canjear"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="am-tarjeta p-6">
        <h2 className="am-h3">Movimientos</h2>
        <ul className="mt-2 divide-y divide-[#EDE7DF]">
          {ambar.movimientos.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <p className="font-bold text-[#1C1917]">{m.concepto}</p>
                <p className="text-[0.82rem]">
                  {momento(m.hora, m.fecha)}
                  {m.codigo && `. Presenta el código ${m.codigo} en el salón`}
                </p>
              </div>
              <p className={`shrink-0 font-extrabold ${m.puntos < 0 ? "text-[#9c4f38]" : "text-[#2f5d38]"}`}>
                {m.puntos > 0 ? "+" : "−"}
                {cifra(Math.abs(m.puntos))}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
