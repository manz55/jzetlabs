import { useState, type FormEvent } from "react";
import { Building2, CalendarClock, Check, CreditCard, FileCheck2, HardHat, MapPin, Search, ShieldCheck, Truck } from "lucide-react";
import { whatsappLink } from "@/data/site";
import { AMBIENTE, TIENDA, ZONAS, qz } from "./datos";
import { Logo } from "./Marca";
import { NAV } from "./navegacion";

const whatsapp = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`;

const RESPALDOS = [
  { Icono: Truck, t: "Despacho en 4 horas", x: "En Carretera a El Salvador, Pinula y zonas 15 y 16, con órdenes confirmadas antes de las 12:00." },
  { Icono: CreditCard, t: "Crédito empresarial", x: "Plazos de 15 y 30 días para constructoras y contratistas, previa evaluación." },
  { Icono: ShieldCheck, t: "Garantía de fábrica", x: "Herramienta y materiales con respaldo del fabricante y factura FEL por cada compra." },
];

export function Portada({ buscar }: { buscar: (t: string) => void }) {
  const [texto, setTexto] = useState("");
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    buscar(texto.trim());
  };
  return (
    <section id="inicio" className="bg-white">
      <div className="ik-ancho py-10 md:py-16">
        <div className="grid items-center gap-9 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div>
            <p className="ik-sobre">Distribuidor de materiales de construcción, Guatemala</p>
            <h1 className="mt-3 text-balance text-[2.35rem] sm:text-[3.3rem] xl:text-[3.7rem]">Abastecemos su obra sin atrasos.</h1>
            <p className="ik-gris mt-4 max-w-xl text-[1.04rem] leading-relaxed">
              Acero, cemento, herramienta y tubería con existencia verificada en bodega. Arme su orden en minutos, reciba factura FEL inmediata y programe el flete hasta su proyecto.
            </p>
            <form role="search" onSubmit={enviar} className="mt-6 flex max-w-xl gap-2 rounded-xl border border-slate-300 bg-white p-1.5 shadow-[0_18px_40px_-28px_rgba(15,23,42,.5)] focus-within:border-[#0F172A]">
              <Search size={20} aria-hidden className="ml-2 hidden self-center text-slate-500 sm:block" />
              <input type="search" aria-label="Buscar productos por nombre o código SKU" placeholder="Producto o SKU" value={texto} onChange={(e) => setTexto(e.target.value)} className="h-12 min-w-0 flex-1 bg-transparent px-2 text-[1rem] outline-none" />
              <button type="submit" className="ik-btn ik-rojo shrink-0">Buscar</button>
            </form>
            <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1 text-[0.84rem]">
              <span className="ik-gris mr-1 w-full sm:w-auto">Más pedidos:</span>
              {["Cemento", "Varilla", "DeWalt", "PVC"].map((x) => (
                <button key={x} type="button" className="min-h-11 rounded-md px-2.5 font-bold underline decoration-slate-300 underline-offset-4 hover:decoration-[#C81E1E]" onClick={() => buscar(x)}>
                  {x}
                </button>
              ))}
            </div>
          </div>
          <figure className="relative">
            <img src={AMBIENTE.portada} alt="Camión de plataforma cargando acero frente a una bodega" width={990} height={742} fetchPriority="high" className="block aspect-[4/3] w-full rounded-xl border border-slate-200 object-cover" />
            <figcaption className="ik-oscuro absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-lg bg-[#0F172A] px-4 py-3 text-white">
              <span className="text-[0.86rem] font-semibold">Flete propio hasta su obra</span>
              <span className="ik-num whitespace-nowrap text-[0.86rem] font-bold">desde {qz(Math.min(...ZONAS.map((z) => z.flete)))}</span>
            </figcaption>
          </figure>
        </div>

        <ul className="mt-9 grid gap-3 md:grid-cols-3">
          {RESPALDOS.map(({ Icono, t, x }) => (
            <li key={t} className="ik-tarjeta flex gap-3.5 p-4">
              <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#0F172A] text-white"><Icono size={21} /></span>
              <span>
                <b className="block text-[1rem]">{t}</b>
                <span className="ik-gris mt-0.5 block text-[0.86rem] leading-snug">{x}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Empresas({ verPortal }: { verPortal: () => void }) {
  return (
    <section id="empresas" className="scroll-mt-16">
      <div className="ik-ancho grid items-center gap-9 py-12 md:py-16 lg:grid-cols-2">
        <img src={AMBIENTE.tienda} alt="Pasillo de bodega con estantes de materiales" width={1200} height={900} loading="lazy" className="block aspect-[4/3] w-full rounded-xl border border-slate-200 object-cover" />
        <div>
          <p className="ik-sobre">Constructoras y maestros de obra</p>
          <h2 className="mt-1 text-[1.9rem] sm:text-[2.4rem]">Una cuenta que avanza al ritmo de su proyecto</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {[
              { Icono: FileCheck2, t: "Factura FEL inmediata", x: "Emitida con su orden, a su NIT, y enviada a su correo." },
              { Icono: Building2, t: "Crédito empresarial", x: "Una línea para comprar hoy y pagar a 15 o 30 días." },
              { Icono: HardHat, t: "Soporte técnico en obra", x: "Asesores que le ayudan a cuantificar y a elegir medidas y grados." },
              { Icono: CalendarClock, t: "Despachos por etapas", x: "Programe entregas según el avance y evite material almacenado." },
            ].map(({ Icono, t, x }) => (
              <li key={t}>
                <Icono size={22} aria-hidden className="text-[#C81E1E]" />
                <h3 className="mt-2 text-[1.02rem]">{t}</h3>
                <p className="ik-gris mt-1 text-[0.9rem] leading-relaxed">{x}</p>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" className="ik-btn ik-rojo" onClick={verPortal}>
              <HardHat size={18} aria-hidden /> Entrar al portal de contratistas
            </button>
            <a className="ik-btn ik-linea" target="_blank" rel="noopener noreferrer" href={whatsapp("Hola, Industek. Quiero solicitar crédito empresarial.\nEmpresa:\nNIT:\nCompra mensual estimada:")}>
              Solicitar crédito empresarial
            </a>
            <a className="ik-btn ik-linea" target="_blank" rel="noopener noreferrer" href={whatsapp("Hola, Industek. Necesito soporte técnico para cuantificar materiales de mi obra.")}>
              Hablar con soporte técnico
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Cobertura() {
  return (
    <section id="cobertura" className="ik-alterna scroll-mt-16">
      <div className="ik-ancho py-12 md:py-16">
        <p className="ik-sobre">Logística propia</p>
        <h2 className="mt-1 text-[1.9rem] sm:text-[2.4rem]">Flete y tiempos de despacho por zona</h2>
        <p className="ik-gris mt-2 max-w-2xl text-[0.95rem]">Los despachos en 4 horas aplican a órdenes confirmadas antes de las 12:00 en día hábil. Recoger en mostrador no tiene costo.</p>
        <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="ik-tarjeta self-start overflow-hidden">
            <table className="w-full text-left text-[0.86rem]">
              <thead className="bg-[#0F172A] text-white">
                <tr>
                  <th scope="col" className="px-3 py-3 font-bold sm:px-4">Zona</th>
                  <th scope="col" className="px-2 py-3 font-bold sm:px-4">Despacho</th>
                  <th scope="col" className="px-3 py-3 text-right font-bold sm:px-4">Flete</th>
                </tr>
              </thead>
              <tbody>
                {ZONAS.map((z) => (
                  <tr key={z.id} className="border-t border-slate-200">
                    <th scope="row" className="px-3 py-3 font-semibold sm:px-4">{z.nombre}</th>
                    <td className="ik-gris px-2 py-3 sm:px-4">{z.plazo}</td>
                    <td className="ik-num whitespace-nowrap px-3 py-3 text-right font-bold sm:px-4">{qz(z.flete)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ik-tarjeta self-start overflow-hidden">
            <img src={AMBIENTE.entrega} alt="Camión de reparto y auxiliar con chaleco durante una entrega" width={1200} height={900} loading="lazy" className="block aspect-[16/10] w-full object-cover" />
            <div className="p-4 sm:p-5">
              <h3 className="text-[1.08rem]">Para despachar sin contratiempos</h3>
              <ul className="mt-3 grid gap-2.5 text-[0.9rem]">
                {[
                  "Indique en su orden si ingresa camión, picop o requiere acarreo.",
                  "Designe a una persona que reciba, cuente y firme el envío.",
                  "Prepare un área seca o tarimas para descargar el cemento.",
                ].map((x) => (
                  <li key={x} className="flex gap-2.5"><Check size={18} aria-hidden className="mt-0.5 shrink-0 text-[#15803d]" /> {x}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SalaDeVentas() {
  return (
    <section id="sala" className="scroll-mt-16">
      <div className="ik-ancho grid gap-8 py-12 md:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <p className="ik-sobre">Sala de ventas y bodega</p>
          <h2 className="mt-1 text-[1.9rem] sm:text-[2.4rem]">Recoja hoy mismo, sin costo</h2>
          <p className="mt-5 flex gap-3"><MapPin size={20} aria-hidden className="mt-1 shrink-0 text-[#C81E1E]" /> <span><b className="block">{TIENDA.direccion}</b><span className="ik-gris text-[0.9rem]">Parqueo para clientes y área de carga para picop.</span></span></p>
          <dl className="mt-5 divide-y divide-slate-200 border-y border-slate-200 text-[0.94rem]">
            {[
              ["Lunes a viernes", "7:00 a 17:30"],
              ["Sábado", "7:00 a 13:00"],
              ["Domingo", "Cerrado"],
            ].map(([dia, hora]) => (
              <div key={dia} className="flex justify-between gap-4 py-2.5"><dt>{dia}</dt><dd className="ik-num font-bold">{hora}</dd></div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={TIENDA.mapa} target="_blank" rel="noopener noreferrer" className="ik-btn ik-navy"><MapPin size={18} aria-hidden /> Cómo llegar</a>
            <a href={whatsapp("Hola, Industek. Quiero cotizar materiales.")} target="_blank" rel="noopener noreferrer" className="ik-btn ik-linea">Cotizar por WhatsApp</a>
          </div>
        </div>
        <iframe title="Mapa de la sala de ventas en el kilómetro 14.5 de Carretera a El Salvador" src={`${TIENDA.mapa}&output=embed`} className="h-80 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] lg:h-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      </div>
    </section>
  );
}

export function Pie() {
  return (
    <footer className="ik-oscuro bg-[#0F172A] text-white">
      <div className="ik-ancho py-10">
        <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-[0.9rem] leading-relaxed text-slate-300">Materiales de construcción, acero, herramienta y plomería para obras en Carretera a El Salvador y la zona metropolitana.</p>
            <nav className="mt-4 flex flex-wrap gap-x-5 text-[0.86rem] font-semibold" aria-label="Secciones">
              {NAV.map(([href, texto]) => <a key={href} href={href} className="inline-flex min-h-11 items-center text-slate-200 hover:underline">{texto}</a>)}
            </nav>
          </div>
          <div className="divide-y divide-slate-700 border-y border-slate-700">
            {[
              ["Condiciones de venta", "Precios en quetzales con IVA incluido, sujetos a cambio sin previo aviso. La orden queda confirmada cuando un asesor valida existencia, total y hora de despacho."],
              ["Cambios y devoluciones", "Herramienta con factura y empaque original dentro de 8 días. Cemento, acero cortado y material a la medida se revisan al momento de recibirlos."],
              ["Privacidad de sus datos", "Su nombre, NIT, correo y dirección se utilizan únicamente para preparar, entregar y facturar sus órdenes. No se venden ni se comparten con terceros."],
            ].map(([t, x]) => (
              <details key={t}>
                <summary className="flex min-h-12 cursor-pointer items-center text-[0.92rem] font-bold">{t}</summary>
                <p className="pb-4 text-[0.86rem] leading-relaxed text-slate-300">{x}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-[0.78rem] text-slate-400">
          <p>© {new Date().getFullYear()} {TIENDA.nombre}. Marcas registradas de sus propietarios. Imágenes con fines ilustrativos.</p>
          <a className="inline-flex min-h-11 items-center font-semibold text-slate-200 underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={whatsappLink("Hola, Joshua. Vi la página de Industek y quiero una así para mi ferretería.")}>
            Sitio desarrollado por Jzet Labs
          </a>
        </div>
      </div>
    </footer>
  );
}
