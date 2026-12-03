import { useEffect, useState } from "react";
import { Check, Clock, MapPin, ShoppingBag } from "lucide-react";
import estudio from "@/assets/demo-cosmeticos/estudio.jpg";
import portada from "@/assets/demo-cosmeticos/academia.jpg";
import {
  CLARIDADES,
  PRODUCTOS,
  SERVICIOS,
  STOCK_BAJO,
  SUBTONOS,
  diaSemana,
  fechaCorta,
  fechasDe,
  momento,
  producto,
  quetzales,
  type Claridad,
  type Producto,
  type Subtono,
} from "./datos";
import type { Controles } from "./estado";
import type { Vista } from "./CosmeticosDemo";

type Props = { ambar: Controles; alIr: (v: Vista) => void };

const textoStock = (n: number) => (n === 0 ? "Agotado en este tono" : n === 1 ? "Queda 1 unidad" : n <= STOCK_BAJO ? `Quedan ${n} unidades` : `${n} disponibles`);

const bajar = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function Tienda({ ambar, alIr }: Props) {
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const agregar = (p: Producto, tonoId: string) => {
    const tono = p.tonos.find((t) => t.id === tonoId)!;
    setAviso(ambar.agregar(p.id, tonoId) ? `${p.nombre}, ${tono.nombre}, ya está en tu bolsa` : `Ya tienes en la bolsa todo lo disponible de ${tono.nombre}`);
  };

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-[#EDE7DF] bg-[#FAF8F5]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="am-marca">
            Ámbar <span>Cosmetics & Studio</span>
          </button>
          <nav className="hidden gap-7 text-[0.88rem] font-semibold md:flex" aria-label="Secciones">
            {[
              ["tono", "Tu tono"],
              ["productos", "Productos"],
              ["estudio", "Estudio y cursos"],
              ["visita", "Visítanos"],
            ].map(([id, texto]) => (
              <button key={id} type="button" onClick={() => bajar(id)} className="am-enlace">
                {texto}
              </button>
            ))}
          </nav>
          <button type="button" onClick={() => alIr("bolsa")} className="am-boton am-boton-chico">
            <ShoppingBag size={16} strokeWidth={1.5} aria-hidden /> Mi bolsa{ambar.resumen.enBolsa > 0 && ` (${ambar.resumen.enBolsa})`}
          </button>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
        <div className="min-w-0">
          <p className="am-sobre">Maquillaje y skincare hecho para piel guatemalteca</p>
          <h1 className="am-h1 mt-4">Tu piel, con su tono exacto</h1>
          <p className="mt-6 max-w-lg text-[1.08rem]">Una línea propia en cuatro subtonos y un estudio en Zona 10 donde te maquillamos o te enseñamos a hacerlo.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => bajar("tono")} className="am-boton am-boton-grande">
              Explorar tonos
            </button>
            <button type="button" onClick={() => bajar("estudio")} className="am-boton am-boton-grande am-boton-linea">
              Agendar maquillaje
            </button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-2 border-t border-[#EDE7DF] pt-6 text-[0.9rem] font-semibold">
            {["Envíos a todo el país", "Libre de parabenos", "Retiro gratis en Zona 10"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check size={16} strokeWidth={1.75} className="text-[#C26D53]" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>
        <img src={portada} alt="Maquillista aplicando sombra a una clienta sobre fondo claro" className="aspect-[4/5] max-h-[38rem] w-full rounded-t-full rounded-b-3xl object-cover" />
      </section>

      <BuscadorTono ambar={ambar} alAgregar={agregar} />

      <section id="productos" className="am-seccion mx-auto max-w-7xl px-5">
        <h2 className="am-h2">La línea Ámbar</h2>
        <p className="mt-3 max-w-xl">Toca un círculo para cambiar de tono. Las existencias son las del estudio en este momento.</p>
        <div className="mt-10 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {PRODUCTOS.map((p) => (
            <Tarjeta key={p.id} p={p} ambar={ambar} alAgregar={agregar} />
          ))}
        </div>
      </section>

      <section id="estudio" className="am-seccion bg-[#EDE7DF]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <h2 className="am-h2">El estudio en Zona 10</h2>
            <p className="mt-3 max-w-md">Elige fecha y hora, agrégalo a tu bolsa y confirma todo junto con tus productos.</p>
            <img src={estudio} alt="Interior del estudio con una clienta en la silla de maquillaje" className="mt-7 aspect-[4/3] w-full rounded-3xl object-cover" loading="lazy" />
          </div>
          <div className="grid min-w-0 content-start gap-5 lg:col-span-7">
            {SERVICIOS.map((s) => (
              <Servicio key={s.id} id={s.id} ambar={ambar} alAvisar={setAviso} />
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
          <h2 className="am-h3">Envíos y pagos</h2>
          <p className="mt-3">Ciudad de Guatemala {quetzales(30)}, departamentos {quetzales(45)}. Pagas por transferencia a BI o BAC, o con tarjeta por Visanet.</p>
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

      {aviso && (
        <div role="status" className="am-aviso">
          <span className="min-w-0">{aviso}</span>
          <button type="button" onClick={() => alIr("bolsa")}>
            Ver bolsa
          </button>
        </div>
      )}
    </>
  );
}

function BuscadorTono({ ambar, alAgregar }: { ambar: Controles; alAgregar: (p: Producto, tonoId: string) => void }) {
  const [tipo, setTipo] = useState<"base" | "corrector">("base");
  const [subtono, setSubtono] = useState<Subtono>("calido");
  const [claridad, setClaridad] = useState<Claridad>("Media");
  const p = producto(tipo);
  const tono = p.tonos.find((t) => t.subtono === subtono && t.claridad === claridad)!;
  const hay = ambar.existencias(p.id, tono.id);
  const cercano = p.tonos
    .filter((t) => t.subtono === subtono && t.id !== tono.id && ambar.existencias(p.id, t.id) > 0)
    .sort((a, b) => Math.abs(CLARIDADES.indexOf(a.claridad!) - CLARIDADES.indexOf(claridad)) - Math.abs(CLARIDADES.indexOf(b.claridad!) - CLARIDADES.indexOf(claridad)))[0];

  return (
    <section id="tono" className="am-seccion bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h2 className="am-h2">Encuentra tu tono</h2>
          <div className="am-pildoras mt-7" role="group" aria-label="Producto">
            {(["base", "corrector"] as const).map((t) => (
              <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)}>
                {t === "base" ? "Base" : "Corrector"}
              </button>
            ))}
          </div>
          <p className="am-pregunta">Tu subtono</p>
          <div className="mt-3 grid max-w-lg grid-cols-4 gap-2" role="group" aria-label="Subtono">
            {SUBTONOS.map((s) => (
              <button key={s.id} type="button" aria-pressed={subtono === s.id} onClick={() => setSubtono(s.id)} className="am-subtono">
                <span style={{ background: s.hex }} />
                {s.nombre}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[0.92rem]">{SUBTONOS.find((s) => s.id === subtono)!.pista}</p>
          <p className="am-pregunta">Tu claridad</p>
          <div className="am-pildoras mt-3" role="group" aria-label="Claridad">
            {CLARIDADES.map((c) => (
              <button key={c} type="button" aria-pressed={claridad === c} onClick={() => setClaridad(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <article className="min-w-0 self-start rounded-3xl bg-[#FAF8F5] p-6 sm:p-8 lg:col-span-5" aria-live="polite">
          <p className="am-sobre">Tu {tipo} recomendado</p>
          <div className="mt-5 flex items-center gap-5">
            <span className="am-muestra" style={{ background: tono.hex }} />
            <div className="min-w-0">
              <h3 className="am-h3">{tono.nombre}</h3>
              <p className="text-[0.92rem]">{p.nombre}, {p.medida}</p>
              <p className="mt-1 text-[1.5rem] font-extrabold text-[#1C1917]">{quetzales(p.precio)}</p>
            </div>
          </div>
          <p className={`am-stock mt-5 ${hay <= STOCK_BAJO ? "am-stock-bajo" : ""}`}>{textoStock(hay)}</p>
          <button type="button" disabled={!hay} onClick={() => alAgregar(p, tono.id)} className="am-boton am-boton-grande mt-4 w-full">
            {hay ? "Agregar a mi bolsa" : "Sin existencias"}
          </button>
          {!hay && cercano && (
            <button type="button" onClick={() => setClaridad(cercano.claridad!)} className="am-boton am-boton-linea mt-3 w-full">
              Ver {cercano.nombre}, el más cercano disponible
            </button>
          )}
        </article>
      </div>
    </section>
  );
}

function Tarjeta({ p, ambar, alAgregar }: { p: Producto; ambar: Controles; alAgregar: (p: Producto, tonoId: string) => void }) {
  const [tonoId, setTonoId] = useState(() => (p.tonos.find((t) => ambar.existencias(p.id, t.id) > 0) ?? p.tonos[0]).id);
  const tono = p.tonos.find((t) => t.id === tonoId)!;
  const hay = ambar.existencias(p.id, tonoId);

  return (
    <article className="am-tarjeta flex min-w-0 flex-col overflow-hidden">
      <img src={p.foto} alt={p.nombre} className="aspect-[4/5] w-full object-cover" loading="lazy" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className="am-h3">{p.nombre}</h3>
        <p className="mt-1 flex-1 text-[0.86rem]">{p.detalle}</p>
        {p.tonos.length > 1 && (
          <div className="mt-4 flex flex-wrap content-start gap-2" role="group" aria-label={`Tonos de ${p.nombre}`}>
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
        <p className="mt-3 text-[0.82rem] font-bold text-[#1C1917]">{p.tonos.length > 1 ? tono.nombre : p.medida}</p>
        <p className={`am-stock ${hay <= STOCK_BAJO ? "am-stock-bajo" : ""}`}>{textoStock(hay)}</p>
        <p className="mt-3 text-[1.3rem] font-extrabold text-[#1C1917]">{quetzales(p.precio)}</p>
        <button type="button" disabled={!hay} onClick={() => alAgregar(p, tonoId)} className="am-boton mt-2 w-full">
          {hay ? "Agregar" : "Agotado"}
        </button>
      </div>
    </article>
  );
}

function Servicio({ id, ambar, alAvisar }: { id: (typeof SERVICIOS)[number]["id"]; ambar: Controles; alAvisar: (t: string) => void }) {
  const s = SERVICIOS.find((x) => x.id === id)!;
  const fechas = fechasDe(id);
  const [fecha, setFecha] = useState(fechas[0]);
  const [elegida, setElegida] = useState<string>(s.horas[0]);
  const libres = (hora: string, dia = fecha) => ambar.cuposLibres({ servicioId: id, fecha: dia, hora });
  const hora = libres(elegida) ? elegida : (s.horas.find((h) => libres(h)) ?? elegida);
  const cupos = libres(hora);

  return (
    <article className="am-tarjeta p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <h3 className="am-h3">{s.nombre}</h3>
          <p className="mt-1 text-[0.9rem]">{s.detalle} Dura {s.duracion}.</p>
        </div>
        <p className="text-[1.5rem] font-extrabold text-[#1C1917]">{quetzales(s.precio)}</p>
      </div>
      <p className="am-pregunta">Fecha</p>
      <div className="am-pildoras mt-2" role="group" aria-label={`Fecha para ${s.corto}`}>
        {fechas.map((f) => (
          <button key={f} type="button" aria-pressed={fecha === f} onClick={() => setFecha(f)}>
            {diaSemana(f).slice(0, 3)} {fechaCorta(f).slice(0, 5)}
          </button>
        ))}
      </div>
      {s.horas.length > 1 && (
        <>
          <p className="am-pregunta">Hora</p>
          <div className="am-pildoras mt-2" role="group" aria-label={`Hora para ${s.corto}`}>
            {s.horas.map((h) => (
              <button key={h} type="button" aria-pressed={hora === h} disabled={!libres(h)} onClick={() => setElegida(h)}>
                {h}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE7DF] pt-4">
        <p className={`am-stock ${cupos <= STOCK_BAJO && s.capacidad > 1 ? "am-stock-bajo" : ""}`}>
          {!cupos ? "Sin lugar en esta fecha" : s.capacidad > 1 ? `${cupos} de ${s.capacidad} cupos libres, ${momento(hora, fecha)}` : `Disponible a las ${momento(hora, fecha)}`}
        </p>
        <button
          type="button"
          disabled={!cupos}
          onClick={() => ambar.reservar({ servicioId: id, fecha, hora }) && alAvisar(`${s.corto}, ${momento(hora, fecha)}, ya está en tu bolsa`)}
          className="am-boton"
        >
          {s.id === "curso" ? "Apartar cupo" : "Agregar cita"}
        </button>
      </div>
    </article>
  );
}
