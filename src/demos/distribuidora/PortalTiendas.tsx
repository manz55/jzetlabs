import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Landmark,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import { RUTAS, qz, type DistStore, type EstadoOrden, type Factura } from "./datos";

const PASOS_RUTA: { id: EstadoOrden; paso: string }[] = [
  { id: "recibida", paso: "1. Orden recibida" },
  { id: "armado", paso: "2. Armado en bodega" },
  { id: "en-ruta", paso: "3. Camión en ruta" },
  { id: "entregada", paso: "4. Entregado en tienda" },
];

export function PortalTiendas({
  store,
  comercioActivoId,
  alCambiarComercio,
  alRepetirPedido,
  alIrCatalogo,
}: {
  store: DistStore;
  comercioActivoId: string;
  alCambiarComercio: (id: string) => void;
  alRepetirPedido: (lineas: { productoId: string; cajas: number }[]) => void;
  alIrCatalogo: () => void;
}) {
  const [facturaBoleta, setFacturaBoleta] = useState<Factura | null>(null);
  const [avisoBoleta, setAvisoBoleta] = useState<string | null>(null);

  const comercio =
    store.comercios.find((c) => c.id === comercioActivoId) ?? store.comercios[0];
  const ordenesComercio = store.ordenes.filter((o) => o.comercioId === comercio.id);
  const [ordenSeleccionadaId, setOrdenSeleccionadaId] = useState<string>("");

  const ordenActiva =
    ordenesComercio.find((o) => o.id === ordenSeleccionadaId) ?? ordenesComercio[0] ?? null;

  const ruta =
    RUTAS.find((r) => r.id === (ordenActiva?.rutaId ?? comercio.rutaId)) ?? RUTAS[0];
  const facturasComercio = store.facturas.filter((f) => f.comercioId === comercio.id);

  const creditoDisponible = Math.max(0, comercio.limiteCredito - comercio.saldoActual);
  const pctUso =
    comercio.limiteCredito > 0
      ? Math.min(100, Math.round((comercio.saldoActual / comercio.limiteCredito) * 100))
      : 0;

  const indicePaso = ordenActiva
    ? PASOS_RUTA.findIndex((p) => p.id === ordenActiva.estado)
    : -1;

  return (
    <div className="bg-[#FAFAFA] py-8 sm:py-10">
      <div className="mx-auto max-w-[90rem] space-y-6 px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1E3A8A]">
              Portal B2B de Compras
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              {comercio.nombre}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} aria-hidden className="text-[#1E3A8A]" />
                {comercio.direccion}
              </span>
              <span>Contacto: <strong className="text-[#0F172A]">{comercio.contacto}</strong></span>
            </p>
          </div>

          <label className="w-full shrink-0 sm:w-80">
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Building2 size={13} aria-hidden className="text-[#1E3A8A]" />
              Comercio activo
            </span>
            <select
              value={comercio.id}
              onChange={(e) => {
                alCambiarComercio(e.target.value);
                setOrdenSeleccionadaId("");
              }}
              className="h-11 w-full rounded-xl border border-slate-200 bg-[#F1F5F9] px-3 text-sm font-bold text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
            >
              {store.comercios.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </label>
        </div>

        {avisoBoleta && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={18} aria-hidden className="shrink-0 text-emerald-700" />
              {avisoBoleta}
            </span>
            <button
              type="button"
              onClick={() => setAvisoBoleta(null)}
              aria-label="Cerrar aviso"
              className="rounded p-1 hover:bg-emerald-100"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0F172A]">
                  Estado del Pedido en Ruta
                </h2>
                <p className="text-sm text-slate-500">
                  Seguimiento sincronizado con bodega y despacho en tiempo real.
                </p>
              </div>
              {ordenesComercio.length > 1 && (
                <select
                  aria-label="Seleccionar pedido del comercio"
                  value={ordenActiva?.id ?? ""}
                  onChange={(e) => setOrdenSeleccionadaId(e.target.value)}
                  className="h-10 rounded-lg border border-slate-200 bg-[#F1F5F9] px-3 text-sm font-bold text-[#0F172A]"
                >
                  {ordenesComercio.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} · {qz(o.total)} ({o.fechaTexto})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {!ordenActiva ? (
              <div className="py-10 text-center">
                <Package size={32} aria-hidden className="mx-auto text-slate-300" />
                <p className="mt-3 text-base font-bold text-[#0F172A]">
                  Aún no hay pedidos registrados para este comercio
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Arma tu primer pedido por caja desde el Catálogo Mayorista.
                </p>
                <button
                  type="button"
                  onClick={alIrCatalogo}
                  className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-[#1E3A8A] px-4 text-sm font-bold text-white"
                >
                  Ir al Catálogo Mayorista
                  <ArrowRight size={15} aria-hidden />
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F1F5F9] p-4">
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-sm font-extrabold text-white tabular-nums">
                      {ordenActiva.id}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#0F172A]">
                        {ordenActiva.fechaTexto} · {ordenActiva.metodoPago}
                      </p>
                      <p className="text-xs font-semibold text-slate-500">
                        Entrega: {ordenActiva.direccion}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => alRepetirPedido(ordenActiva.lineas)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#D97706] px-4 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#B45309] active:scale-[0.98]"
                  >
                    <RefreshCw size={14} aria-hidden />
                    Repetir último pedido
                  </button>
                </div>

                <div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
                    {PASOS_RUTA.map((etapa, idx) => {
                      const completado = idx <= indicePaso;
                      const actual = idx === indicePaso;
                      return (
                        <div
                          key={etapa.id}
                          className={`rounded-xl border p-3 transition ${
                            actual
                              ? "border-[#1E3A8A] bg-[#1E3A8A]/5 ring-1 ring-[#1E3A8A]"
                              : completado
                                ? "border-emerald-200 bg-emerald-50/70"
                                : "border-slate-200 bg-white opacity-60"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`grid h-6 w-6 place-items-center rounded-full text-xs font-extrabold ${
                                actual
                                  ? "bg-[#1E3A8A] text-white"
                                  : completado
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {completado && !actual ? (
                                <Check size={13} aria-hidden />
                              ) : (
                                idx + 1
                              )}
                            </span>
                            {actual && (
                              <span className="rounded bg-[#D97706] px-1.5 py-0.5 text-[0.65rem] font-extrabold uppercase text-white">
                                En curso
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-xs font-extrabold text-[#0F172A]">
                            {etapa.paso}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#FAFAFA] p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#1E3A8A]/10 text-[#1E3A8A]">
                      <Truck size={20} aria-hidden />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Unidad y piloto asignado
                      </p>
                      <p className="text-sm font-extrabold text-[#0F172A]">
                        {ruta.camion} · Piloto: {ruta.piloto}
                      </p>
                      <p className="text-xs text-slate-600">
                        {ruta.nombreCorto} · Días: {ruta.dias}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#0F172A] tabular-nums">
                    <Phone size={13} aria-hidden className="text-[#1E3A8A]" />
                    {ruta.telefonoPiloto}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-[#0F172A]">
                    Desglose de cajas del pedido
                  </h3>
                  <ul className="mt-2.5 divide-y divide-slate-200 rounded-xl border border-slate-200">
                    {ordenActiva.lineas.map((l) => {
                      const prod = store.productos.find((p) => p.id === l.productoId);
                      return (
                        <li
                          key={l.productoId}
                          className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#0F172A]">
                              <span className="tabular-nums">{l.cajas}</span> ×{" "}
                              {prod?.nombre ?? l.productoId}
                            </p>
                            <p className="text-xs text-slate-500">
                              {prod?.presentacion} ·{" "}
                              <span className="tabular-nums">{qz(l.precioUnitario)}</span> c/u
                            </p>
                          </div>
                          <span className="shrink-0 font-extrabold text-[#0F172A] tabular-nums">
                            {qz(l.cajas * l.precioUnitario)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F1F5F9] px-4 py-3 text-sm">
                    <span className="font-semibold text-slate-600">
                      Flete: {ordenActiva.flete === 0 ? "Gratis" : qz(ordenActiva.flete)}
                    </span>
                    <span className="text-base font-extrabold text-[#0F172A] tabular-nums">
                      Total: {qz(ordenActiva.total)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="flex min-w-0 flex-col gap-6 xl:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#0F172A]">
                    Estado de Cuenta y Línea de Crédito
                  </h2>
                  <p className="text-sm text-slate-500">Plazo autorizado a 15 días</p>
                </div>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#1E3A8A]/10 text-[#1E3A8A]">
                  <CreditCard size={20} aria-hidden />
                </span>
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-[#F1F5F9] p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Crédito disponible
                  </dt>
                  <dd className="mt-1 text-xl font-extrabold text-[#1E3A8A] tabular-nums">
                    {qz(creditoDisponible)}
                  </dd>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#FAFAFA] p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Saldo actual
                  </dt>
                  <dd className="mt-1 text-xl font-extrabold text-[#0F172A] tabular-nums">
                    {qz(comercio.saldoActual)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4">
                <div className="flex justify-between text-xs font-bold text-slate-600">
                  <span>Uso de línea aprobada</span>
                  <span className="tabular-nums">
                    {pctUso}% de {qz(comercio.limiteCredito)}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#F1F5F9]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      pctUso > 80 ? "bg-[#D97706]" : "bg-[#1E3A8A]"
                    }`}
                    style={{ width: `${pctUso}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-[#FAFAFA] px-3.5 py-2.5 text-xs text-slate-600">
                <ShieldCheck size={16} aria-hidden className="shrink-0 text-emerald-700" />
                Transferencias directas a cuentas monetarias BI o BAC para liberar cupo al instante.
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0F172A]">
                  <FileText size={17} aria-hidden className="text-[#1E3A8A]" />
                  Facturas recientes
                </h3>
                {facturasComercio.some((f) => f.estado === "Pendiente") && (
                  <button
                    type="button"
                    onClick={() =>
                      setFacturaBoleta(
                        facturasComercio.find((f) => f.estado === "Pendiente") ?? null,
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#172E6E]"
                  >
                    <Landmark size={13} aria-hidden />
                    Reportar boleta de transferencia
                  </button>
                )}
              </div>

              {facturasComercio.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No hay facturas registradas aún para este comercio.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-200">
                  {facturasComercio.map((f) => (
                    <li
                      key={f.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#0F172A] tabular-nums">
                          {f.id} · <span className="font-semibold text-slate-600">{f.ordenId}</span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {f.fecha} · {f.metodoPago}
                          {f.boleta ? ` · Boleta ${f.boleta}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-extrabold text-[#0F172A] tabular-nums">
                          {qz(f.monto)}
                        </span>
                        {f.estado === "Pendiente" ? (
                          <button
                            type="button"
                            onClick={() => setFacturaBoleta(f)}
                            className="rounded-lg border border-[#D97706] bg-amber-50 px-2.5 py-1 text-xs font-bold text-[#D97706] hover:bg-[#D97706] hover:text-white"
                          >
                            Reportar boleta
                          </button>
                        ) : (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              f.estado === "Pagada"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-blue-50 text-[#1E3A8A]"
                            }`}
                          >
                            {f.estado}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      {facturaBoleta && (
        <ModalBoleta
          factura={facturaBoleta}
          alCerrar={() => setFacturaBoleta(null)}
          alEnviar={(banco, boleta) => {
            store.reportarBoleta(comercio.id, facturaBoleta.id, banco, boleta);
            setAvisoBoleta(
              `Boleta ${banco}-${boleta} reportada para la factura ${facturaBoleta.id}. Saldo actualizado.`,
            );
            setFacturaBoleta(null);
          }}
        />
      )}
    </div>
  );
}

function ModalBoleta({
  factura,
  alCerrar,
  alEnviar,
}: {
  factura: Factura;
  alCerrar: () => void;
  alEnviar: (banco: "BI" | "BAC", boleta: string) => void;
}) {
  const [banco, setBanco] = useState<"BI" | "BAC">("BI");
  const [boleta, setBoleta] = useState("");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-boleta"
      className="fixed inset-0 z-50 grid place-items-center bg-[#0F172A]/60 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!boleta.trim()) return;
          alEnviar(banco, boleta.trim());
        }}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 id="titulo-modal-boleta" className="text-lg font-extrabold text-[#0F172A]">
            Reportar boleta de transferencia
          </h3>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Factura <strong className="text-[#0F172A] tabular-nums">{factura.id}</strong> por{" "}
          <strong className="text-[#1E3A8A] tabular-nums">{qz(factura.monto)}</strong>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["BI", "BAC"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBanco(b)}
              className={`h-11 rounded-xl border text-sm font-extrabold transition ${
                banco === b
                  ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                  : "border-slate-200 bg-[#F1F5F9] text-[#0F172A]"
              }`}
            >
              {b === "BI" ? "Banco Industrial (BI)" : "BAC Credomatic"}
            </button>
          ))}
        </div>

        <label className="mt-4 block">
          <span className="mb-1 block text-xs font-bold text-[#0F172A]">
            Número de boleta o autorización
          </span>
          <input
            required
            value={boleta}
            onChange={(e) => setBoleta(e.target.value)}
            placeholder="Ej.: 9045182"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#0F172A]"
          />
        </label>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={alCerrar}
            className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="h-11 rounded-xl bg-[#D97706] px-5 text-sm font-extrabold text-white hover:bg-[#B45309]"
          >
            Registrar boleta
          </button>
        </div>
      </form>
    </div>
  );
}
