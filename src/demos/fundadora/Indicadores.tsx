import { hoyIso, horaFecha, quetzales, total, type Oficina } from "./agenda";
import { OFERTAS, oferta } from "./datos";
import type { Modulo } from "./Oficina";

export default function Indicadores({ oficina, alAbrir }: { oficina: Oficina; alAbrir: (m: Modulo) => void }) {
  const mes = hoyIso().slice(0, 7);
  const cobradas = oficina.ordenes.filter((o) => o.pagadaEl?.startsWith(mes));
  const suma = (lista: typeof cobradas) => lista.reduce((n, o) => n + total(o), 0);
  const ingresos = suma(cobradas);
  const sesiones = oficina.ordenes.filter((o) => oferta(o.ofertaId).tipo === "sesion" && !o.cerrada);
  const proximas = [...sesiones].sort((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`)).slice(0, 4);
  const pendientes = oficina.pendientes.filter((p) => !p.hecho).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).slice(0, 3);

  return (
    <div className="grid gap-6 xl:grid-cols-12">
        <section className="of-caja xl:col-span-7">
          <h2>Ingresos por oferta</h2>
          {OFERTAS.map((o) => {
            const monto = suma(cobradas.filter((c) => c.ofertaId === o.id));
            return (
              <div key={o.id} className="of-linea">
                <div className="flex justify-between gap-4">
                  <span>{o.corto}</span>
                  <strong>{quetzales(monto)}</strong>
                </div>
                <div className="of-barra" aria-hidden><span style={{ width: `${ingresos ? (monto / ingresos) * 100 : 0}%` }} /></div>
              </div>
            );
          })}
        </section>
        <div className="grid content-start gap-6 xl:col-span-5">
          <section className="of-caja">
            <h2>Próximas sesiones</h2>
            <ul>
              {proximas.map((o) => (
                <li key={o.codigo} className="of-item">
                  <strong>{o.nombre}</strong>
                  <span>{horaFecha(o.hora!, o.fecha!)}, {oferta(o.ofertaId).corto}</span>
                </li>
              ))}
            </ul>
            <button type="button" className="cv-boton cv-boton-claro mt-3" onClick={() => alAbrir("ventas")}>Abrir agenda y ventas</button>
          </section>
          <section className="of-caja">
            <h2>Lo que vence primero</h2>
            <ul>
              {pendientes.map((p) => (
                <li key={p.id} className="of-item">
                  <strong>{p.texto}</strong>
                  <span>Antes de las {horaFecha(p.hora, p.fecha)}</span>
                </li>
              ))}
            </ul>
            {!pendientes.length && <p className="of-nota">No tiene pendientes abiertos.</p>}
            <button type="button" className="cv-boton cv-boton-claro mt-3" onClick={() => alAbrir("pendientes")}>Abrir pendientes</button>
          </section>
        </div>
      </div>
  );
}
