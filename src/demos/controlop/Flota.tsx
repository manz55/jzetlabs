import { Gauge, Wrench } from "lucide-react";
import { Barra, Sello } from "./Comunes";
import { km, momentoDe } from "./datos";
import { avanceServicio, diasParaServicio, estadoVehiculo, restantes, type Controles, type Vehiculo } from "./estado";

const TONO = { bien: "verde", alerta: "ambar", critico: "rojo" } as const;
const ETIQUETA = { bien: "Al día", alerta: "Próximo a servicio", critico: "Servicio urgente" } as const;

const proyeccion = (v: Vehiculo) => {
  const falta = restantes(v);
  if (falta <= 0) return `Servicio vencido por ${km(-falta)}. Debe entrar a taller antes de salir a ruta.`;
  const dias = diasParaServicio(v);
  return `A este ritmo de ${v.ritmo} km/día, toca servicio ${dias === 0 ? "hoy" : dias === 1 ? "mañana" : `en ${dias} días`}.`;
};

export default function Flota({ b, alServicio }: { b: Controles; alServicio: (v: Vehiculo) => void }) {
  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {b.vehiculos.map((v) => {
        const estado = estadoVehiculo(v);
        const piloto = b.colaboradores.find((c) => c.id === v.pilotoId);
        return (
          <article key={v.id} className="co-tarjeta grid min-w-0 content-between gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="co-h2">{v.nombre}</h3>
                <p className="text-sm">Placa {v.placa}, piloto hoy: <b className="text-[var(--tinta)]">{piloto?.nombre}</b></p>
              </div>
              <Sello tono={TONO[estado]}>{ETIQUETA[estado]}</Sello>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <div><dt className="text-xs font-semibold">Kilometraje actual</dt><dd className="text-xl font-bold text-[var(--tinta)]">{km(v.km)}</dd></div>
              <div><dt className="text-xs font-semibold">Próximo servicio</dt><dd className="text-xl font-bold text-[var(--tinta)]">{km(v.proximo)}</dd></div>
            </dl>
            <div className="grid gap-2">
              <Barra valor={avanceServicio(v)} tono={estado === "bien" ? "verde" : estado === "alerta" ? "ambar" : "rojo"} />
              <p className="flex items-center justify-between gap-3 text-xs font-semibold">
                <span>{restantes(v) > 0 ? `Faltan ${km(restantes(v))}` : "Pasó el kilometraje de servicio"}</span>
                <span>{v.ultimoServicio ? `Último servicio, ${momentoDe(v.ultimoServicio)}` : `Cada ${km(v.intervalo)}`}</span>
              </p>
            </div>
            <p className="flex items-start gap-2 rounded-lg bg-[var(--fondo)] p-3 text-sm"><Gauge size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden />{proyeccion(v)}</p>
            <button type="button" onClick={() => alServicio(v)} className="co-boton co-boton-linea">
              <Wrench size={16} strokeWidth={1.5} aria-hidden /> Registrar servicio realizado
            </button>
          </article>
        );
      })}
    </section>
  );
}
