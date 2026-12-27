import { useState } from "react";
import { AlertTriangle, ClipboardCheck, PackageMinus, ReceiptText, Truck } from "lucide-react";
import type { Destino } from "./Ayuda";
import { Campo } from "./Campo";
import { DESTINOS, fecha, haceMenosDe30Dias, qz, sumar, totalLineas, vencida } from "./datos";
import type { Compras } from "./estado";

const DIA = 86_400_000;
const diasPara = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / DIA);

export function Inicio({ compras, alIr }: { compras: Compras; alIr: (destino: Destino) => void }) {
  const porPagar = compras.facturas.filter((f) => !f.pagada);

  const avisos = [
    ...porPagar.filter(vencida).map((f) => ({ id: f.id, urgente: true, Icono: AlertTriangle, titulo: `Factura vencida de ${f.proveedor}`, detalle: `${qz(f.total)}, venció el ${fecha(f.vence)}`, destino: { vista: "panel", modulo: "facturas", foco: f.id } as Destino })),
    ...porPagar.filter((f) => !vencida(f) && diasPara(f.vence) <= 14).map((f) => ({ id: f.id, urgente: false, Icono: ReceiptText, titulo: `Pago cercano a ${f.proveedor}`, detalle: `${qz(f.total)}, vence el ${fecha(f.vence)}`, destino: { vista: "panel", modulo: "facturas", foco: f.id } as Destino })),
    ...compras.ordenes.filter((o) => o.estado === "pendiente").map((o) => ({ id: o.id, urgente: false, Icono: ClipboardCheck, titulo: `${o.id} espera aprobación`, detalle: `${o.proveedor}, ${qz(totalLineas(o.lineas))}`, destino: { vista: "panel", modulo: "ordenes", foco: o.id } as Destino })),
    ...compras.ordenes.filter((o) => o.estado === "aprobada").map((o) => ({ id: o.id, urgente: false, Icono: Truck, titulo: `${o.id} viene en camino`, detalle: `${o.proveedor}, para ${o.destino}`, destino: { vista: "bodega", foco: o.id } as Destino })),
    ...compras.productos.filter((p) => p.existencia < p.minimo).map((p) => ({ id: p.codigo, urgente: false, Icono: PackageMinus, titulo: `Queda poco: ${p.nombre}`, detalle: `${p.existencia} ${p.unidad}, el mínimo es ${p.minimo}`, destino: { vista: "panel", modulo: "inventario", foco: p.codigo } as Destino })),
  ];

  const pagos = [
    { nombre: "Vencido", desde: -Infinity, hasta: 0 },
    { nombre: "Próximos 7 días", desde: 0, hasta: 7 },
    { nombre: "De 8 a 14 días", desde: 7, hasta: 14 },
    { nombre: "Más de 14 días", desde: 14, hasta: Infinity },
  ].map((tramo) => ({
    nombre: tramo.nombre,
    valor: sumar(porPagar.filter((f) => diasPara(f.vence) > tramo.desde && diasPara(f.vence) <= tramo.hasta), (f) => f.total),
  }));

  const duraciones = compras.productos
    .map((p) => {
      const usado = sumar(compras.salidas.filter((s) => s.codigo === p.codigo && haceMenosDe30Dias(s.fecha)), (s) => s.cantidad);
      return { ...p, usado, dias: usado ? Math.floor(p.existencia / (usado / 30)) : Infinity };
    })
    .filter((p) => p.usado > 0)
    .sort((a, b) => a.dias - b.dias);

  const porDestino = DESTINOS.map((nombre) => ({
    nombre,
    valor:
      sumar(compras.salidas.filter((s) => s.destino === nombre && haceMenosDe30Dias(s.fecha)), (s) => s.cantidad * s.costo) +
      sumar(compras.gastos.filter((g) => g.destino === nombre && haceMenosDe30Dias(g.fecha)), (g) => g.monto),
  })).sort((a, b) => b.valor - a.valor);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1>Así está la operación hoy</h1>
      <p className="cb-suave mt-2">Compras, pagos y bodega a la vista de todo el equipo, al {fecha(new Date().toISOString())}.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section data-foco="avisos" className="cb-tarjeta min-w-0 scroll-mt-40 self-start xl:col-span-5">
          <h2>Avisos</h2>
          {avisos.length === 0 && <p className="mt-4 font-semibold">Todo al día.</p>}
          <ul className="cb-avisos mt-2">
            {avisos.map(({ id, urgente, Icono, titulo, detalle, destino }) => (
              <li key={id} className={urgente ? "cb-urgente" : undefined}>
                <button type="button" onClick={() => alIr(destino)}>
                  <Icono size={18} strokeWidth={1.5} aria-hidden />
                  <span className="min-w-0">
                    <b className="block">{titulo}</b>
                    <span className="cb-suave">{detalle}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <div data-foco="proyecciones" className="grid min-w-0 scroll-mt-40 content-start gap-6 xl:col-span-7">
          <Barras titulo="Pagos que vienen" nota="Facturas por pagar según su fecha de vencimiento." filas={pagos} />

          <section className="cb-tarjeta">
            <h2>Para cuántos días alcanza</h2>
            <p className="cb-suave">Al ritmo de salidas de los últimos 30 días.</p>
            <ul className="mt-4 grid gap-3">
              {duraciones.map((p) => (
                <li key={p.codigo} className="flex flex-wrap justify-between gap-x-4">
                  <span className="min-w-0 font-semibold">{p.nombre}</span>
                  <span>
                    <b>{p.dias} días</b>, se acaba cerca del {fecha(new Date(Date.now() + p.dias * DIA).toISOString())}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <Barras titulo="En qué se va el dinero" nota="Material sacado y gastos de los últimos 30 días." filas={porDestino} />
        </div>
      </div>

      <Cuentas />
    </div>
  );
}

function Barras({ titulo, nota, filas }: { titulo: string; nota: string; filas: { nombre: string; valor: number }[] }) {
  const mayor = Math.max(...filas.map((f) => f.valor), 1);
  return (
    <section className="cb-tarjeta">
      <h2>{titulo}</h2>
      <p className="cb-suave">{nota}</p>
      <ul className="mt-4 grid gap-3">
        {filas.map((f) => (
          <li key={f.nombre}>
            <div className="flex justify-between gap-4 text-sm">
              <span className="min-w-0">{f.nombre}</span>
              <b className="shrink-0">{qz(f.valor)}</b>
            </div>
            <div className="cb-barra" style={{ width: `${(f.valor / mayor) * 100}%` }} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Cuentas() {
  const [horas, setHoras] = useState("10");
  const [valorHora, setValorHora] = useState("30");
  const mensual = Number(horas) * Number(valorHora) * 4;

  return (
    <section data-foco="cuentas" className="cb-tarjeta mt-6 scroll-mt-40">
      <h2>Haga la cuenta con sus números</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
  );
}
