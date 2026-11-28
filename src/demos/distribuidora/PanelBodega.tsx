import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Check,
  CheckCircle2,
  ClipboardList,
  PackagePlus,
  PhoneCall,
  Printer,
  Search,
  Truck,
  Warehouse,
  X,
} from "lucide-react";
import {
  ETIQUETA_AVANCE,
  RUTAS,
  STOCK_CRITICO,
  precioPorCantidad,
  qz,
  type DistStore,
  type EstadoOrden,
  type MetodoPago,
} from "./datos";

type FiltroCola = "todas" | "por-armar" | "en-ruta" | "entregada";
type ModalBodega = "telefonico" | "ingreso" | "manifiesto" | null;

const BADGE_ESTADO: Record<EstadoOrden, { texto: string; clase: string }> = {
  recibida: { texto: "Por armar", clase: "bg-slate-100 text-slate-700" },
  armado: { texto: "Armado en bodega", clase: "bg-amber-50 text-[#D97706]" },
  "en-ruta": { texto: "En ruta", clase: "bg-blue-50 text-[#1E3A8A]" },
  entregada: { texto: "Entregada", clase: "bg-emerald-50 text-emerald-700" },
};

export function PanelBodega({ store }: { store: DistStore }) {
  const [filtro, setFiltro] = useState<FiltroCola>("todas");
  const [buscar, setBuscar] = useState("");
  const [modal, setModal] = useState<ModalBodega>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const facturadoHoy = store.ordenes.reduce((s, o) => s + o.total, 0);
  const porArmar = store.ordenes.filter(
    (o) => o.estado === "recibida" || o.estado === "armado",
  ).length;
  const rutasActivas = new Set(
    store.ordenes.filter((o) => o.estado === "en-ruta").map((o) => o.rutaId),
  ).size;
  const criticos = store.productos
    .filter((p) => p.stock < STOCK_CRITICO)
    .sort((a, b) => a.stock - b.stock);

  const texto = buscar.trim().toLowerCase();
  const ordenesFiltradas = store.ordenes.filter((o) => {
    const coincideEstado =
      filtro === "todas"
        ? true
        : filtro === "por-armar"
          ? o.estado === "recibida" || o.estado === "armado"
          : o.estado === filtro;
    const coincideTexto =
      !texto ||
      `${o.id} ${o.comercioNombre} ${o.direccion}`.toLowerCase().includes(texto);
    return coincideEstado && coincideTexto;
  });

  const conteos: Record<FiltroCola, number> = {
    todas: store.ordenes.length,
    "por-armar": porArmar,
    "en-ruta": store.ordenes.filter((o) => o.estado === "en-ruta").length,
    entregada: store.ordenes.filter((o) => o.estado === "entregada").length,
  };

  return (
    <div className="bg-[#F1F5F9] py-6">
      <div className="mx-auto max-w-[90rem] space-y-5 px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center print:hidden">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
              Panel Bodega y Rutas
            </h1>
            <p className="text-sm text-slate-600">
              Control de armado en piso, despacho de flotilla y reposición de inventario.
            </p>
          </div>

          <div
            role="group"
            aria-label="Atajos operativos"
            className="flex flex-wrap gap-2.5"
          >
            <button
              type="button"
              onClick={() => setModal("telefonico")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#1E3A8A] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#172E6E] active:scale-[0.98]"
            >
              <PhoneCall size={15} aria-hidden />
              Crear pedido telefónico
            </button>
            <button
              type="button"
              onClick={() => setModal("ingreso")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#B45309] active:scale-[0.98]"
            >
              <PackagePlus size={15} aria-hidden />
              Registrar ingreso de contenedor/proveedor
            </button>
            <button
              type="button"
              onClick={() => setModal("manifiesto")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-extrabold text-[#0F172A] transition hover:border-[#0F172A] active:scale-[0.98]"
            >
              <Printer size={15} aria-hidden />
              Imprimir manifiesto de ruta
            </button>
          </div>
        </div>

        {aviso && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 print:hidden"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} aria-hidden className="shrink-0 text-emerald-700" />
              {aviso}
            </span>
            <button
              type="button"
              onClick={() => setAviso(null)}
              aria-label="Cerrar aviso"
              className="rounded p-1 hover:bg-emerald-100"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 print:hidden">
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
            <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <ClipboardList size={15} aria-hidden className="text-[#1E3A8A]" />
              Facturado hoy (Q)
            </dt>
            <dd className="mt-2 text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {qz(facturadoHoy)}
            </dd>
          </div>
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
            <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Boxes size={15} aria-hidden className="text-[#D97706]" />
              Órdenes por armar en bodega
            </dt>
            <dd className="mt-2 text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {porArmar}
            </dd>
          </div>
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
            <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Truck size={15} aria-hidden className="text-[#1E3A8A]" />
              Camiones en ruta
            </dt>
            <dd className="mt-2 text-2xl font-extrabold text-[#0F172A] tabular-nums">
              {rutasActivas} / {RUTAS.length}
            </dd>
          </div>
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
            <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <AlertTriangle size={15} aria-hidden className="text-[#D97706]" />
              Productos con stock crítico
            </dt>
            <dd className="mt-2 text-2xl font-extrabold text-[#D97706] tabular-nums">
              {criticos.length}
            </dd>
          </div>
        </dl>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12 print:hidden">
          <section
            aria-labelledby="titulo-cola-despacho"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white xl:col-span-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
              <div>
                <h2 id="titulo-cola-despacho" className="text-base font-extrabold text-[#0F172A]">
                  Cola de Armado y Despacho
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div role="tablist" aria-label="Filtrar órdenes" className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["todas", "Todas"],
                      ["por-armar", "Por armar"],
                      ["en-ruta", "En ruta"],
                      ["entregada", "Entregadas"],
                    ] as const
                  ).map(([id, label]) => {
                    const activa = filtro === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={activa}
                        onClick={() => setFiltro(id)}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
                          activa
                            ? "bg-[#1E3A8A] text-white"
                            : "bg-[#F1F5F9] text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {label}
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[0.68rem] tabular-nums ${
                            activa ? "bg-white/20 text-white" : "bg-white text-slate-600"
                          }`}
                        >
                          {conteos[id]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <label className="relative w-full min-w-0 sm:w-52">
                  <span className="sr-only">Buscar orden o comercio</span>
                  <Search
                    size={14}
                    aria-hidden
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={buscar}
                    onChange={(e) => setBuscar(e.target.value)}
                    placeholder="Buscar orden o tienda..."
                    className="h-9 w-full rounded-lg border border-slate-200 bg-[#FAFAFA] pl-8 pr-3 text-xs font-semibold text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <div className="hidden grid-cols-[95px_minmax(0,1.4fr)_85px_115px_125px_145px] gap-3 border-b border-slate-200 bg-[#FAFAFA] px-4 py-2.5 text-[0.7rem] font-extrabold uppercase tracking-wider text-slate-500 lg:grid">
              <span>Orden</span>
              <span>Comercio y zona</span>
              <span>Cajas</span>
              <span>Monto</span>
              <span>Pago</span>
              <span className="text-right">Avance</span>
            </div>

            <ul className="divide-y divide-slate-200 xl:max-h-[calc(100dvh-23rem)] xl:min-h-[22rem] xl:overflow-y-auto">
              {ordenesFiltradas.length === 0 && (
                <li className="p-8 text-center text-sm font-semibold text-slate-500">
                  No hay órdenes en esta pestaña.
                </li>
              )}
              {ordenesFiltradas.map((o) => {
                const cajas = o.lineas.reduce((s, l) => s + l.cajas, 0);
                const ruta = RUTAS.find((r) => r.id === o.rutaId);
                const badge = BADGE_ESTADO[o.estado];
                const accionLabel =
                  o.estado !== "entregada" ? ETIQUETA_AVANCE[o.estado] : null;

                return (
                  <li
                    key={o.id}
                    className={`grid grid-cols-1 items-center gap-3 px-4 py-3.5 lg:grid-cols-[95px_minmax(0,1.4fr)_85px_115px_125px_145px] ${
                      o.nueva ? "bg-amber-50/50" : ""
                    }`}
                  >
                    <div className="flex items-center gap-2 lg:block">
                      <span className="block text-sm font-extrabold text-[#0F172A] tabular-nums">
                        {o.id}
                      </span>
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[0.68rem] font-bold ${badge.clase}`}
                      >
                        {badge.texto}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0F172A]">
                        {o.comercioNombre}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {ruta?.sectores ?? o.direccion} · {o.fechaTexto}
                      </p>
                    </div>

                    <div className="text-sm font-bold text-[#0F172A] tabular-nums">
                      {cajas} cajas
                    </div>

                    <div className="text-sm font-extrabold text-[#0F172A] tabular-nums">
                      {qz(o.total)}
                    </div>

                    <div className="text-xs font-semibold text-slate-600">
                      {o.metodoPago}
                    </div>

                    <div className="flex justify-start lg:justify-end">
                      {accionLabel ? (
                        <button
                          type="button"
                          onClick={() => store.avanzarOrden(o.id)}
                          className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-extrabold text-white transition active:scale-[0.97] ${
                            o.estado === "recibida"
                              ? "bg-[#1E3A8A] hover:bg-[#172E6E]"
                              : o.estado === "armado"
                                ? "bg-[#D97706] hover:bg-[#B45309]"
                                : "bg-emerald-700 hover:bg-emerald-800"
                          }`}
                        >
                          {accionLabel}
                          <ArrowRight size={13} aria-hidden />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <Check size={14} aria-hidden />
                          Completada
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside className="grid min-w-0 gap-5 xl:sticky xl:top-20 xl:col-span-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F172A]">
                <Truck size={18} aria-hidden className="text-[#1E3A8A]" />
                Estado de Rutas
              </h2>
              <ul className="mt-4 grid gap-3">
                {RUTAS.map((r) => {
                  const pedidosRuta = store.ordenes.filter(
                    (o) => o.rutaId === r.id && o.estado !== "entregada",
                  );
                  const cajasRuta = pedidosRuta.reduce(
                    (s, o) => s + o.lineas.reduce((acc, l) => acc + l.cajas, 0),
                    0,
                  );
                  const pct = Math.min(100, Math.round((cajasRuta / r.capacidadCajas) * 100));
                  const enCalle = pedidosRuta.some((o) => o.estado === "en-ruta");

                  return (
                    <li
                      key={r.id}
                      className="rounded-xl border border-slate-200 bg-[#FAFAFA] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-[#0F172A]">
                          {r.nombreCorto}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[0.68rem] font-bold ${
                            enCalle
                              ? "bg-blue-50 text-[#1E3A8A]"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {enCalle ? "En ruta" : "En andén"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {r.camion} · {r.piloto}
                      </p>
                      <div className="mt-2.5 flex justify-between text-xs font-bold text-slate-600">
                        <span className="tabular-nums">
                          {cajasRuta} / {r.capacidadCajas} cajas
                        </span>
                        <span className="tabular-nums">{pct}% carga</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-[#1E3A8A] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F172A]">
                <Warehouse size={18} aria-hidden className="text-[#D97706]" />
                Reposición y Stock Bajo
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Códigos por debajo de {STOCK_CRITICO} cajas en piso.
              </p>

              {criticos.length === 0 ? (
                <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
                  Todo el inventario está por encima del mínimo operativo.
                </p>
              ) : (
                <ul className="mt-3 grid gap-2.5">
                  {criticos.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-[#0F172A]">
                          {p.nombre}
                        </p>
                        <p className="text-[0.72rem] font-semibold text-[#D97706] tabular-nums">
                          Quedan {p.stock} cajas · {p.presentacion}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          store.reabastecerProducto(p.id, 50, "Reposición rápida de piso");
                          setAviso(`Se sumaron +50 cajas de ${p.nombre} al inventario.`);
                        }}
                        className="shrink-0 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#172E6E] active:scale-[0.97]"
                      >
                        +50 cajas
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </div>

      {modal === "telefonico" && (
        <ModalPedidoTelefonico
          store={store}
          alCerrar={() => setModal(null)}
          alCreado={(id) => {
            setModal(null);
            setAviso(`Pedido telefónico ${id} agregado a la cola de armado.`);
          }}
        />
      )}

      {modal === "ingreso" && (
        <ModalIngresoProveedor
          store={store}
          alCerrar={() => setModal(null)}
          alRegistrado={(nombre, cajas) => {
            setModal(null);
            setAviso(`Ingreso registrado: +${cajas} cajas de ${nombre} disponibles en bodega.`);
          }}
        />
      )}

      {modal === "manifiesto" && (
        <ModalManifiesto store={store} alCerrar={() => setModal(null)} />
      )}
    </div>
  );
}

function ModalPedidoTelefonico({
  store,
  alCerrar,
  alCreado,
}: {
  store: DistStore;
  alCerrar: () => void;
  alCreado: (id: string) => void;
}) {
  const [comercioId, setComercioId] = useState(store.comercios[0]?.id ?? "la-bendicion");
  const [productoId, setProductoId] = useState(store.productos[0]?.id ?? "arroz-oro");
  const [cajas, setCajas] = useState(5);
  const [metodo, setMetodo] = useState<MetodoPago>("Contra entrega en efectivo");

  const comercio = store.comercios.find((c) => c.id === comercioId) ?? store.comercios[0];
  const producto = store.productos.find((p) => p.id === productoId) ?? store.productos[0];
  const unitario = precioPorCantidad(producto, cajas);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-pedido-tel"
      className="fixed inset-0 z-50 grid place-items-center bg-[#0F172A]/60 p-4 backdrop-blur-sm print:hidden"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const orden = store.crearOrden({
            comercioId: comercio.id,
            direccion: comercio.direccion,
            rutaId: comercio.rutaId,
            carrito: { [producto.id]: cajas },
            metodoPago: metodo,
            nota: "Pedido tomado por vía telefónica",
          });
          if (orden) alCreado(orden.id);
        }}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 id="titulo-pedido-tel" className="text-lg font-extrabold text-[#0F172A]">
            Crear pedido telefónico
          </h3>
          <button type="button" onClick={alCerrar} aria-label="Cerrar" className="rounded p-1 text-slate-400 hover:bg-slate-100">
            <X size={18} aria-hidden />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#0F172A]">Comercio cliente</span>
            <select
              value={comercioId}
              onChange={(e) => setComercioId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#FAFAFA] px-3 text-sm font-semibold text-[#0F172A]"
            >
              {store.comercios.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#0F172A]">Producto</span>
            <select
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#FAFAFA] px-3 text-sm font-semibold text-[#0F172A]"
            >
              {store.productos
                .filter((p) => p.stock > 0)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({p.presentacion} · disp. {p.stock})
                  </option>
                ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-[#0F172A]">Cajas</span>
              <input
                type="number"
                min={1}
                max={Math.max(1, producto.stock)}
                value={cajas}
                onChange={(e) =>
                  setCajas(Math.max(1, Math.min(producto.stock, Number(e.target.value) || 1)))
                }
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm font-bold text-[#0F172A] tabular-nums"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-[#0F172A]">Pago</span>
              <select
                value={metodo}
                onChange={(e) => setMetodo(e.target.value as MetodoPago)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-[#FAFAFA] px-2 text-xs font-bold text-[#0F172A]"
              >
                <option value="Contra entrega en efectivo">Contra entrega</option>
                <option value="Transferencia BI / BAC">BI / BAC</option>
                <option value="Crédito 15 días">Crédito 15 días</option>
              </select>
            </label>
          </div>

          <div className="rounded-xl bg-[#F1F5F9] px-3.5 py-2.5 text-sm font-bold text-[#0F172A] tabular-nums">
            Total estimado: {qz(unitario * cajas)}
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={alCerrar}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="h-10 rounded-xl bg-[#1E3A8A] px-4 text-sm font-extrabold text-white hover:bg-[#172E6E]"
          >
            Enviar a bodega
          </button>
        </div>
      </form>
    </div>
  );
}

function ModalIngresoProveedor({
  store,
  alCerrar,
  alRegistrado,
}: {
  store: DistStore;
  alCerrar: () => void;
  alRegistrado: (nombre: string, cajas: number) => void;
}) {
  const [productoId, setProductoId] = useState(store.productos[2]?.id ?? store.productos[0].id);
  const [cajas, setCajas] = useState(50);
  const [proveedor, setProveedor] = useState("Distribuidora Industrial de Alimentos");
  const [referencia, setReferencia] = useState("CONT-4418");

  const prod = store.productos.find((p) => p.id === productoId) ?? store.productos[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-ingreso-prov"
      className="fixed inset-0 z-50 grid place-items-center bg-[#0F172A]/60 p-4 backdrop-blur-sm print:hidden"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          store.reabastecerProducto(prod.id, cajas, proveedor, referencia);
          alRegistrado(prod.nombre, cajas);
        }}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 id="titulo-ingreso-prov" className="text-lg font-extrabold text-[#0F172A]">
            Ingreso de contenedor / proveedor
          </h3>
          <button type="button" onClick={alCerrar} aria-label="Cerrar" className="rounded p-1 text-slate-400 hover:bg-slate-100">
            <X size={18} aria-hidden />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#0F172A]">Producto recibido</span>
            <select
              value={productoId}
              onChange={(e) => setProductoId(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-[#FAFAFA] px-3 text-sm font-semibold text-[#0F172A]"
            >
              {store.productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.codigo} · {p.nombre} (actual: {p.stock})
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-[#0F172A]">Cantidad (cajas)</span>
              <input
                type="number"
                min={1}
                value={cajas}
                onChange={(e) => setCajas(Math.max(1, Number(e.target.value) || 1))}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm font-bold text-[#0F172A] tabular-nums"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-[#0F172A]">Póliza / Envío</span>
              <input
                required
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-[#0F172A]"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-[#0F172A]">Proveedor</span>
            <input
              required
              value={proveedor}
              onChange={(e) => setProveedor(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm text-[#0F172A]"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={alCerrar}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="h-10 rounded-xl bg-[#D97706] px-4 text-sm font-extrabold text-white hover:bg-[#B45309]"
          >
            Sumar al inventario
          </button>
        </div>
      </form>
    </div>
  );
}

function ModalManifiesto({
  store,
  alCerrar,
}: {
  store: DistStore;
  alCerrar: () => void;
}) {
  const [rutaId, setRutaId] = useState(RUTAS[1].id);
  const ruta = RUTAS.find((r) => r.id === rutaId) ?? RUTAS[0];
  const ordenesRuta = store.ordenes.filter((o) => o.rutaId === rutaId);
  const totalCajas = ordenesRuta.reduce(
    (s, o) => s + o.lineas.reduce((acc, l) => acc + l.cajas, 0),
    0,
  );
  const porCobrarEfectivo = ordenesRuta
    .filter((o) => o.metodoPago === "Contra entrega en efectivo" && o.estado !== "entregada")
    .reduce((s, o) => s + o.total, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-manifiesto"
      className="fixed inset-0 z-50 grid place-items-center bg-[#0F172A]/60 p-4 backdrop-blur-sm print:static print:bg-white print:p-0"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl print:border-0 print:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h3 id="titulo-manifiesto" className="text-lg font-extrabold text-[#0F172A]">
              Manifiesto de Carga y Despacho · {ruta.codigo}
            </h3>
            <p className="text-xs text-slate-600">
              {ruta.camion} · Piloto: {ruta.piloto} · {ruta.sectores}
            </p>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <select
              aria-label="Ruta del manifiesto"
              value={rutaId}
              onChange={(e) => setRutaId(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-[#F1F5F9] px-2.5 text-xs font-bold text-[#0F172A]"
            >
              {RUTAS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombreCorto}
                </option>
              ))}
            </select>
            <button type="button" onClick={alCerrar} aria-label="Cerrar" className="rounded p-1 text-slate-400 hover:bg-slate-100">
              <X size={18} aria-hidden />
            </button>
          </div>
        </div>

        <div className="mt-4 max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Orden</th>
                <th className="py-2">Comercio</th>
                <th className="py-2">Cajas</th>
                <th className="py-2">Pago</th>
                <th className="py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {ordenesRuta.map((o) => (
                <tr key={o.id}>
                  <td className="py-2.5 font-extrabold tabular-nums">{o.id}</td>
                  <td className="py-2.5 font-semibold text-[#0F172A]">{o.comercioNombre}</td>
                  <td className="py-2.5 tabular-nums">
                    {o.lineas.reduce((s, l) => s + l.cajas, 0)}
                  </td>
                  <td className="py-2.5 text-slate-600">{o.metodoPago}</td>
                  <td className="py-2.5 text-right font-extrabold tabular-nums">{qz(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F1F5F9] px-4 py-3 text-xs font-bold text-[#0F172A]">
          <span className="tabular-nums">Total carga: {totalCajas} cajas</span>
          <span className="tabular-nums">Efectivo por cobrar en ruta: {qz(porCobrarEfectivo)}</span>
        </div>

        <div className="mt-5 flex justify-end gap-2 print:hidden">
          <button
            type="button"
            onClick={alCerrar}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1E3A8A] px-4 text-sm font-extrabold text-white hover:bg-[#172E6E]"
          >
            <Printer size={15} aria-hidden />
            Imprimir manifiesto
          </button>
        </div>
      </div>
    </div>
  );
}
