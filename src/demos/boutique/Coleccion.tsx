import { useState } from "react";
import { CalendarDays, Clock, Gem, MapPin, ShieldCheck } from "lucide-react";
import percha from "@/assets/demo-lujo/percha.jpg";
import showroom from "@/assets/demo-lujo/butaca.jpg";
import { Pildoras, etiquetaDe } from "./Comunes";
import { FormularioConsignacion } from "./Consignar";
import type { Dialogo } from "./Dialogos";
import { CATEGORIAS, SEDES, anticipoDe, q, type Categoria } from "./datos";
import { existencias, type Controles } from "./estado";

const FILTROS = ["Todo", ...CATEGORIAS] as const;

const irASeccion = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function Coleccion({ b, alAbrir, alVerPerfil }: { b: Controles; alAbrir: (d: Dialogo) => void; alVerPerfil: () => void }) {
  const [filtro, setFiltro] = useState<"Todo" | Categoria>("Todo");
  const [postulada, setPostulada] = useState("");
  const visibles = b.piezas.filter((p) => !p.oculta && (filtro === "Todo" || p.categoria === filtro));

  return (
    <>
      <header className="border-b border-[#ECE8E1] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <p className="ms-marca">Maison Soler <span>Boutique</span></p>
          <nav className="hidden gap-7 text-sm font-semibold md:flex" aria-label="Secciones">
            {[["piezas", "Colección"], ["showroom", "Showroom"], ["consignacion", "Consignación"]].map(([id, nombre]) => (
              <button key={id} type="button" onClick={() => irASeccion(id)} className="ms-enlace">{nombre}</button>
            ))}
          </nav>
          <button type="button" onClick={() => alAbrir({ tipo: "cita", piezas: [] })} className="ms-boton ms-boton-chico">Agendar prueba</button>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-16">
        <div className="min-w-0">
          <p className="ms-sobre">Cápsula de fin de año, en showroom desde diciembre</p>
          <h1 className="ms-h1 mt-4">Piezas escogidas una por una</h1>
          <p className="mt-6 max-w-xl text-lg">Moda curada y consignación de diseñador en Ciudad de Guatemala. Cada prenda se revisa a mano, se publica con su composición y talla, y se aparta para usted con un anticipo.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => irASeccion("piezas")} className="ms-boton ms-boton-grande">Ver la colección</button>
            <button type="button" onClick={() => alAbrir({ tipo: "cita", piezas: [] })} className="ms-boton ms-boton-grande ms-boton-linea">Agendar prueba en showroom</button>
          </div>
        </div>
        <img src={percha} alt="Perchero con prendas seleccionadas en el showroom" className="aspect-[4/5] max-h-[38rem] w-full rounded-[2rem] object-cover" />
      </section>

      <section className="border-y border-[#ECE8E1] bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          {[
            { Icono: Gem, titulo: "Curaduría antes que cantidad", texto: "Entran pocas piezas por cápsula. Si no la recomendaríamos a una amiga, no llega a vitrina." },
            { Icono: ShieldCheck, titulo: "Revisión de cada prenda", texto: "Costuras, herrajes, forro y etiqueta se revisan antes de publicar precio y condición." },
            { Icono: Clock, titulo: "48 horas para decidir", texto: "Aparte con el 30% por tarjeta o transferencia. La pieza sale de la venta mientras usted decide." },
          ].map(({ Icono, titulo, texto }) => (
            <div key={titulo}>
              <Icono size={22} strokeWidth={1.25} className="text-[#6B5B45]" aria-hidden />
              <h2 className="ms-h3 mt-3">{titulo}</h2>
              <p className="mt-2">{texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="piezas" className="ms-seccion mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="ms-h2">Colección disponible</h2>
          <Pildoras nombre="Categoría" opciones={FILTROS} actual={filtro} alElegir={setFiltro} />
        </div>
        {visibles.length === 0 && <p className="ms-vacio mt-8">La siguiente cápsula de esta categoría está en revisión.</p>}
        <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((p) => {
            const { estado } = existencias(b, p);
            const libre = estado === "Disponible";
            const mia = b.misApartados.some((a) => a.piezaCodigo === p.codigo && a.estado !== "Liquidado");
            return (
              <li key={p.codigo} className="ms-tarjeta flex min-w-0 flex-col overflow-hidden">
                <div className="relative">
                  <img src={p.foto} alt={p.nombre} loading="lazy" className={`aspect-[4/5] w-full object-cover ${libre ? "" : "opacity-60 grayscale"}`} style={{ objectPosition: p.encuadre }} />
                  <span className={`ms-etiqueta ${libre ? "" : "ms-etiqueta-oscura"}`}>{etiquetaDe(b, p)}</span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <h3 className="ms-h3">{p.nombre}</h3>
                  <dl className="ms-ficha">
                    <dt>Talla</dt><dd>{p.talla}</dd>
                    <dt>Composición</dt><dd>{p.composicion}</dd>
                  </dl>
                  <p className="text-sm">{p.nota}</p>
                  <p className="ms-precio mt-auto">{q(p.precio)}</p>
                  {libre ? (
                    <div className="grid gap-2">
                      <button type="button" onClick={() => alAbrir({ tipo: "apartar", pieza: p })} className="ms-boton">Apartar pieza por 48 horas</button>
                      <button type="button" onClick={() => alAbrir({ tipo: "cita", piezas: [p.codigo] })} className="ms-boton ms-boton-linea">Agendar prueba en showroom</button>
                      <p className="text-center text-xs">Anticipo de {q(anticipoDe(p.precio))}</p>
                    </div>
                  ) : mia ? (
                    <button type="button" onClick={alVerPerfil} className="ms-boton ms-boton-linea">La tiene apartada, ver en Mi Perfil</button>
                  ) : (
                    <button type="button" disabled className="ms-boton">{estado === "Apartada" ? "Apartada por otra clienta" : "Ya encontró dueña"}</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="showroom" className="ms-seccion bg-[#ECE8E1]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <img src={showroom} alt="Sala del showroom con butaca blanca y pared de mármol" loading="lazy" className="aspect-[4/5] max-h-[36rem] w-full rounded-[2rem] object-cover" />
          <div className="min-w-0">
            <h2 className="ms-h2">Atención privada en showroom</h2>
            <p className="mt-5 max-w-lg">Escoja las piezas en línea y llegue a un probador preparado. Su estilista propone combinaciones, toma medidas y deja anotadas sus preferencias para la siguiente cápsula.</p>
            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {SEDES.map((s) => (
                <li key={s.id} className="ms-tarjeta p-5">
                  <MapPin size={18} strokeWidth={1.5} className="text-[#6B5B45]" aria-hidden />
                  <h3 className="ms-h3 mt-2">{s.nombre}</h3>
                  <p>{s.zona}, Ciudad de Guatemala</p>
                  <p className="mt-1 text-sm">{s.horario}</p>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => alAbrir({ tipo: "cita", piezas: [] })} className="ms-boton ms-boton-grande mt-7">
              <CalendarDays size={18} strokeWidth={1.5} aria-hidden /> Reservar mi hora
            </button>
          </div>
        </div>
      </section>

      <section id="consignacion" className="ms-seccion mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="min-w-0">
          <h2 className="ms-h2">Consignación de lujo</h2>
          <p className="mt-5 max-w-lg">Sus carteras, vestidos y piezas de diseñador pueden volver a usarse. Usted sigue siendo la dueña hasta que se venden.</p>
          <ol className="ms-pasos mt-8">
            {[
              ["Postule la pieza", "Cuéntenos qué es, su condición y el precio que espera."],
              ["Evaluación en showroom", "La revisamos y acordamos precio publicado y comisión."],
              ["En vitrina", "La fotografiamos y la publicamos. Usted ve su estado en Mi Perfil."],
              ["Cobro", "Al venderse, le depositamos a su banco o lo usa como saldo a favor."],
            ].map(([titulo, texto]) => (
              <li key={titulo}><div><h3 className="ms-h3">{titulo}</h3><p>{texto}</p></div></li>
            ))}
          </ol>
          <dl className="ms-cuentas mt-8">
            <div><dt>Piezas de menos de Q1,500</dt><dd>35%</dd></div>
            <div><dt>De Q1,500 a Q4,000</dt><dd>30%</dd></div>
            <div><dt>Más de Q4,000</dt><dd>25%</dd></div>
          </dl>
        </div>
        <div className="ms-tarjeta min-w-0 self-start p-6 sm:p-8">
          <h3 className="ms-h3 mb-5">Postular una pieza</h3>
          {postulada && (
            <div className="ms-aviso mb-5" role="status">
              <p>Recibimos su postulación <b>{postulada}</b>. Está en evaluación.</p>
              <button type="button" onClick={alVerPerfil} className="ms-boton ms-boton-chico ms-boton-linea">Ver estado</button>
            </div>
          )}
          <FormularioConsignacion b={b} alGuardar={setPostulada} />
        </div>
      </section>

      <footer className="border-t border-[#ECE8E1] bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 text-sm sm:px-6 md:grid-cols-3">
          <div>
            <p className="ms-marca">Maison Soler <span>Boutique</span></p>
            <p className="mt-3">Paseo Cayalá y Zona 10, Ciudad de Guatemala.</p>
            <p className="mt-1">Tarjetas con Visanet y NeoNet, transferencias BI y BAC.</p>
          </div>
          <div>
            <h2 className="ms-rotulo">Apartados</h2>
            <p className="mt-3">Anticipo del 30% y 48 horas para liquidar. Pasado el plazo, la pieza regresa a vitrina y el anticipo queda como saldo por 60 días.</p>
          </div>
          <div>
            <h2 className="ms-rotulo">Consignación y cambios</h2>
            <p className="mt-3">Las piezas se reciben por 90 días. Por ser piezas únicas, los cambios proceden solo si la prenda no coincide con lo publicado.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
