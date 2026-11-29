import { ChevronDown, CreditCard } from "lucide-react";
import {
  ALIADOS,
  BANCOS_ALIADOS,
  MARCAS_CUOTAS,
  PLAZOS_CUOTAS,
  PUNTOS_POR_DOLAR,
  QUETZALES_POR_PUNTO_EN_COMERCIOS,
} from "./datos";
import { ICONO_ALIADO } from "./iconos";
import { Sobretitulo } from "./piezas";

export function Alianzas() {
  return (
    <section id="alianzas" className="scroll-mt-32 bg-[var(--crema)]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24">
        <Sobretitulo>Alianzas</Sobretitulo>
        <h2 className="c-serif mt-1 text-[2.2rem] leading-none sm:text-[3rem]">Su carné en la mesa, en el aire y en el parque</h2>
        <p className="c-suave mt-3 max-w-2xl">Muestre el pase QR antes de pagar o canjee sus puntos desde el portal del socio.</p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALIADOS.map(({ categoria, ventaja, marcas }) => {
            const Icono = ICONO_ALIADO[categoria];
            return (
              <article key={categoria} className="c-tarjeta flex flex-col p-5 sm:p-6">
                <h3 className="flex items-center gap-3 text-[1rem] font-bold">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#ccfbf1] text-[#115e59]">
                    <Icono size={20} />
                  </span>
                  {categoria}
                </h3>
                <ul className="mt-4 grid grid-cols-2 gap-2">
                  {marcas.map((marca) => (
                    <li
                      key={marca}
                      className="c-serif grid min-h-14 place-items-center rounded-xl border border-[var(--linea)] px-2 py-2 text-center text-[0.95rem] font-bold leading-tight"
                    >
                      {marca}
                    </li>
                  ))}
                </ul>
                <p className="c-suave mt-auto pt-4 text-[0.84rem] font-semibold">{ventaja}</p>
              </article>
            );
          })}
          <article className="flex flex-col justify-center rounded-[1.125rem] bg-[var(--carbon)] p-6 text-white">
            <CreditCard size={26} className="text-[#f59e0b]" />
            <h3 className="c-serif mt-3 text-[1.5rem] leading-tight">Pague con su carné y acumule puntos</h3>
            <p className="mt-2 text-[0.88rem] text-white/75">
              En comercios aliados suma 1 punto por cada Q{QUETZALES_POR_PUNTO_EN_COMERCIOS} de consumo. En reservas pagadas con
              dinero suma {PUNTOS_POR_DOLAR} puntos por cada dólar.
            </p>
          </article>
        </div>

        <h3 className="c-serif mt-14 text-[1.7rem] leading-tight">Bancos aliados</h3>
        <p className="c-suave mt-1 text-[0.88rem]">
          Financie su inscripción o sus vacaciones hasta {PLAZOS_CUOTAS.at(-1)} meses sin intereses.
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BANCOS_ALIADOS.map((banco) => (
            <li key={banco.nombre} className="c-tarjeta overflow-hidden">
              <div className="grid h-32 place-items-center px-5">
                <img
                  src={banco.logo}
                  alt={banco.nombre}
                  width={banco.ancho}
                  height={banco.alto}
                  loading="lazy"
                  className="h-auto max-w-full"
                />
              </div>
              <span aria-hidden className="block h-1.5 w-full" style={{ background: banco.franja }} />
              <div className="flex flex-wrap items-center gap-1.5 px-5 py-4">
                {MARCAS_CUOTAS.map((marca) => (
                  <span key={marca} className="c-insignia border border-[var(--linea)]">
                    {marca}
                  </span>
                ))}
                <p className="c-suave w-full text-[0.76rem] font-semibold">
                  Hasta {PLAZOS_CUOTAS.at(-1)} meses sin intereses
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const PREGUNTAS = [
  {
    pregunta: "¿Cómo funcionan los puntos?",
    respuesta:
      "Su nivel le asigna una cantidad de puntos al año. Cada noche cuesta puntos según el resort, el día de la semana y la temporada; el portal le muestra el total de sus fechas antes de confirmar.",
  },
  {
    pregunta: "¿Puedo reservar sin gastar mis puntos?",
    respuesta:
      "Sí. Puede pagar la estadía con tarjeta, VisaCuotas, MasterCuotas o efectivo en sala, y ese pago le acredita puntos nuevos. También puede combinar puntos y dinero, o comprar paquetes de puntos desde el portal.",
  },
  {
    pregunta: "¿Puedo prestar mi semana a un familiar?",
    respuesta:
      "Sí. Las personas de su grupo familiar viajan con solo estar registradas. Para ceder una estadía a alguien que viajará sin usted, solicite un pase de invitado y el Club lo valida.",
  },
  {
    pregunta: "¿La membresía se puede heredar?",
    respuesta:
      "El contrato puede pasar a un beneficiario registrado. El cambio de titular se tramita en la Oficina Zona 10 con la documentación legal que corresponda.",
  },
  {
    pregunta: "¿Cuál es la vigencia?",
    respuesta:
      "El contrato dura 15 años. Los puntos tienen fecha de vencimiento visible en el portal y, según su nivel, pueden trasladarse al año siguiente.",
  },
  {
    pregunta: "¿Qué cubre la cuota de mantenimiento?",
    respuesta:
      "Limpieza, jardines, piscinas, reparaciones de villas, seguridad y administración de los resorts. No cubre alimentos, consumos personales ni traslados que no estén incluidos en su nivel.",
  },
  {
    pregunta: "¿Qué pasa si me atraso con el mantenimiento?",
    respuesta:
      "El Club puede restringir nuevas reservas hasta que regularice el pago. Puede reportar su boleta desde el portal para que se verifique.",
  },
];

export function Preguntas() {
  return (
    <section id="preguntas" className="mx-auto max-w-3xl scroll-mt-32 px-5 py-16 sm:py-24">
      <div className="text-center">
        <Sobretitulo>Preguntas frecuentes</Sobretitulo>
        <h2 className="c-serif mt-1 text-[2.2rem] leading-none sm:text-[3rem]">Antes de inscribirse</h2>
      </div>
      <div className="mt-10 grid gap-3">
        {PREGUNTAS.map(({ pregunta, respuesta }) => (
          <details key={pregunta} name="preguntas" className="c-tarjeta group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[0.98rem] font-bold [&::-webkit-details-marker]:hidden">
              {pregunta}
              <ChevronDown size={18} className="shrink-0 text-[var(--turquesa)] transition-transform group-open:rotate-180" />
            </summary>
            <p className="c-suave px-5 pb-5 text-[0.9rem]">{respuesta}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
