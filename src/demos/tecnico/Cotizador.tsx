import { useState } from "react";
import { FileText, Printer } from "lucide-react";
import { CATALOGO } from "./datos";
import { IVA, UMBRAL_FIRMA, momentoDe, q, type Cotizacion } from "./modelos";
import { calcularCotizacion, precioUnitario, type Almacen } from "./store";
import { Campo, Sello } from "./Comunes";

const imprimir = () => {
  document.body.dataset.imprimir = "cotizacion";
  addEventListener("afterprint", () => delete document.body.dataset.imprimir, { once: true });
  window.print();
};

const tonoEstado = { Emitida: "cobalto", "Pendiente de firma": "ambar", Aprobada: "verde", Rechazada: "rojo" } as const;

function VistaPrevia({ c }: { c: Cotizacion }) {
  const iva = Math.round(c.subtotal * IVA) / 100;
  return (
    <section className="cl-tarjeta cl-informe" aria-label={`Vista previa de ${c.numero}`}>
      <div className="cl-titulo">
        <div><h2 className="cl-h2">Cotización {c.numero}</h2><p className="text-xs">{c.cliente}, <span className="cl-cifra">{momentoDe(c.ts)}</span></p></div>
        <div className="flex items-center gap-2"><Sello tono={tonoEstado[c.estado]}>{c.estado}</Sello><button type="button" onClick={imprimir} className="cl-boton cl-boton-linea cl-boton-chico cl-no-imprimir"><Printer size={14} strokeWidth={1.5} aria-hidden /> Imprimir o guardar PDF</button></div>
      </div>
      <div className="cl-cuerpo grid gap-4">
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Descripción</th><th className="cl-num">Cantidad</th><th className="cl-num">Precio unitario</th><th className="cl-num">Importe</th></tr></thead>
            <tbody>
              {c.lineas.map((l) => {
                const item = CATALOGO.find((i) => i.id === l.itemId)!;
                const unitario = precioUnitario(l.itemId, c.margen);
                return <tr key={l.itemId}><td>{item.nombre}</td><td className="cl-num cl-cifra">{l.cantidad}</td><td className="cl-num cl-cifra">{q(unitario)}</td><td className="cl-num cl-cifra">{q(Math.round(unitario * l.cantidad * 100) / 100)}</td></tr>;
              })}
            </tbody>
          </table>
        </div>
        <dl className="ml-auto grid w-full max-w-xs gap-1 text-sm">
          <div className="flex justify-between gap-3"><dt>Subtotal</dt><dd className="cl-cifra">{q(c.subtotal)}</dd></div>
          <div className="flex justify-between gap-3"><dt>IVA {IVA}%</dt><dd className="cl-cifra">{q(iva)}</dd></div>
          <div className="flex justify-between gap-3 border-t border-[var(--borde)] pt-2 font-bold text-[var(--tinta)]"><dt>Total al cliente</dt><dd className="cl-cifra">{q(Math.round((c.subtotal + iva) * 100) / 100)}</dd></div>
        </dl>
        {c.estado === "Pendiente de firma" && <p className="cl-aviso cl-no-imprimir" data-tono="ambar">Supera {q(UMBRAL_FIRMA)}, espera la firma del dueño antes de enviarse al cliente.</p>}
      </div>
    </section>
  );
}

