import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BadgePercent,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Landmark,
  MapPin,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { irA, useCarga, useEscalonado } from "./animar";
import {
  CATEGORIAS,
  COSTO_FLETE,
  ENVIO_GRATIS_DESDE,
  FOTOS_OPERACION,
  RUTAS,
  STOCK_CRITICO,
  UMBRAL_ESCALA,
  calcularLineas,
  precioPorCantidad,
  qz,
  type CategoriaFiltro,
  type DistStore,
  type MetodoPago,
  type Orden,
} from "./datos";
import { Foto, type Vista } from "./Piezas";

const PASOS_PEDIDO = [
  {
    numero: "01",
    titulo: "1. Arma tu pedido por caja, fardo o paquete",
    detalle:
      "Agrega las cajas que necesita tu negocio. Al llegar a 5 cajas o más de un mismo código se activa automáticamente el precio de escala.",
  },
  {
    numero: "02",
    titulo: "2. Confirma tu día de ruta sin costo de envío en pedidos mayores a Q500",
    detalle:
      "Selecciona tu tienda y dirección. Cubrimos Capital, Mixco, Villa Nueva, Amatitlán y Carretera a El Salvador con días fijos.",
  },
  {
    numero: "03",
    titulo: "3. Paga contra entrega, transferencia BI/BAC o crédito aprobado",
    detalle:
      "Recibe tu factura electrónica FEL con la mercadería, paga al piloto al descargar o reporta tu boleta desde el Portal de Tiendas.",
  },
];

const METODOS_PAGO: { id: MetodoPago; desc: string }[] = [
  { id: "Contra entrega en efectivo", desc: "Cancelas directo al piloto al recibir las cajas" },
  { id: "Transferencia BI / BAC", desc: "Depósito o transferencia antes o contra entrega" },
  { id: "Crédito 15 días", desc: "Aplica a comercios con línea de crédito aprobada" },
];

