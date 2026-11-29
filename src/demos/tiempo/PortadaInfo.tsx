import { ChevronDown } from "lucide-react";
import { ALIADOS, BANCOS_CUOTAS, PLAZOS_CUOTAS } from "./datos";
import { ICONO_ALIADO } from "./iconos";
import { Sobretitulo } from "./piezas";

export function Alianzas() {
  return (
    <section id="alianzas" className="scroll-mt-32 bg-[var(--crema)]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24">
        <Sobretitulo>Alianzas y bancos</Sobretitulo>
        <h2 className="c-serif mt-1 text-[2.2rem] leading-none sm:text-[3rem]">Su carné también sirve fuera del resort</h2>
        <p className="c-suave mt-3 max-w-2xl">Presente el carné digital en el comercio aliado o canjee sus puntos desde el portal.</p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ALIADOS.map(({ categoria, empresas }) => {
            const Icono = ICONO_ALIADO[categoria];
            return (
              <article key={categoria} className="c-tarjeta p-5">
                <h3 className="flex items-center gap-2 text-[0.95rem] font-bold">
                  <Icono size={18} className="shrink-0 text-[var(--turquesa)]" /> {categoria}
                </h3>
                <ul className="mt-3 divide-y divide-[var(--linea)]">
                  {empresas.map((e) => (
                    <li key={e.nombre} className="py-3 last:pb-0">
                      <p className="c-serif text-[1.05rem] leading-tight">{e.nombre}</p>
                      <p className="c-suave mt-0.5 text-[0.8rem]">{e.ventaja}</p>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="c-tarjeta mt-8 grid gap-6 p-6 lg:grid-cols-[1fr_2fr] lg:items-center">
          <div>
            <h3 className="c-serif text-[1.3rem] leading-tight">Financie su inscripción</h3>
            <p className="c-suave mt-1 text-[0.84rem]">
              VisaCuotas y MasterCuotas hasta {PLAZOS_CUOTAS.at(-1)} meses sin intereses.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3">
            {BANCOS_CUOTAS.map((banco) => (
              <li
                key={banco}
                className="c-serif grid min-h-16 place-items-center rounded-xl border border-[var(--linea)] px-4 py-3 text-center text-[1.15rem] font-bold"
              >
                {banco}
              </li>
            ))}
          </ul>
        </div>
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
        <h2 className="c-serif mt-1 text-[2.2rem] leading-none sm:text-[3rem]">Lo que conviene saber antes</h2>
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
