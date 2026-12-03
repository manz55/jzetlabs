import { useState } from "react";
import { Building2, MapPin, Receipt, RotateCcw, ShoppingCart } from "lucide-react";
import {
  CONSTRUCTORA, TIENDA, creditoUsado, entero, esDeConstructora, fechaHora, nombreEstado, porCobrar, producto, qz,
  soloFecha, totalDePedido, unidades, zonaDe, type Pedido,
} from "./datos";

const FILTROS = ["Todas", "Por pagar", "Pagadas"] as const;
type Filtro = (typeof FILTROS)[number];

type Props = {
  pedidos: Pedido[];
  enCarrito: number;
  volverAPedir: (p: Pedido) => void;
  verPedido: () => void;
  irACatalogo: () => void;
};

export default function Contratistas({ pedidos, enCarrito, volverAPedir, verPedido, irACatalogo }: Props) {
  const [filtro, setFiltro] = useState<Filtro>("Todas");
  const propios = pedidos.filter(esDeConstructora);
  const usado = creditoUsado(pedidos);
  const disponible = CONSTRUCTORA.limite - usado;
  const avance = Math.min(100, (usado / CONSTRUCTORA.limite) * 100);
  const lista = propios.filter((p) => filtro === "Todas" || (filtro === "Pagadas" ? p.pagado : !p.pagado));
  const proximo = propios.filter(porCobrar).sort((a, b) => a.momento - b.momento)[0];
  const obras = propios.filter((p, i) => p.datos.entrega === "obra" && propios.findIndex((x) => x.datos.referencia === p.datos.referencia) === i);

  return (
    <section className="ik-alterna !border-t-0">
      <div className="ik-ancho py-8 md:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="ik-sobre">Cuenta de constructora</p>
            <h1 className="mt-1 text-[1.7rem] sm:text-[2.2rem]">{CONSTRUCTORA.nombre}</h1>
            <p className="ik-gris ik-num mt-1 text-[0.92rem]">NIT {CONSTRUCTORA.nit}, {CONSTRUCTORA.encargado}, {CONSTRUCTORA.cargo.toLowerCase()}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {enCarrito > 0 && (
              <button type="button" className="ik-btn ik-rojo" onClick={verPedido}>
                <ShoppingCart size={18} aria-hidden /> Pedido en curso ({enCarrito})
              </button>
            )}
            <button type="button" className="ik-btn ik-linea" onClick={irACatalogo}>Cotizar otros materiales</button>
          </div>
        </div>

        <div className="ik-tarjeta mt-6 p-5 sm:p-6">
          <h2 className="text-[1.1rem]">Línea de crédito autorizada</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              ["Límite aprobado", qz(CONSTRUCTORA.limite)],
              ["Saldo utilizado", qz(usado)],
              ["Crédito disponible", qz(disponible)],
            ].map(([titulo, valor]) => (
              <div key={titulo} className="min-w-0">
                <dt className="ik-gris text-[0.84rem] font-semibold">{titulo}</dt>
                <dd className="ik-num mt-1 text-[1.7rem] font-bold leading-tight">{valor}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label="Crédito utilizado" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(avance)}>
            <div className="h-full rounded-full bg-[#0F172A] transition-[width] duration-500" style={{ width: `${avance}%` }} />
          </div>
          <p className="ik-gris ik-num mt-3 text-[0.84rem]">
            {Math.round(avance)} % utilizado, plazo de {CONSTRUCTORA.plazo} días.
            {proximo && ` Próximo vencimiento: ${soloFecha(proximo.momento + CONSTRUCTORA.plazo * 86_400_000)} por ${qz(totalDePedido(proximo))}.`}
          </p>
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[1.3rem]">Historial de compras y facturas</h2>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar facturas">
                {FILTROS.map((f) => (
                  <button key={f} type="button" className="ik-pildora" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>{f}</button>
                ))}
              </div>
            </div>
            <ul className="mt-4 grid gap-4">
              {lista.map((p) => (
                <li key={p.numero} className="ik-tarjeta p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-bold"><Receipt size={17} aria-hidden className="shrink-0 text-[#C81E1E]" /> <span className="ik-num">{p.numero}</span></p>
                      <p className="ik-gris ik-num mt-1 text-[0.82rem]">{fechaHora(p.momento)}, Factura FEL a NIT {p.datos.nit}</p>
                    </div>
                    <p className="text-right">
                      <span className="ik-num block text-[1.35rem] font-bold">{qz(totalDePedido(p))}</span>
                      <span className={`ik-etiqueta ${p.pagado ? "ik-bien" : porCobrar(p) ? "ik-alerta" : "ik-neutro"}`}>{p.pagado ? "Pagada" : porCobrar(p) ? "Por pagar a crédito" : "Pago al entregar"}</span>
                    </p>
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-[0.9rem] font-semibold">
                    <MapPin size={16} aria-hidden className="mt-0.5 shrink-0 text-slate-500" />
                    {p.datos.entrega === "obra" ? `${p.datos.referencia}, ${zonaDe(p.datos.zona)?.nombre}` : "Recogido en mostrador"}
                  </p>
                  <ul className="mt-3 divide-y divide-slate-200 border-t border-slate-200 text-[0.86rem]">
                    {p.lineas.map((l) => (
                      <li key={l.id} className="flex justify-between gap-3 py-2">
                        <span className="min-w-0">{producto(l.id).nombre}</span>
                        <span className="ik-num ik-gris shrink-0">{entero(l.n)} {unidades(producto(l.id), l.n)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
                    <span className="ik-gris text-[0.84rem]">{nombreEstado(p.estado)}</span>
                    <button type="button" className="ik-btn ik-navy" onClick={() => volverAPedir(p)}>
                      <RotateCcw size={17} aria-hidden /> Volver a pedir
                    </button>
                  </div>
                </li>
              ))}
              {lista.length === 0 && <li className="ik-tarjeta p-6 text-center font-semibold">No hay facturas en este filtro.</li>}
            </ul>
          </div>

          <aside className="grid min-w-0 content-start gap-6 xl:col-span-4">
            <div className="ik-tarjeta p-5">
              <h2 className="flex items-center gap-2 text-[1.1rem]"><Building2 size={19} aria-hidden className="text-[#C81E1E]" /> Obras activas</h2>
              <ul className="mt-3 divide-y divide-slate-200">
                {obras.map((p) => (
                  <li key={p.datos.referencia} className="py-3">
                    <p className="font-bold">{p.datos.referencia}</p>
                    <p className="ik-gris text-[0.84rem]">{p.datos.direccion}</p>
                    <p className="ik-num ik-gris mt-1 text-[0.84rem]">Flete {qz(zonaDe(p.datos.zona)?.flete ?? 0)}, última compra {soloFecha(p.momento)}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="ik-tarjeta p-5">
              <h2 className="text-[1.1rem]">Pagos a su cuenta</h2>
              <p className="ik-gris mt-2 text-[0.9rem] leading-relaxed">Transferencia desde Banco Industrial o BAC indicando el número de orden, o tarjeta Visanet y NeoNet en el mostrador de {TIENDA.direccion}.</p>
              <a className="ik-btn ik-linea mt-4 w-full" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Hola, Industek. Soy de ${CONSTRUCTORA.nombre}, NIT ${CONSTRUCTORA.nit}. Quiero consultar mi estado de cuenta.`)}`}>
                Pedir estado de cuenta
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
