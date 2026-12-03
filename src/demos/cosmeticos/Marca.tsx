import { useState } from "react";
import { Clock, Droplets, MapPin, Rabbit, ShieldCheck } from "lucide-react";
import estudio from "@/assets/demo-cosmeticos/estudio.jpg";
import portada from "@/assets/demo-cosmeticos/academia.jpg";
import { EXPERIENCIAS, PRODUCTOS, STOCK_BAJO, quetzales, type Categoria, type Producto } from "./datos";
import type { Controles } from "./estado";
import type { Interes } from "./Solicitar";
import type { Vista } from "./CosmeticosDemo";

const CATEGORIAS: ("Toda la línea" | Categoria)[] = ["Toda la línea", "Rostro", "Color", "Cuidado"];

const PILARES = [
  { Icono: Droplets, titulo: "Hecha para clima húmedo", texto: "En Guatemala la piel suda aunque amanezca fresco. Por eso las texturas son ligeras, transpiran y no se cuartean a media tarde." },
  { Icono: Rabbit, titulo: "Libre de crueldad", texto: "Ni los productos ni sus ingredientes se prueban en animales. Las pruebas las hacemos en piel de personas que se ofrecen a usarlos." },
  { Icono: ShieldCheck, titulo: "Revisión dermatológica", texto: "Cada fórmula pasa por revisión dermatológica antes de salir, y en la ficha de cada producto ves sus activos sin letra pequeña." },
];

