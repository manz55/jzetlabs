import { useState } from "react";
import { Clock, CreditCard, Truck } from "lucide-react";
import Armador from "./Armador";
import { Pildoras } from "./Comunes";
import Tarjeta from "./Tarjeta";
import { FILTROS, FOTO_HERO, coincideFiltro, type Filtro } from "./datos";
import type { Controles } from "./estado";

const irASeccion = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function Coleccion({ b, alAgregar }: { b: Controles; alAgregar: () => void }) {
  const [filtro, setFiltro] = useState<Filtro>("Todas");
  const visibles = b.productos.filter((p) => !p.oculto && coincideFiltro(p, filtro));

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <div className="min-w-0 lg:col-span-7">
          <p className="ae-sobre">Colección olfativa · Ciudad de Guatemala</p>
          <h1 className="ae-h1 mt-3">Aromas que dejan huella</h1>
          <p className="mt-5 max-w-xl text-base sm:text-lg">Perfumes de autor, decants de prueba y esencias puras para espacios.<br className="hidden sm:inline" /> Envíos el mismo día en la ciudad.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={() => irASeccion("catalogo")} className="ae-boton ae-boton-grande">Explorar catálogo</button>
            <button type="button" onClick={() => irASeccion("set")} className="ae-boton ae-boton-grande ae-boton-linea">Armar set de prueba</button>
          </div>
        </div>
        <img src={FOTO_HERO} alt="Frasco de vidrio ámbar con gotero sobre un pedestal de madera" className="aspect-[4/5] max-h-[32rem] w-full rounded-[2rem] object-cover lg:col-span-5" />
      </section>

      <Armador b={b} alAgregar={alAgregar} />

      <section id="catalogo" className="ae-seccion mx-auto max-w-7xl px-4 sm:px-6">
        <p className="ae-sobre">Catálogo</p>
        <h2 className="ae-h2 mt-2">Fragancias y esencias</h2>
        <div className="mt-6">
          <Pildoras nombre="Filtrar catálogo" opciones={FILTROS} actual={filtro} alElegir={setFiltro} enFila />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibles.map((p) => (
            <Tarjeta key={`${p.id}-${filtro === "Decants"}`} p={p} b={b} preferirDecant={filtro === "Decants"} alAgregar={alAgregar} />
          ))}
        </div>
        {!visibles.length && <p className="ae-vacio mt-6">Ninguna fragancia coincide con este filtro.</p>}
      </section>

      <section id="envios" className="border-y border-[var(--linea)] bg-[var(--superficie)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          {[
            { Icono: Truck, titulo: "Entrega el mismo día", texto: "Pedidos confirmados antes de las 15:00 llegan hoy a zonas 4 a 16, Mixco y Carretera a El Salvador." },
            { Icono: CreditCard, titulo: "Pague como prefiera", texto: "Transferencia a BI o BAC, tarjeta con Visanet o contra entrega en la ciudad." },
            { Icono: Clock, titulo: "Pruebe antes de comprar", texto: "Los decants de 10 ml y el set de descubrimiento le dejan vivir el aroma una semana en su piel." },
          ].map(({ Icono, titulo, texto }) => (
            <div key={titulo}>
              <Icono size={22} strokeWidth={1.25} className="text-[var(--ambar-texto)]" aria-hidden />
              <h2 className="ae-h3 mt-3">{titulo}</h2>
              <p className="mt-2">{texto}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
