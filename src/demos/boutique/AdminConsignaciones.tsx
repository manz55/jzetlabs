import { useState } from "react";
import { Pildoras, Sello, Vacio } from "./Comunes";
import { comisionDe, fecha, netoDe, q } from "./datos";
import { netoConsignacion, type Consignacion, type Controles } from "./estado";

const FILTROS = ["Por transferir", "En vitrina", "Transferidas"] as const;
const ESTADO_DE = { "Por transferir": "Vendida", "En vitrina": "En vitrina", Transferidas: "Pago transferido" } as const;

function Evaluacion({ c, b }: { c: Consignacion; b: Controles }) {
  const [precio, setPrecio] = useState(String(c.precio));
  const valor = Number(precio) || 0;
  return (
    <li className="ms-tarjeta grid gap-3 p-5">
      <div>
        <h3 className="ms-h3">{c.prenda}</h3>
        <p className="text-sm">{c.codigo}, {c.clienta}, talla {c.talla}, {c.condicion.toLowerCase()}</p>
      </div>
      <label className="ms-campo"><span>Precio a publicar en Q</span><input type="number" min={200} step={25} value={precio} onChange={(e) => setPrecio(e.target.value)} /></label>
      <p className="text-sm">Comisión {comisionDe(valor)}%, la dueña recibe {q(netoDe(valor, comisionDe(valor)))}.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="ms-boton ms-boton-chico" disabled={valor < 200} onClick={() => b.aceptarConsignacion(c.codigo, valor)}>Publicar en vitrina</button>
        <button type="button" className="ms-boton ms-boton-chico ms-boton-linea" onClick={() => b.rechazarConsignacion(c.codigo)}>No aceptar</button>
      </div>
    </li>
  );
}

export default function AdminConsignaciones({ b }: { b: Controles }) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>("Por transferir");
  const lista = b.consignaciones.filter((c) => c.estado === ESTADO_DE[filtro]);
  const porEvaluar = b.consignaciones.filter((c) => c.estado === "En evaluación");
  const pendiente = b.consignaciones.filter((c) => c.estado === "Vendida").reduce((s, c) => s + netoConsignacion(c), 0);
  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
      <section className="min-w-0 xl:col-span-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="ms-h3">Liquidación a consignadoras</h2>
          <p className="text-sm font-bold">Pendiente de transferir {q(pendiente)}</p>
        </div>
        <Pildoras nombre="Filtro de consignaciones" opciones={FILTROS} actual={filtro} alElegir={setFiltro} rotulo={(f) => `${f} (${b.consignaciones.filter((c) => c.estado === ESTADO_DE[f]).length})`} />
        <ul className="mt-4 grid gap-4">
          {lista.map((c) => {
            const comision = c.precio - netoDe(c.precio, c.comision);
            return (
              <li key={c.codigo} className="ms-tarjeta grid gap-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="ms-h3">{c.prenda}</h3>
                    <p className="text-sm">{c.codigo}, {c.clienta}, {c.banco}</p>
                    <p className="text-sm">{c.pagada ? `Pagada el ${fecha(c.pagada)}` : c.vendida ? `Vendida el ${fecha(c.vendida)}` : `En vitrina desde el ${fecha(c.ingreso)}`}</p>
                  </div>
                  <Sello tono={c.estado === "Vendida" ? "alerta" : c.estado === "En vitrina" ? "bien" : "neutro"}>{c.estado}</Sello>
                </div>
                <dl className="ms-cifras">
                  <div><dt>Precio de venta</dt><dd>{q(c.precio)}</dd></div>
                  <div><dt>Comisión {c.comision}%</dt><dd>{q(comision)}</dd></div>
                  <div><dt>{c.estado === "Vendida" ? "Por transferir" : "Para la dueña"}</dt><dd>{q(c.estado === "Vendida" ? netoConsignacion(c) : netoDe(c.precio, c.comision))}</dd>{c.usado > 0 && <dd className="ms-nota">Usó {q(c.usado)} como saldo</dd>}</div>
                </dl>
                {c.estado === "Vendida" && <button type="button" className="ms-boton ms-boton-chico justify-self-start" onClick={() => b.transferir(c.codigo)}>Marcar pago transferido</button>}
              </li>
            );
          })}
        </ul>
        {!lista.length && <Vacio>No hay consignaciones en este filtro.</Vacio>}
      </section>
      <section className="min-w-0 xl:col-span-4">
        <h2 className="ms-h3 mb-3">En evaluación ({porEvaluar.length})</h2>
        <ul className="grid gap-4">{porEvaluar.map((c) => <Evaluacion key={c.codigo} c={c} b={b} />)}</ul>
        {!porEvaluar.length && <Vacio>No hay prendas por evaluar.</Vacio>}
      </section>
    </div>
  );
}
