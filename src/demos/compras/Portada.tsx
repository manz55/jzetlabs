import { useState } from "react";
import { Campo } from "./Campo";
import { qz } from "./datos";

const PASOS = [
  { titulo: "Se pide", texto: "Bodega o la obra solicitan material. La orden de compra espera su aprobación." },
  { titulo: "Se recibe", texto: "Al llegar el pedido se anota la factura del proveedor y suben las existencias." },
  { titulo: "Se usa", texto: "Cada salida se escanea y queda con fecha, responsable y destino." },
  { titulo: "Se paga", texto: "Ve qué facturas debe, cuáles vencieron y cuánto lleva gastado cada proyecto." },
];

export function Portada({ alBodega, alPanel }: { alBodega: () => void; alPanel: () => void }) {
  const [horas, setHoras] = useState("10");
  const [valorHora, setValorHora] = useState("30");
  const mensual = Number(horas) * Number(valorHora) * 4;

  return (
    <>
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:py-24">
        <h1 className="cb-titular">¿En qué se gastó lo que salió de su bodega?</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg">Órdenes de compra, facturas de proveedores, gastos e inventario en un solo lugar, con salidas por código de barras.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={alBodega} className="cb-boton">Probar una salida de bodega</button>
          <button type="button" onClick={alPanel} className="cb-boton cb-boton-claro">Ver el panel</button>
        </div>
      </section>

      <section id="como-funciona" className="mx-auto max-w-7xl scroll-mt-36 px-4 py-10">
        <h2>Cómo funciona</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className="cb-tarjeta">
              <span className="cb-cifra">{i + 1}</span>
              <h3 className="mt-2">{p.titulo}</h3>
              <p className="cb-suave mt-1">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="cuentas" className="mx-auto max-w-3xl scroll-mt-36 px-4 pt-10 pb-20">
        <h2>Haga la cuenta con sus números</h2>
        <div className="cb-tarjeta mt-6 grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Horas por semana cuadrando facturas e inventario">
            <input type="number" min="0" value={horas} onChange={(e) => setHoras(e.target.value)} />
          </Campo>
          <Campo etiqueta="Lo que le cuesta cada hora (Q)">
            <input type="number" min="0" value={valorHora} onChange={(e) => setValorHora(e.target.value)} />
          </Campo>
          <p className="sm:col-span-2">
            Ese trabajo le cuesta cerca de <b>{qz(mensual)}</b> al mes. Si registrar al momento le ahorra la mitad, serían <b>{qz(mensual / 2)}</b> mensuales.
          </p>
        </div>
      </section>
    </>
  );
}