export function CatalogoView({
  store,
  carrito,
  alPoner,
  alVaciar,
  drawerAbierto,
  alCerrarDrawer,
  alIrVista,
}: {
  store: DistStore;
  carrito: Record<string, number>;
  alPoner: (productoId: string, cantidad: number) => void;
  alVaciar: () => void;
  drawerAbierto: boolean;
  alCerrarDrawer: () => void;
  alIrVista: (v: Vista, extraComercioId?: string) => void;
}) {
  const [filtro, setFiltro] = useState<CategoriaFiltro>("Todos");
  const [busqueda, setBusqueda] = useState("");
  const [ordenConfirmada, setOrdenConfirmada] = useState<Orden | null>(null);
  const cargando = useCarga(filtro, 300);
  const rejillaRef = useRef<HTMLDivElement>(null);
  useEscalonado(rejillaRef, `${filtro}-${busqueda}`, !cargando);

  const texto = busqueda.trim().toLowerCase();
  const productosFiltrados = store.productos.filter((p) => {
    const coincideCat = filtro === "Todos" || p.cat === filtro;
    const coincideTexto =
      !texto ||
      `${p.nombre} ${p.presentacion} ${p.cat} ${p.codigo}`.toLowerCase().includes(texto);
    return coincideCat && coincideTexto;
  });

  function buscarYDesplazar(e: React.FormEvent) {
    e.preventDefault();
    irA("catalogo-caja");
  }

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[90rem] items-center gap-10 px-5 py-10 sm:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:py-14">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#1E3A8A]/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
              <Package size={14} aria-hidden />
              Abastecimiento B2B por caja y fardo
            </span>
            <h1 className="mt-4 text-[1.95rem] font-extrabold leading-[1.12] tracking-tight text-[#0F172A] sm:text-[2.65rem]">
              Abastece tu tienda, minimarket o restaurante con precios de bodega por caja y entrega programada en ruta
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Consulta existencia real en bodega, obtén descuento automático desde 5 cajas por producto y programa tu despacho directo al mostrador sin intermediarios.
            </p>

            <form
              onSubmit={buscarYDesplazar}
              className="mt-6 flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-[#F1F5F9] p-2.5 sm:flex-row sm:items-center"
            >
              <label className="relative flex-1 min-w-0">
                <span className="sr-only">Buscar producto mayorista por nombre o presentación</span>
                <Search
                  size={18}
                  aria-hidden
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar arroz, aceite, agua, cloro, vasos..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
                />
              </label>
              <select
                aria-label="Filtrar categoría desde portada"
                value={filtro}
                onChange={(e) => setFiltro(e.target.value as CategoriaFiltro)}
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#0F172A] focus:border-[#1E3A8A] focus:outline-none"
              >
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-5 text-sm font-bold text-white transition hover:bg-[#172E6E] active:scale-[0.98]"
              >
                Ver precios
                <ArrowRight size={16} aria-hidden />
              </button>
            </form>

            <dl className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-[#FAFAFA] px-4 py-3.5">
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Surtido activo
                </dt>
                <dd className="mt-1 text-base font-extrabold text-[#0F172A] tabular-nums">
                  +950 códigos en inventario
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAFAFA] px-4 py-3.5">
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Logística directa
                </dt>
                <dd className="mt-1 text-base font-extrabold text-[#0F172A]">
                  Despacho en 24h en capital y municipios
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 bg-[#FAFAFA] px-4 py-3.5">
                <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Ahorro mayorista
                </dt>
                <dd className="mt-1 text-base font-extrabold text-[#D97706]">
                  Precios escalonados por volumen
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F1F5F9] shadow-lg">
              <Foto
                src={FOTOS_OPERACION.bodega}
                alt="Pasillos de bodega mayorista con tarimas y cajas listas para despacho"
                className="h-[340px] sm:h-[430px]"
                prioridad
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-md sm:absolute sm:inset-x-5 sm:bottom-5 sm:mt-0">
              <div className="min-w-0">
                <p className="text-[0.72rem] font-bold uppercase tracking-wider text-slate-500">
                  Envío gratis en ruta
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] tabular-nums">
                  Pedidos mayores a Q500
                </p>
              </div>
              <div className="min-w-0 border-l border-slate-200 pl-3">
                <p className="text-[0.72rem] font-bold uppercase tracking-wider text-slate-500">
                  Descuento automático
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#1E3A8A] tabular-nums">
                  Escala desde 5 cajas
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="como-pedir" className="scroll-mt-28 bg-[#F1F5F9] py-14 sm:py-16">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1E3A8A]">
              Proceso de abastecimiento
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Cómo pedir para tu negocio en 3 pasos
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PASOS_PEDIDO.map((paso) => (
              <article
                key={paso.numero}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A8A] text-sm font-extrabold text-white tabular-nums">
                  {paso.numero}
                </span>
                <h3 className="mt-4 text-lg font-extrabold leading-snug text-[#0F172A]">
                  {paso.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{paso.detalle}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="catalogo-caja" className="scroll-mt-28 bg-[#FAFAFA] py-14 sm:py-16">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1E3A8A]">
                Existencia y precios actualizados
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                Catálogo mayorista por caja y fardo
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Precios expresados en Quetzales con IVA incluido. Al agregar 5 o más cajas del mismo producto se aplica automáticamente el precio escala.
              </p>
            </div>

            <label className="relative w-full min-w-0 sm:w-72">
              <span className="sr-only">Filtrar catálogo por palabra clave</span>
              <Search
                size={16}
                aria-hidden
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Filtrar producto o SKU..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm font-medium text-[#0F172A] placeholder:text-slate-400 focus:border-[#1E3A8A] focus:outline-none"
              />
            </label>
          </div>

          <div
            role="group"
            aria-label="Filtrar catálogo por categoría"
            className="mt-6 flex flex-wrap gap-2"
          >
            {CATEGORIAS.map((cat) => {
              const activa = filtro === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activa}
                  onClick={() => setFiltro(cat)}
                  className={`inline-flex min-h-10 items-center rounded-full border px-4 py-2 text-sm font-bold transition ${
                    activa
                      ? "border-[#1E3A8A] bg-[#1E3A8A] text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-[#1E3A8A] hover:text-[#1E3A8A]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div
            ref={rejillaRef}
            aria-busy={cargando}
            className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {cargando
              ? Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    aria-hidden
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="aspect-[4/3] animate-pulse bg-[#F1F5F9]" />
                    <div className="grid gap-3 p-5">
                      <div className="h-4 w-1/3 animate-pulse rounded bg-[#F1F5F9]" />
                      <div className="h-5 w-4/5 animate-pulse rounded bg-[#F1F5F9]" />
                      <div className="h-16 animate-pulse rounded-xl bg-[#F1F5F9]" />
                      <div className="h-11 animate-pulse rounded-xl bg-[#F1F5F9]" />
                    </div>
                  </div>
                ))
              : productosFiltrados.map((p) => {
                  const qty = carrito[p.id] ?? 0;
                  const aplicaEscala = qty >= UMBRAL_ESCALA;
                  const bajoStock = p.stock > 0 && p.stock < STOCK_CRITICO;
                  const agotado = p.stock === 0;

                  return (
                    <article
                      key={p.id}
                      data-entra
                      className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-white transition ${
                        qty > 0
                          ? "border-[#1E3A8A] ring-1 ring-[#1E3A8A]"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="relative">
                        <Foto src={p.foto} alt={p.alt} className="aspect-[4/3]" />
                        <span className="absolute left-3 top-3 rounded-md bg-[#0F172A]/85 px-2.5 py-1 text-[0.7rem] font-bold tracking-wider text-white backdrop-blur-sm tabular-nums">
                          {p.codigo}
                        </span>
                        {aplicaEscala && (
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-[#D97706] px-2.5 py-1 text-[0.7rem] font-bold text-white shadow-sm">
                            <BadgePercent size={12} aria-hidden />
                            Escala activa
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col gap-4 p-5">
                        <div className="min-w-0">
                          <p className="text-[0.74rem] font-bold uppercase tracking-wider text-[#1E3A8A]">
                            {p.cat}
                          </p>
                          <h3 className="mt-1 text-base font-extrabold leading-snug text-[#0F172A]">
                            {p.nombre}
                          </h3>
                          <p className="mt-1 text-sm font-semibold text-slate-600">
                            {p.presentacion}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs font-bold">
                          <span
                            className={`rounded-full px-2.5 py-1 tabular-nums ${
                              agotado
                                ? "bg-red-50 text-red-700"
                                : bajoStock
                                  ? "bg-amber-50 text-[#D97706]"
                                  : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {agotado
                              ? "Sin existencia"
                              : `Existencia: ${p.stock} cajas`}
                          </span>
                          {bajoStock && (
                            <span className="text-[#D97706]">Últimas unidades</span>
                          )}
                        </div>

                        <div className="mt-auto grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-[#F1F5F9] p-3">
                          <div className="min-w-0">
                            <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-slate-500">
                              1–4 cajas
                            </span>
                            <span
                              className={`mt-0.5 block text-base font-extrabold tabular-nums ${
                                aplicaEscala
                                  ? "text-slate-400 line-through"
                                  : "text-[#0F172A]"
                              }`}
                            >
                              {qz(p.precioRegular)}
                            </span>
                          </div>
                          <div className="min-w-0 border-l border-slate-200 pl-3">
                            <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-[#D97706]">
                              5+ cajas
                            </span>
                            <span className="mt-0.5 block text-base font-extrabold text-[#1E3A8A] tabular-nums">
                              {qz(p.precioEscala)}
                            </span>
                          </div>
                        </div>

                        {agotado ? (
                          <button
                            type="button"
                            disabled
                            className="inline-flex h-11 w-full cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-400"
                          >
                            Agotado en bodega
                          </button>
                        ) : qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => alPoner(p.id, 1)}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-4 text-sm font-bold text-white transition hover:bg-[#172E6E] active:scale-[0.98]"
                          >
                            <Plus size={16} aria-hidden />
                            Agregar caja
                          </button>
                        ) : (
                          <div className="grid gap-1.5">
                            <div className="flex h-11 items-center justify-between rounded-xl border border-[#1E3A8A] bg-[#1E3A8A]/5 px-1.5">
                              <button
                                type="button"
                                aria-label={`Quitar una caja de ${p.nombre}`}
                                onClick={() => alPoner(p.id, qty - 1)}
                                className="grid h-8 w-8 place-items-center rounded-lg bg-white text-[#0F172A] shadow-sm transition hover:bg-slate-100"
                              >
                                <Minus size={15} aria-hidden />
                              </button>
                              <span className="text-sm font-extrabold text-[#0F172A] tabular-nums">
                                {qty} {qty === 1 ? "caja" : "cajas"}
                              </span>
                              <button
                                type="button"
                                aria-label={`Sumar una caja de ${p.nombre}`}
                                onClick={() =>
                                  alPoner(p.id, Math.min(p.stock, qty + 1))
                                }
                                disabled={qty >= p.stock}
                                className="grid h-8 w-8 place-items-center rounded-lg bg-[#1E3A8A] text-white shadow-sm transition hover:bg-[#172E6E] disabled:opacity-40"
                              >
                                <Plus size={15} aria-hidden />
                              </button>
                            </div>
                            {qty < UMBRAL_ESCALA && p.stock >= UMBRAL_ESCALA && (
                              <button
                                type="button"
                                onClick={() => alPoner(p.id, UMBRAL_ESCALA)}
                                className="text-center text-xs font-bold text-[#D97706] hover:underline"
                              >
                                Subir a 5 cajas y pagar {qz(p.precioEscala)} c/u
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
          </div>

          {!cargando && productosFiltrados.length === 0 && (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-base font-bold text-[#0F172A]">
                No encontramos productos con "{busqueda}".
              </p>
              <button
                type="button"
                onClick={() => {
                  setBusqueda("");
                  setFiltro("Todos");
                }}
                className="mt-3 inline-flex items-center rounded-lg bg-[#1E3A8A] px-4 py-2 text-sm font-bold text-white"
              >
                Ver todo el catálogo
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="rutas-entrega" className="scroll-mt-28 border-t border-slate-200 bg-white py-14 sm:py-16">
        <div className="mx-auto grid max-w-[90rem] items-center gap-10 px-5 sm:px-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#D97706]">
              Despacho programado sin costo &gt; Q500
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
              Rutas de entrega por sector
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Cada ruta sale puntual desde nuestro centro de distribución en Calzada Aguilar Batres con unidad cerrada y piloto asignado.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-[#F1F5F9]">
              <Foto
                src={FOTOS_OPERACION.camion}
                alt="Camión de reparto cargando cajas en plataforma logística"
                className="h-60 sm:h-64"
              />
            </div>
          </div>

          <div className="grid gap-4">
            {RUTAS.map((ruta) => (
              <div
                key={ruta.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-6 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1E3A8A] px-2.5 py-1 text-xs font-bold text-white">
                      <Truck size={13} aria-hidden />
                      {ruta.codigo}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#0F172A]">
                      {ruta.sectores}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {ruta.camion} · Piloto: <strong className="text-[#0F172A]">{ruta.piloto}</strong>
                  </p>
                </div>
                <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-left sm:text-right">
                  <span className="block text-[0.7rem] font-bold uppercase tracking-wider text-slate-500">
                    Días de despacho
                  </span>
                  <span className="mt-0.5 block text-sm font-extrabold text-[#D97706]">
                    {ruta.dias}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="credito-pagos" className="scroll-mt-28 bg-[#F1F5F9] py-14 sm:py-16">
        <div className="mx-auto max-w-[90rem] px-5 sm:px-6">
          <div className="grid items-center gap-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#1E3A8A]">
                Flexibilidad financiera para tu comercio
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl">
                Crédito a 15 días y pagos locales verificables
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Opera con factura electrónica FEL en cada despacho. Puedes cancelar al piloto en efectivo, transferir a nuestras cuentas empresariales en BI o BAC, o activar tu línea de crédito comercial a 15 días.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                <li className="flex items-start gap-2.5 text-sm font-semibold text-[#0F172A]">
                  <Banknote size={18} aria-hidden className="mt-0.5 shrink-0 text-[#1E3A8A]" />
                  Pago contra entrega en efectivo al recibir cajas
                </li>
                <li className="flex items-start gap-2.5 text-sm font-semibold text-[#0F172A]">
                  <Landmark size={18} aria-hidden className="mt-0.5 shrink-0 text-[#1E3A8A]" />
                  Cuentas monetarias Banco Industrial (BI) y BAC
                </li>
                <li className="flex items-start gap-2.5 text-sm font-semibold text-[#0F172A]">
                  <CreditCard size={18} aria-hidden className="mt-0.5 shrink-0 text-[#D97706]" />
                  Línea de crédito de Q5,000 a Q25,000 a 15 días
                </li>
                <li className="flex items-start gap-2.5 text-sm font-semibold text-[#0F172A]">
                  <CheckCircle2 size={18} aria-hidden className="mt-0.5 shrink-0 text-emerald-700" />
                  Control de saldo y boletas desde Portal de Tiendas
                </li>
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => alIrVista("portal")}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#172E6E]"
                >
                  Abrir Portal de Tiendas
                  <ArrowRight size={16} aria-hidden />
                </button>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F1F5F9]">
              <Foto
                src={FOTOS_OPERACION.tienda}
                alt="Abastecimiento de estanterías en tienda y minimarket"
                className="h-64 sm:h-80"
              />
            </div>
          </div>
        </div>
      </section>

      <DrawerPedido
        abierto={drawerAbierto}
        alCerrar={alCerrarDrawer}
        store={store}
        carrito={carrito}
        alPoner={alPoner}
        alVaciar={alVaciar}
        alConfirmada={(orden) => {
          alVaciar();
          alCerrarDrawer();
          setOrdenConfirmada(orden);
        }}
      />

      {ordenConfirmada && (
        <ModalOrdenConfirmada
          orden={ordenConfirmada}
          alCerrar={() => setOrdenConfirmada(null)}
          alPortal={() => {
            const cId = ordenConfirmada.comercioId;
            setOrdenConfirmada(null);
            alIrVista("portal", cId);
          }}
          alPanel={() => {
            setOrdenConfirmada(null);
            alIrVista("bodega");
          }}
        />
      )}
    </>
  );
}

function DrawerPedido({
  abierto,
  alCerrar,
  store,
  carrito,
  alPoner,
  alVaciar,
  alConfirmada,
}: {
  abierto: boolean;
  alCerrar: () => void;
  store: DistStore;
  carrito: Record<string, number>;
  alPoner: (id: string, n: number) => void;
  alVaciar: () => void;
  alConfirmada: (orden: Orden) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [comercioId, setComercioId] = useState(store.comercios[0]?.id ?? "la-bendicion");
  const [nuevoComercio, setNuevoComercio] = useState("");
  const [direccion, setDireccion] = useState(store.comercios[0]?.direccion ?? "");
  const [rutaId, setRutaId] = useState(store.comercios[0]?.rutaId ?? "r2");
  const [metodoPago, setMetodoPago] = useState<MetodoPago>("Contra entrega en efectivo");
  const [nota, setNota] = useState("");

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  function alCambiarComercio(val: string) {
    setComercioId(val);
    if (val === "nuevo") {
      setDireccion("");
      return;
    }
    const c = store.comercios.find((x) => x.id === val);
    if (c) {
      setDireccion(c.direccion);
      setRutaId(c.rutaId);
    }
  }

  const calculo = calcularLineas(carrito, store.productos);
  const ruta = RUTAS.find((r) => r.id === rutaId) ?? RUTAS[0];
  const faltaEnvioGratis = Math.max(0, ENVIO_GRATIS_DESDE + 1 - calculo.subtotal);
  const puedeEnviar =
    calculo.lineas.length > 0 &&
    direccion.trim().length > 4 &&
    (comercioId !== "nuevo" || nuevoComercio.trim().length > 2);

  function confirmar(e: React.FormEvent) {
    e.preventDefault();
    if (!puedeEnviar) return;
    const creada = store.crearOrden({
      comercioId,
      comercioNombreCustom: comercioId === "nuevo" ? nuevoComercio : undefined,
      direccion: direccion.trim(),
      rutaId,
      carrito,
      metodoPago,
      nota,
    });
    if (creada) {
      setNota("");
      setNuevoComercio("");
      alConfirmada(creada);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Orden de abastecimiento"
      onClose={alCerrar}
      onClick={(e) => {
        if (e.target === dialogRef.current) alCerrar();
      }}
      className="cajon"
    >
      <div className="cajon-caja flex h-full flex-col bg-[#FAFAFA] text-[#0F172A] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-[#0F172A]">Orden de Abastecimiento</h2>
            <p className="text-xs font-semibold text-slate-500 tabular-nums">
              {calculo.totalCajas} {calculo.totalCajas === 1 ? "caja" : "cajas"} seleccionadas
            </p>
          </div>
          <div className="flex items-center gap-1">
            {calculo.totalCajas > 0 && (
              <button
                type="button"
                onClick={alVaciar}
                title="Vaciar pedido"
                className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600"
              >
                <Trash2 size={16} aria-hidden />
              </button>
            )}
            <button
              type="button"
              onClick={alCerrar}
              aria-label="Cerrar panel de pedido"
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X size={20} aria-hidden />
            </button>
          </div>
        </div>

        <form onSubmit={confirmar} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {calculo.lineas.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <ShoppingCart size={28} aria-hidden className="mx-auto text-slate-300" />
                <p className="mt-3 text-sm font-bold text-[#0F172A]">
                  Tu orden aún no tiene cajas
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Agrega productos desde el catálogo por caja para calcular precios de escala y día de entrega.
                </p>
              </div>
            ) : (
              <>
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                    calculo.flete === 0
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  {calculo.flete === 0
                    ? "Envío gratis en ruta aplicado (pedido mayor a Q500)."
                    : `Te faltan ${qz(faltaEnvioGratis)} para envío sin costo (flete actual ${qz(COSTO_FLETE)}).`}
                </div>

                <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
                  {calculo.lineas.map((linea) => {
                    const prod = store.productos.find((p) => p.id === linea.productoId)!;
                    const unitario = precioPorCantidad(prod, linea.cajas);
                    const enEscala = linea.cajas >= UMBRAL_ESCALA;
                    return (
                      <li key={linea.productoId} className="grid gap-2.5 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#0F172A]">
                              {prod.nombre}
                            </p>
                            <p className="text-xs text-slate-500">
                              {prod.presentacion} ·{" "}
                              <span className="font-bold text-[#1E3A8A] tabular-nums">
                                {qz(unitario)}
                              </span>{" "}
                              c/u
                            </p>
                            {enEscala ? (
                              <span className="mt-1 inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[0.68rem] font-bold text-[#D97706]">
                                <Check size={11} aria-hidden /> Precio escala 5+ aplicado
                              </span>
                            ) : (
                              prod.stock >= UMBRAL_ESCALA && (
                                <button
                                  type="button"
                                  onClick={() => alPoner(prod.id, UMBRAL_ESCALA)}
                                  className="mt-1 text-[0.7rem] font-bold text-[#D97706] hover:underline"
                                >
                                  +{UMBRAL_ESCALA - linea.cajas} para precio escala ({qz(prod.precioEscala)})
                                </button>
                              )
                            )}
                          </div>
                          <p className="shrink-0 text-sm font-extrabold text-[#0F172A] tabular-nums">
                            {qz(unitario * linea.cajas)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-[0.72rem] text-slate-500 tabular-nums">
                            Disponible: {prod.stock} cajas
                          </span>
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-[#F1F5F9]">
                            <button
                              type="button"
                              aria-label={`Restar caja de ${prod.nombre}`}
                              onClick={() => alPoner(prod.id, linea.cajas - 1)}
                              className="grid h-8 w-8 place-items-center text-[#0F172A] hover:bg-white"
                            >
                              <Minus size={14} aria-hidden />
                            </button>
                            <span className="w-8 text-center text-xs font-extrabold tabular-nums">
                              {linea.cajas}
                            </span>
                            <button
                              type="button"
                              aria-label={`Sumar caja de ${prod.nombre}`}
                              onClick={() =>
                                alPoner(prod.id, Math.min(prod.stock, linea.cajas + 1))
                              }
                              disabled={linea.cajas >= prod.stock}
                              className="grid h-8 w-8 place-items-center text-[#0F172A] hover:bg-white disabled:opacity-40"
                            >
                              <Plus size={14} aria-hidden />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Datos de entrega y comercio
              </p>

              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <Building2 size={14} aria-hidden className="text-[#1E3A8A]" />
                  Negocio o tienda
                </span>
                <select
                  value={comercioId}
                  onChange={(e) => alCambiarComercio(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-[#FAFAFA] px-3 text-sm font-semibold text-[#0F172A]"
                >
                  {store.comercios.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                  <option value="nuevo">+ Registrar otro comercio nuevo</option>
                </select>
              </label>

              {comercioId === "nuevo" && (
                <label className="block">
                  <span className="mb-1 block text-xs font-bold text-[#0F172A]">
                    Nombre de tu tienda o restaurante
                  </span>
                  <input
                    required
                    value={nuevoComercio}
                    onChange={(e) => setNuevoComercio(e.target.value)}
                    placeholder="Ej.: Tienda El Buen Gusto · Zona 7"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A]"
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <MapPin size={14} aria-hidden className="text-[#1E3A8A]" />
                  Dirección de entrega
                </span>
                <input
                  required
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  placeholder="Calle, avenida, zona y municipio"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A]"
                />
              </label>

              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <Truck size={14} aria-hidden className="text-[#1E3A8A]" />
                  Ruta de reparto
                </span>
                <select
                  value={rutaId}
                  onChange={(e) => setRutaId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-[#FAFAFA] px-3 text-sm font-semibold text-[#0F172A]"
                >
                  {RUTAS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.sectores} ({r.dias})
                    </option>
                  ))}
                </select>
              </label>

              <p className="rounded-lg bg-[#F1F5F9] px-3 py-2 text-xs text-slate-600">
                Despacho asignado: <strong className="text-[#0F172A]">{ruta.dias}</strong> · {ruta.camion}
              </p>

              <div className="pt-1">
                <span className="mb-1.5 block text-xs font-bold text-[#0F172A]">
                  Método de pago
                </span>
                <div className="grid gap-2">
                  {METODOS_PAGO.map((m) => {
                    const activo = metodoPago === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMetodoPago(m.id)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          activo
                            ? "border-[#1E3A8A] bg-[#1E3A8A]/5"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <span className="block text-xs font-extrabold text-[#0F172A]">
                          {m.id}
                        </span>
                        <span className="mt-0.5 block text-[0.72rem] text-slate-500">
                          {m.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-bold text-[#0F172A]">
                  Observación para bodega o piloto (opcional)
                </span>
                <input
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  placeholder="Ej.: Entregar en bodega lateral antes del mediodía"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-[#0F172A]"
                />
              </label>
            </div>
          </div>

          <div className="border-t border-slate-200 bg-white px-5 py-4">
            <dl className="space-y-1.5 text-sm">
              {calculo.ahorroEscala > 0 && (
                <div className="flex justify-between text-xs font-bold text-emerald-700">
                  <dt>Ahorro por volumen (5+ cajas)</dt>
                  <dd className="tabular-nums">-{qz(calculo.ahorroEscala)}</dd>
                </div>
              )}
              <div className="flex justify-between text-xs font-semibold text-slate-500">
                <dt>Flete de ruta</dt>
                <dd className="tabular-nums">
                  {calculo.flete === 0 ? "Gratis" : qz(calculo.flete)}
                </dd>
              </div>
              <div className="flex justify-between pt-1 text-base font-extrabold text-[#0F172A]">
                <dt>Total de orden</dt>
                <dd className="tabular-nums">{qz(calculo.total)}</dd>
              </div>
            </dl>
            <button
              type="submit"
              disabled={!puedeEnviar}
              className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#B45309] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Confirmar orden de abastecimiento
              <ArrowRight size={17} aria-hidden />
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}

function ModalOrdenConfirmada({
  orden,
  alCerrar,
  alPortal,
  alPanel,
}: {
  orden: Orden;
  alCerrar: () => void;
  alPortal: () => void;
  alPanel: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-orden-confirmada"
      className="fixed inset-0 z-50 grid place-items-center bg-[#0F172A]/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 size={24} aria-hidden />
          </span>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar confirmación"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} aria-hidden />
          </button>
        </div>

        <h3 id="titulo-orden-confirmada" className="mt-4 text-xl font-extrabold text-[#0F172A]">
          Orden {orden.id} registrada en bodega
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Pedido para <strong className="text-[#0F172A]">{orden.comercioNombre}</strong> por{" "}
          <strong className="text-[#0F172A] tabular-nums">{qz(orden.total)}</strong> ({orden.metodoPago}). Ya aparece en vivo en el Portal de Tiendas y en la cola de armado de bodega.
        </p>

        <div className="mt-5 grid gap-2.5">
          <button
            type="button"
            onClick={alPortal}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-4 text-sm font-bold text-white transition hover:bg-[#172E6E]"
          >
            Seguir orden en Portal de Tiendas
            <ArrowRight size={16} aria-hidden />
          </button>
          <button
            type="button"
            onClick={alPanel}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F1F5F9] px-4 text-sm font-bold text-[#0F172A] transition hover:bg-slate-200"
          >
            Armar y despachar en Panel Bodega
          </button>
        </div>
      </div>
    </div>
  );
}
