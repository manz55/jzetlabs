import { useRef, useState, type RefObject } from "react";
import { Banknote, Minus, PackagePlus, Plus, Store, TriangleAlert, Truck, Wallet } from "lucide-react";
import Foto from "./Foto";
import {
  CATEGORIAS, ESTADOS, creditoUsado, entero, esCritico, fechaHora, inventarioDe, porCobrar, qz, resumenDe, soloFecha,
  totalDePedido, unidades, zonaDe, type Categoria, type Pedido,
} from "./datos";
import type { Controles } from "./estado";

type FiltroStock = "Todos" | "Stock crítico" | Categoria;
const FILTROS_COLA = [
  { id: "pendientes", nombre: "Pendientes" },
  ...ESTADOS,
] as const;
type FiltroCola = (typeof FILTROS_COLA)[number]["id"];

export default function Bodega({ controles, nuevoDeMostrador }: { controles: Controles; nuevoDeMostrador: () => void }) {
  const { pedidos, existencias } = controles.estado;
  const [stock, setStock] = useState<FiltroStock>("Todos");
  const [cola, setCola] = useState<FiltroCola>("pendientes");
  const inventarioRef = useRef<HTMLDivElement>(null);
  const colaRef = useRef<HTMLDivElement>(null);

  const inventario = inventarioDe(existencias);
  const criticos = inventario.filter(esCritico);
  const visibles = inventario.filter((p) => stock === "Todos" || (stock === "Stock crítico" ? esCritico(p) : p.cat === stock));
  const hoy = soloFecha(Date.now());
  const deHoy = pedidos.filter((p) => soloFecha(p.momento) === hoy);
  const fletes = pedidos.filter((p) => p.datos.entrega === "obra" && p.estado !== "entregado");
  const creditos = pedidos.filter(porCobrar);
  const enCola = pedidos.filter((p) => (cola === "pendientes" ? p.estado !== "entregado" : p.estado === cola));
  const sumar = (lista: Pedido[]) => lista.reduce((s, p) => s + totalDePedido(p), 0);

  const mostrar = (ref: RefObject<HTMLDivElement | null>) => ref.current?.scrollIntoView({ block: "start" });

  const kpis = [
    { Icono: Banknote, titulo: "Ventas del día", valor: qz(sumar(deHoy)), nota: `${deHoy.length} ${deHoy.length === 1 ? "orden" : "órdenes"}` },
    { Icono: Truck, titulo: "Fletes pendientes", valor: entero(fletes.length), nota: `${fletes.filter((p) => p.estado === "ruta").length} en ruta` },
    { Icono: TriangleAlert, titulo: "Productos en stock crítico", valor: entero(criticos.length), nota: `de ${inventario.length} referencias` },
    { Icono: Wallet, titulo: "Saldo por cobrar en créditos", valor: qz(sumar(creditos)), nota: `${creditos.length} ${creditos.length === 1 ? "factura" : "facturas"}` },
  ];

  return (
    <section className="ik-alterna !border-t-0">
      <div className="mx-auto w-full max-w-[90rem] px-4 py-8 sm:px-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="ik-sobre">Operación interna, <span className="ik-num">{hoy}</span></p>
            <h1 className="mt-1 text-[1.7rem] sm:text-[2.2rem]">Mostrador, bodega y despacho</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ik-btn ik-rojo" onClick={nuevoDeMostrador}><Store size={18} aria-hidden /> Nuevo pedido de mostrador</button>
            <button type="button" className="ik-btn ik-linea" onClick={() => { setStock("Stock crítico"); mostrar(inventarioRef); }}><PackagePlus size={18} aria-hidden /> Reabastecer críticos</button>
            <button type="button" className="ik-btn ik-linea" onClick={() => { setCola("ruta"); mostrar(colaRef); }}><Truck size={18} aria-hidden /> Fletes en ruta</button>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map(({ Icono, titulo, valor, nota }) => (
            <div key={titulo} className="ik-tarjeta p-5">
              <dt className="ik-gris flex items-center gap-2 text-[0.84rem] font-semibold"><Icono size={17} strokeWidth={1.75} aria-hidden /> {titulo}</dt>
              <dd className="ik-num mt-2 text-[1.8rem] font-bold leading-tight">{valor}</dd>
              <dd className="ik-gris ik-num text-[0.82rem]">{nota}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid gap-6 xl:grid-cols-12">
          <div ref={inventarioRef} className="ik-tarjeta order-2 min-w-0 scroll-mt-20 self-start p-5 xl:order-1 xl:col-span-7">
            <h2 className="text-[1.25rem]">Inventario en vivo</h2>
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar inventario">
              {(["Todos", "Stock crítico", ...CATEGORIAS] as const).map((f) => (
                <button key={f} type="button" className="ik-pildora" aria-pressed={stock === f} onClick={() => setStock(f)}>
                  {f}
                  {f === "Stock crítico" && <span className="ik-num">{criticos.length}</span>}
                </button>
              ))}
            </div>
            <ul className="mt-4 max-h-[44rem] divide-y divide-slate-200 overflow-y-auto border-y border-slate-200">
              {visibles.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 pr-1">
                  <Foto p={p} decorativa className="block h-12 w-12 shrink-0 rounded-lg bg-slate-100 object-cover" />
                  <p className="min-w-0 flex-1 basis-40">
                    <span className="block text-[0.92rem] font-bold leading-snug">{p.nombre}</span>
                    <span className="ik-num ik-gris text-[0.76rem]">{p.sku}, mínimo {entero(p.minimo)}</span>
                  </p>
                  <p className="w-28 text-right">
                    <span className={`ik-num block text-[1.2rem] font-bold leading-tight ${esCritico(p) ? "text-[#a41818]" : ""}`}>{entero(p.hay)}</span>
                    {esCritico(p) ? <span className="ik-etiqueta ik-alerta">Stock bajo</span> : <span className="ik-gris text-[0.76rem]">{unidades(p, p.hay)}</span>}
                  </p>
                  <div className="ml-auto flex gap-1.5">
                    <button type="button" className="ik-ajuste" disabled={p.hay === 0} aria-label={`Descontar ${p.lote} de ${p.nombre}`} onClick={() => controles.ingresar(p.id, -p.lote)}>
                      <Minus size={14} aria-hidden /> <span className="ik-num">{p.lote}</span>
                    </button>
                    <button type="button" className="ik-ajuste ik-ajuste-mas" aria-label={`Ingresar ${p.lote} de ${p.nombre}`} onClick={() => controles.ingresar(p.id, p.lote)}>
                      <Plus size={14} aria-hidden /> <span className="ik-num">{p.lote}</span>
                    </button>
                  </div>
                </li>
              ))}
              {visibles.length === 0 && <li className="py-8 text-center font-semibold">No hay productos en este filtro.</li>}
            </ul>
          </div>

          <div className="order-1 grid min-w-0 content-start gap-6 xl:order-2 xl:col-span-5">
            <div ref={colaRef} className="ik-tarjeta scroll-mt-20 p-5">
              <h2 className="text-[1.25rem]">Cola de despacho y fletes</h2>
              <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar órdenes">
                {FILTROS_COLA.map((f) => (
                  <button key={f.id} type="button" className="ik-pildora" aria-pressed={cola === f.id} onClick={() => setCola(f.id)}>{f.nombre}</button>
                ))}
              </div>
              <ul className="mt-4 grid max-h-[34rem] gap-3 overflow-y-auto">
                {enCola.map((p) => {
                  const obra = p.datos.entrega === "obra";
                  return (
                    <li key={p.numero} className="rounded-xl border border-slate-200 p-4" data-orden={p.numero}>
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0">
                          <span className="block font-bold leading-snug">{p.datos.nombre}</span>
                          <span className="ik-num ik-gris text-[0.76rem]">{p.numero}, {fechaHora(p.momento)}</span>
                        </p>
                        <p className="ik-num shrink-0 text-[1.1rem] font-bold">{qz(totalDePedido(p))}</p>
                      </div>
                      <p className="mt-2 flex items-start gap-2 text-[0.84rem] font-semibold">
                        {obra ? <Truck size={15} aria-hidden className="mt-0.5 shrink-0" /> : <Store size={15} aria-hidden className="mt-0.5 shrink-0" />}
                        {obra ? `${zonaDe(p.datos.zona)?.nombre}, ${p.datos.direccion}` : "Recoge en mostrador"}
                      </p>
                      <p className="ik-gris ik-num mt-1.5 text-[0.82rem]">{resumenDe(p)}</p>
                      <p className="ik-gris mt-1 text-[0.82rem]">{p.datos.pago}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={`Estado de la orden ${p.numero}`}>
                        {ESTADOS.filter((e) => obra || e.id !== "ruta").map((e) => (
                          <button key={e.id} type="button" className="ik-pildora" aria-pressed={p.estado === e.id} onClick={() => controles.mover(p.numero, e.id)}>{e.nombre}</button>
                        ))}
                      </div>
                    </li>
                  );
                })}
                {enCola.length === 0 && <li className="rounded-xl border border-slate-200 p-6 text-center font-semibold">No hay órdenes en este estado.</li>}
              </ul>
            </div>

            <div className="ik-tarjeta p-5">
              <h2 className="text-[1.1rem]">Créditos por cobrar</h2>
              <p className="ik-gris ik-num mt-1 text-[0.84rem]">Constructora Los Encinos: {qz(creditoUsado(pedidos))} utilizado</p>
              <ul className="mt-3 max-h-72 divide-y divide-slate-200 overflow-y-auto">
                {creditos.map((p) => (
                  <li key={p.numero} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <p className="min-w-0">
                      <span className="block text-[0.9rem] font-bold">{p.datos.nombre}</span>
                      <span className="ik-num ik-gris text-[0.76rem]">{p.numero}, {qz(totalDePedido(p))}</span>
                    </p>
                    <button type="button" className="ik-pildora" onClick={() => controles.abonar(p.numero)}>Registrar pago</button>
                  </li>
                ))}
                {creditos.length === 0 && <li className="py-4 text-[0.9rem] font-semibold">No hay facturas pendientes.</li>}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
