import { useState } from "react";
import { CalendarDays, Minus, Package, Palette, Plus, RotateCcw, Store } from "lucide-react";
import { PRODUCTOS, STOCK_BAJO, entrega, hoyIso, momento, producto, quetzales, servicio, tonoDe } from "./datos";
import { totalPedido, type Controles, type Pedido } from "./estado";
import type { Vista } from "./CosmeticosDemo";

const FILTROS_PEDIDOS = ["Por despachar", "Despachados", "Todos"] as const;
const FILTROS_AGENDA = ["Por confirmar", "Hoy", "Próximas"] as const;

const etiquetaEstado = (p: Pedido) => {
  if (p.estado === "nuevo") return "Nuevo";
  if (p.estado === "preparado") return "Preparado";
  return p.entregaId === "estudio" ? "Entregado en estudio" : "Enviado";
};

const bajar = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function Panel({ ambar, alIr }: { ambar: Controles; alIr: (v: Vista) => void }) {
  const [filtroStock, setFiltroStock] = useState("base");
  const [filtroPedidos, setFiltroPedidos] = useState<(typeof FILTROS_PEDIDOS)[number]>("Por despachar");
  const [filtroAgenda, setFiltroAgenda] = useState<(typeof FILTROS_AGENDA)[number]>("Por confirmar");
  const hoy = hoyIso();
  const { resumen } = ambar;

  const filas = PRODUCTOS.flatMap((p) => p.tonos.map((t) => ({ p, t, hay: ambar.existencias(p.id, t.id) }))).filter((f) =>
    filtroStock === "bajo" ? f.hay <= STOCK_BAJO : f.p.id === filtroStock,
  );
  const pedidos = ambar.pedidos.filter(
    (p) => p.lineas.length && (filtroPedidos === "Todos" || (filtroPedidos === "Despachados") === (p.estado === "enviado")),
  );
  const agenda = ambar.citas
    .filter((c) => (filtroAgenda === "Hoy" ? c.fecha === hoy : filtroAgenda === "Próximas" ? c.fecha > hoy : !c.confirmada))
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));

  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="am-sobre">Estudio Zona 10</p>
          <h1 className="am-h2 mt-1">Panel de Ámbar</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { texto: "Pedidos", Icono: Package, alTocar: () => bajar("pedidos") },
            { texto: "Agenda", Icono: CalendarDays, alTocar: () => bajar("agenda") },
            { texto: "Tonos", Icono: Palette, alTocar: () => bajar("inventario") },
            { texto: "Ver tienda", Icono: Store, alTocar: () => alIr("tienda") },
            { texto: "Restablecer", Icono: RotateCcw, alTocar: ambar.restablecer },
          ].map(({ texto, Icono, alTocar }) => (
            <button key={texto} type="button" onClick={alTocar} className="am-boton am-boton-chico am-boton-linea">
              <Icono size={15} strokeWidth={1.5} aria-hidden /> {texto}
            </button>
          ))}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Ventas de hoy", quetzales(resumen.ventasHoy)],
          ["Pedidos por despachar", resumen.porDespachar],
          ["Citas de maquillaje hoy", resumen.maquillajesHoy],
          ["Tonos con stock bajo", resumen.stockBajo],
        ].map(([nombre, cifra]) => (
          <div key={nombre} className="am-tarjeta p-5">
            <dt className="text-[0.82rem] font-semibold">{nombre}</dt>
            <dd className="mt-1 text-[1.9rem] font-extrabold leading-tight text-[#1C1917]">{cifra}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="grid min-w-0 gap-6 xl:col-span-7">
          <section id="pedidos" className="am-tarjeta scroll-mt-4 p-5 sm:p-6">
            <h2 className="am-h3">Bandeja de pedidos</h2>
            <div className="am-pildoras mt-3" role="group" aria-label="Filtrar pedidos">
              {FILTROS_PEDIDOS.map((f) => (
                <button key={f} type="button" aria-pressed={filtroPedidos === f} onClick={() => setFiltroPedidos(f)}>
                  {f}
                </button>
              ))}
            </div>
            <ul className="mt-2 divide-y divide-[#EDE7DF]">
              {pedidos.map((p) => (
                <li key={p.codigo} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-[#1C1917]">{p.codigo}, {p.nombre}</p>
                      <p className="text-[0.82rem]">{momento(p.hora, p.fecha)}, WhatsApp {p.whatsapp}, NIT {p.nit}</p>
                    </div>
                    <span className={`am-estado am-estado-${p.estado}`}>{etiquetaEstado(p)}</span>
                  </div>
                  <ul className="mt-2 grid gap-1 text-[0.9rem] text-[#1C1917]">
                    {p.lineas.map((l) => (
                      <li key={l.productoId + l.tonoId} className="flex items-center gap-2">
                        <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: tonoDe(l.productoId, l.tonoId).hex }} />
                        {l.cantidad} × {producto(l.productoId).nombre}, {tonoDe(l.productoId, l.tonoId).nombre}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[0.82rem]">
                    {entrega(p.entregaId).nombre}
                    {p.direccion && `: ${p.direccion}`}. Pago: {p.pago}.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="font-extrabold text-[#1C1917]">{quetzales(totalPedido(p))}</p>
                    {p.estado !== "enviado" && (
                      <button type="button" onClick={() => ambar.avanzarPedido(p.codigo)} className="am-boton am-boton-chico">
                        {p.estado === "nuevo" ? "Marcar preparado" : p.entregaId === "estudio" ? "Marcar entregado" : "Marcar enviado"}
                      </button>
                    )}
                  </div>
                </li>
              ))}
              {!pedidos.length && <li className="py-6 text-center text-[0.92rem]">No hay pedidos en esta lista.</li>}
            </ul>
          </section>

          <section id="agenda" className="am-tarjeta scroll-mt-4 p-5 sm:p-6">
            <h2 className="am-h3">Agenda del estudio</h2>
            <div className="am-pildoras mt-3" role="group" aria-label="Filtrar agenda">
              {FILTROS_AGENDA.map((f) => (
                <button key={f} type="button" aria-pressed={filtroAgenda === f} onClick={() => setFiltroAgenda(f)}>
                  {f}
                </button>
              ))}
            </div>
            <ul className="mt-2 divide-y divide-[#EDE7DF]">
              {agenda.map((c) => (
                <li key={`${c.codigo}-${c.indice}`} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="font-bold text-[#1C1917]">{momento(c.hora, c.fecha)}</p>
                    <p className="text-[0.9rem] text-[#1C1917]">
                      {servicio(c.servicioId).corto}, {c.nombre}
                      {c.cupos > 1 && `, ${c.cupos} cupos`}
                    </p>
                    <p className="text-[0.82rem]">{c.codigo}, WhatsApp {c.whatsapp}</p>
                  </div>
                  {c.confirmada ? (
                    <span className="am-estado am-estado-enviado">Cita confirmada</span>
                  ) : (
                    <button type="button" onClick={() => ambar.confirmarCita(c.codigo, c.indice)} className="am-boton am-boton-chico">
                      Confirmar cita
                    </button>
                  )}
                </li>
              ))}
              {!agenda.length && <li className="py-6 text-center text-[0.92rem]">No hay citas en esta lista.</li>}
            </ul>
          </section>
        </div>

        <section id="inventario" className="am-tarjeta min-w-0 scroll-mt-4 p-5 sm:p-6 xl:col-span-5">
          <h2 className="am-h3">Stock por tono</h2>
          <div className="am-pildoras mt-3" role="group" aria-label="Filtrar tonos">
            {[...PRODUCTOS.map((p) => [p.id, p.nombre.split(" ")[0]]), ["bajo", `Stock bajo (${resumen.stockBajo})`]].map(([id, texto]) => (
              <button key={id} type="button" aria-pressed={filtroStock === id} onClick={() => setFiltroStock(id)}>
                {texto}
              </button>
            ))}
          </div>
          <ul className="mt-2 divide-y divide-[#EDE7DF]">
            {filas.map(({ p, t, hay }) => (
              <li key={p.id + t.id} className="flex items-center gap-3 py-2.5">
                <span className="size-8 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: t.hex }} />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.92rem] font-bold leading-tight text-[#1C1917]">
                    {t.nombre}
                    {t.subtono && <span className="font-medium">, {t.claridad!.toLowerCase()}</span>}
                  </p>
                  <p className={`am-stock ${hay <= STOCK_BAJO ? "am-stock-bajo" : ""}`}>
                    {p.nombre}
                    {hay === 0 ? ", agotado" : hay <= STOCK_BAJO ? ", se acaba" : ""}
                  </p>
                </div>
                <button type="button" className="am-redondo" aria-label={`Restar ${p.nombre} ${t.nombre}`} disabled={!hay} onClick={() => ambar.ajustarStock(p.id, t.id, -1)}>
                  <Minus size={15} />
                </button>
                <span className="w-7 text-center font-extrabold text-[#1C1917]">{hay}</span>
                <button type="button" className="am-redondo" aria-label={`Sumar ${p.nombre} ${t.nombre}`} onClick={() => ambar.ajustarStock(p.id, t.id, 1)}>
                  <Plus size={15} />
                </button>
              </li>
            ))}
            {!filas.length && <li className="py-6 text-center text-[0.92rem]">Todos los tonos tienen existencias suficientes.</li>}
          </ul>
        </section>
      </div>
    </main>
  );
}