export default function Cotizador({ a }: { a: Almacen }) {
  const [cliente, setCliente] = useState("");
  const [margen, setMargen] = useState("30");
  const [cantidades, setCantidades] = useState<Record<string, string>>({});
  const [vista, setVista] = useState<Cotizacion | null>(null);
  const lineas = CATALOGO.map((i) => ({ itemId: i.id, cantidad: Math.floor(Number(cantidades[i.id] ?? 0)) })).filter((l) => l.cantidad > 0);
  const m = Math.min(90, Math.max(0, Number(margen) || 0));
  const calculo = calcularCotizacion(lineas, m, a.catalogo);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="cl-tarjeta cl-cotizador-edicion min-w-0 self-start xl:col-span-7" aria-label="Armar cotización">
        <div className="cl-titulo"><h2 className="cl-h2">Armar cotización</h2><FileText size={16} strokeWidth={1.5} aria-hidden /></div>
        <div className="cl-cuerpo grid gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_9rem]">
            <Campo rotulo="Cliente y proyecto"><input value={cliente} onChange={(x) => setCliente(x.target.value)} placeholder="Ejemplo: Restaurante La Terraza, Zona 14" /></Campo>
            <Campo rotulo="Margen deseado (%)"><input type="number" min={0} max={90} inputMode="numeric" className="cl-cifra" value={margen} onChange={(x) => setMargen(x.target.value)} /></Campo>
          </div>
          <div className="overflow-x-auto">
            <table className="cl-tabla">
              <thead><tr><th>Ítem del catálogo</th><th className="cl-num">Costo unitario</th><th className="cl-num">Cantidad</th><th className="cl-num">Costo</th></tr></thead>
              <tbody>
                {CATALOGO.map((i) => (
                  <tr key={i.id}>
                    <td className="font-semibold">{i.nombre}<span className="cl-sub">por {i.unidad}</span></td>
                    <td className="cl-num cl-cifra">{q(i.costo)}</td>
                    <td className="cl-num"><input type="number" min={0} inputMode="numeric" aria-label={`Cantidad de ${i.nombre}`} className="cl-cifra w-20 rounded border border-[#d3cfc7] px-2 py-1 text-right" value={cantidades[i.id] ?? ""} onChange={(x) => setCantidades((c) => ({ ...c, [i.id]: x.target.value }))} placeholder="0" /></td>
                    <td className="cl-num cl-cifra">{q(i.costo * Math.floor(Number(cantidades[i.id] ?? 0)))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-md border border-[var(--borde)] bg-white p-3"><dt className="text-xs">Costo</dt><dd className="cl-cifra text-lg font-bold text-[var(--tinta)]">{q(calculo.costo)}</dd></div>
            <div className="rounded-md border border-[var(--borde)] bg-white p-3"><dt className="text-xs">Utilidad proyectada</dt><dd className="cl-cifra text-lg font-bold text-[var(--verde)]">{q(Math.round((calculo.subtotal - calculo.costo) * 100) / 100)}</dd></div>
            <div className="rounded-md border border-[var(--borde)] bg-white p-3"><dt className="text-xs">Precio al cliente</dt><dd className="cl-cifra text-lg font-bold text-[var(--tinta)]">{q(calculo.subtotal)}</dd></div>
          </dl>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={!lineas.length || !cliente.trim()} onClick={() => setVista(a.guardarCotizacion(cliente.trim(), lineas, m))} className="cl-boton"><FileText size={16} strokeWidth={1.5} aria-hidden /> Generar vista previa de cotización</button>
            {calculo.subtotal >= UMBRAL_FIRMA && <p className="text-xs font-semibold text-[var(--ambar)]">Supera {q(UMBRAL_FIRMA)}, pasará a firma del dueño.</p>}
          </div>
        </div>
      </section>

      <div className="grid min-w-0 content-start gap-6 xl:col-span-5">
        {vista && <VistaPrevia c={a.cotizaciones.find((c) => c.id === vista.id) ?? vista} />}
        <section className="cl-tarjeta cl-cotizador-edicion" aria-label="Cotizaciones recientes">
          <div className="cl-titulo"><h2 className="cl-h2">Cotizaciones recientes</h2></div>
          <ul className="cl-cuerpo grid gap-2">
            {a.cotizaciones.slice(0, 6).map((c) => (
              <li key={c.id} className="cl-fila">
                <button type="button" onClick={() => setVista(c)} className="min-w-0 text-left"><strong className="text-[var(--tinta)]">{c.numero}, {c.cliente}</strong><span className="cl-sub cl-cifra text-xs">{q(c.subtotal)}, {momentoDe(c.ts)}</span></button>
                <Sello tono={tonoEstado[c.estado]}>{c.estado}</Sello>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