const bajar = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function Marca({ ambar, alIr, alSolicitar }: { ambar: Controles; alIr: (v: Vista) => void; alSolicitar: (i: Interes) => void }) {
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-[#EDE7DF] bg-[#FAF8F5]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="am-marca">
            Ámbar <span>Cosmetics & Studio</span>
          </button>
          <nav className="hidden gap-7 text-[0.88rem] font-semibold md:flex" aria-label="Secciones">
            {[
              ["sobre", "Sobre Ámbar"],
              ["catalogo", "Catálogo"],
              ["estudio", "El estudio"],
              ["visita", "Visítanos"],
            ].map(([id, texto]) => (
              <button key={id} type="button" onClick={() => bajar(id)} className="am-enlace">
                {texto}
              </button>
            ))}
          </nav>
          <button type="button" onClick={() => alIr("perfil")} className="am-boton am-boton-chico">
            Mi Perfil VIP
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
        <div className="min-w-0">
          <p className="am-sobre">Maquillaje, skincare y estudio en Zona 10</p>
          <h1 className="am-h1 mt-4">Belleza con tiempo para escucharte</h1>
          <p className="mt-6 max-w-lg text-[1.08rem]">Antes de venderte un tono queremos verlo en tu piel. Mira la línea con calma, pide asesoría y nosotras te confirmamos.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => bajar("catalogo")} className="am-boton am-boton-grande">
              Conocer el catálogo
            </button>
            <button type="button" onClick={() => bajar("estudio")} className="am-boton am-boton-grande am-boton-linea">
              Ver experiencias
            </button>
          </div>
        </div>
        <img src={portada} alt="Maquillista aplicando sombra a una clienta sobre fondo claro" className="aspect-[4/5] max-h-[38rem] w-full rounded-t-full rounded-b-3xl object-cover" />
      </section>

      <section id="sobre" className="am-seccion bg-white">
        <div className="mx-auto max-w-7xl px-5">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <img src={estudio} alt="Interior del estudio Ámbar con una clienta en la silla" className="aspect-[4/3] w-full rounded-3xl object-cover" loading="lazy" />
            <div className="min-w-0">
              <h2 className="am-h2">Sobre Ámbar</h2>
              <p className="mt-5">Somos una marca guatemalteca que nació en la silla de maquillaje. Veíamos clientas con bases dos tonos arriba, compradas por foto, que a las tres horas ya brillaban o se habían oxidado.</p>
              <p className="mt-4">Armamos una línea corta en cuatro subtonos y un estudio donde probarla. Preferimos que apartes menos y te quede bien.</p>
            </div>
          </div>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {PILARES.map(({ Icono, titulo, texto }) => (
              <li key={titulo} className="rounded-3xl bg-[#FAF8F5] p-6">
                <Icono size={26} strokeWidth={1.25} className="text-[#C26D53]" aria-hidden />
                <h3 className="am-h3 mt-4">{titulo}</h3>
                <p className="mt-2 text-[0.94rem]">{texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="catalogo" className="am-seccion mx-auto max-w-7xl px-5">
        <h2 className="am-h2">El catálogo, con todo a la vista</h2>
        <p className="mt-3 max-w-xl">Elige el tono que te llama y solicítalo. El estudio revisa existencia, te asesora y te lo aparta.</p>
        <div className="am-pildoras mt-6" role="group" aria-label="Categoría">
          {CATEGORIAS.map((c) => (
            <button key={c} type="button" aria-pressed={categoria === c} onClick={() => setCategoria(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {PRODUCTOS.filter((p) => categoria === CATEGORIAS[0] || p.categoria === categoria).map((p) => (
            <Detalle key={p.id} p={p} ambar={ambar} alSolicitar={alSolicitar} />
          ))}
        </div>
      </section>

      <section id="estudio" className="am-seccion bg-[#EDE7DF]">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="am-h2">Experiencias en el estudio</h2>
          <p className="mt-3 max-w-xl">Atendemos con cita en Zona 10, una clienta por cabina. Pide tu fecha y te confirmamos la hora.</p>
          <div className="mt-10 grid gap-6">
            {EXPERIENCIAS.map((e, i) => (
              <article key={e.id} className="am-tarjeta grid overflow-hidden md:grid-cols-2">
                <img src={e.foto} alt={e.nombre} className={`h-64 w-full object-cover md:h-full ${i % 2 ? "md:order-2" : ""}`} loading="lazy" />
                <div className="min-w-0 p-6 sm:p-9">
                  <h3 className="am-h3 !text-[1.9rem]">{e.nombre}</h3>
                  <p className="mt-2 font-bold text-[#1C1917]">
                    {e.duracion}, {quetzales(e.precio)}
                  </p>
                  <p className="mt-4">{e.vivencia}</p>
                  <p className="am-rotulo mt-5">Incluye</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.94rem] marker:text-[#C26D53]">
                    {e.incluye.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => alSolicitar({ tipo: "cita", experienciaId: e.id })} className="am-boton mt-6">
                    Solicitar fecha en estudio
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="visita" className="am-seccion mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-3">
        <div>
          <h2 className="am-h3">Visítanos</h2>
          <p className="mt-3 flex gap-2">
            <MapPin size={18} strokeWidth={1.5} className="mt-1 shrink-0 text-[#C26D53]" aria-hidden /> 13 calle 3-40, zona 10, Ciudad de Guatemala
          </p>
          <p className="mt-2 flex gap-2">
            <Clock size={18} strokeWidth={1.5} className="mt-1 shrink-0 text-[#C26D53]" aria-hidden /> Lunes a sábado, de 9:00 a 18:00
          </p>
        </div>
        <div>
          <h2 className="am-h3">Pagos y entregas</h2>
          <p className="mt-3">Pagas al confirmar, por transferencia a BI o BAC, o con tarjeta por Visanet. Retiras en el estudio o coordinamos el envío contigo.</p>
        </div>
        <div>
          <h2 className="am-h3">Cambios y citas</h2>
          <p className="mt-3">Cambiamos tu tono dentro de 8 días si el producto está casi nuevo. Las citas se mueven sin costo avisando 24 horas antes.</p>
        </div>
      </section>

      <footer className="border-t border-[#EDE7DF] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-5 py-6 text-[0.85rem]">
          <p>© {new Date().getFullYear()} Ámbar Cosmetics & Studio</p>
          <p>Precios en quetzales con IVA incluido</p>
        </div>
      </footer>
    </>
  );
}

function Detalle({ p, ambar, alSolicitar }: { p: Producto; ambar: Controles; alSolicitar: (i: Interes) => void }) {
  const [tonoId, setTonoId] = useState(() => (p.tonos.find((t) => t.id === ambar.ficha.tonoId) ?? p.tonos[0]).id);
  const tono = p.tonos.find((t) => t.id === tonoId)!;
  const hay = ambar.existencias(p.id, tonoId);

  return (
    <article className="am-tarjeta grid min-w-0 content-start overflow-hidden sm:grid-cols-[13rem_1fr]">
      <img src={p.foto} alt={p.nombre} className="h-60 w-full object-cover sm:h-full" loading="lazy" />
      <div className="flex min-w-0 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="am-h3">{p.nombre}</h3>
          <p className="text-[1.25rem] font-extrabold text-[#1C1917]">{quetzales(p.precio)}</p>
        </div>
        <p className="mt-2 text-[0.92rem]">{p.resumen}</p>
        <p className="am-rotulo mt-4">Activos clave</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {p.activos.map((a) => (
            <li key={a} className="am-chip">{a}</li>
          ))}
        </ul>
        <dl className="am-ficha mt-4">
          <dt>Acabado</dt>
          <dd>{p.acabado}</dd>
          <dt>Piel</dt>
          <dd>{p.pieles.length === 5 ? "Todo tipo de piel" : p.pieles.join(", ")}</dd>
          <dt>Uso</dt>
          <dd>{p.uso}</dd>
          <dt>Medida</dt>
          <dd>{p.medida}</dd>
        </dl>
        {p.tonos.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={`Tonos de ${p.nombre}`}>
            {p.tonos.map((t) => (
              <button
                key={t.id}
                type="button"
                title={t.nombre}
                aria-label={ambar.existencias(p.id, t.id) ? t.nombre : `${t.nombre}, agotado`}
                aria-pressed={t.id === tonoId}
                onClick={() => setTonoId(t.id)}
                className={`am-swatch ${ambar.existencias(p.id, t.id) ? "" : "am-swatch-agotado"}`}
                style={{ backgroundColor: t.hex }}
              />
            ))}
          </div>
        )}
        <p className="mt-3 text-[0.86rem] font-bold text-[#1C1917]">{tono.nombre}</p>
        <p className={`am-stock ${hay <= STOCK_BAJO ? "am-stock-bajo" : ""}`}>
          {hay === 0 ? "Sin existencia hoy, pide que te avisemos" : hay <= STOCK_BAJO ? "Últimas unidades en el estudio" : "Disponible en el estudio"}
        </p>
        <button type="button" onClick={() => alSolicitar({ tipo: "apartado", productoId: p.id, tonoId })} className="am-boton mt-4">
          Solicitar asesoría y apartar tono
        </button>
      </div>
    </article>
  );
}
