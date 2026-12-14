import { useState } from "react";
import { BadgeAlert, Clock, FileWarning, LogOut, MapPinOff, Satellite, Timer, Wrench, CircleCheck, type LucideIcon } from "lucide-react";
import type { Control } from "./almacen";
import { ChipCritica } from "./Chips";
import { Dialogo, EstadoVacio } from "./Piezas";
import { alertasDe, fechaHora, haceCuanto } from "./reglas";
import type { Alerta, TipoAlerta } from "./tipos";

const ICONO: Record<TipoAlerta, LucideIcon> = {
  tardanza: Clock,
  "fuera-zona": MapPinOff,
  "sin-gps": MapPinOff,
  "gps-perdido": Satellite,
  "jornada-larga": Timer,
  "sin-salida": LogOut,
  mantenimiento: Wrench,
  tarjeta: FileWarning,
  licencia: BadgeAlert,
};

type Filtro = "abiertas" | "atendidas" | "todas";

function DialogoAtender({ alerta, alCerrar, alAtender }: { alerta: Alerta; alCerrar: () => void; alAtender: (nota: string) => void }) {
  const [nota, setNota] = useState("");
  return (
    <Dialogo titulo="Marcar alerta como atendida" detalle={alerta.titulo} alCerrar={alCerrar}>
      <div className="grid gap-4">
        <div>
          <label htmlFor="nota-alerta" className="rn-etiqueta">
            Qué se hizo
          </label>
          <textarea id="nota-alerta" rows={3} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ejemplo: se habló con el técnico y repone las horas el viernes" className="rn-campo !py-2.5" />
        </div>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button type="button" onClick={alCerrar} className="rn-boton rn-borde">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              alAtender(nota.trim() || "Revisada por administración");
              alCerrar();
            }}
            className="rn-boton rn-primario"
          >
            Registrar
          </button>
        </div>
      </div>
    </Dialogo>
  );
}

export function AlertasAdmin({ control, administrador, filtroInicial }: { control: Control; administrador: string; filtroInicial: Filtro }) {
  const { estado, ahora } = control;
  const [filtro, setFiltro] = useState<Filtro>(filtroInicial);
  const [enAtencion, setEnAtencion] = useState<Alerta | null>(null);
  const todas = alertasDe(estado, ahora);
  const abiertas = todas.filter((a) => !estado.atenciones[a.id]);
  const atendidas = todas.filter((a) => estado.atenciones[a.id]).sort((a, b) => estado.atenciones[b.id].en - estado.atenciones[a.id].en);
  const lista = (filtro === "abiertas" ? abiertas : filtro === "atendidas" ? atendidas : [...abiertas, ...atendidas]).slice(0, 40);

  const pildoras: { id: Filtro; nombre: string; n: number }[] = [
    { id: "abiertas", nombre: "Abiertas", n: abiertas.length },
    { id: "atendidas", nombre: "Atendidas", n: atendidas.length },
    { id: "todas", nombre: "Todas", n: todas.length },
  ];

  return (
    <section aria-labelledby="titulo-alertas" className="rn-tarjeta overflow-hidden">
      <div className="p-5 sm:px-6">
        <h2 id="titulo-alertas" className="text-lg font-extrabold">
          Centro de alertas
        </h2>
        <p className="text-[0.82rem] text-slate-500">Se generan solas con cada marcaje, ubicación, vehículo y documento. Las críticas aparecen primero.</p>
      </div>
      <div className="flex gap-2 overflow-x-auto border-y border-slate-200 bg-slate-50/70 px-5 py-3 sm:px-6">
        {pildoras.map((p) => (
          <button key={p.id} type="button" aria-pressed={filtro === p.id} onClick={() => setFiltro(p.id)} className="rn-pildora">
            {p.nombre}
            <span className="tabular-nums opacity-70">{p.n}</span>
          </button>
        ))}
      </div>
      {lista.length === 0 ? (
        <div className="p-5">
          <EstadoVacio texto="No hay alertas en esta lista." />
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {lista.map((a) => {
            const Icono = ICONO[a.tipo];
            const atencion = estado.atenciones[a.id];
            return (
              <li key={a.id} className="flex flex-wrap items-start gap-x-4 gap-y-3 px-5 py-4 sm:px-6">
                <span className={`grid size-10 shrink-0 place-items-center rounded-full ${atencion ? "bg-slate-100 text-slate-500" : a.critica ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>
                  <Icono size={18} strokeWidth={1.5} aria-hidden />
                </span>
                <div className="min-w-0 flex-1 basis-64">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[0.92rem] font-bold">{a.titulo}</p>
                    {!atencion && <ChipCritica critica={a.critica} />}
                  </div>
                  <p className="mt-0.5 text-[0.82rem] text-slate-600">{a.detalle}</p>
                  <p className="mt-1 text-[0.76rem] text-slate-500">{haceCuanto(a.en, ahora)}, {fechaHora(a.en)}</p>
                  {atencion && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-[0.8rem] text-emerald-900">
                      <CircleCheck size={15} aria-hidden className="mt-0.5 shrink-0" />
                      <span>
                        Atendida por {atencion.por}, {fechaHora(atencion.en)}. {atencion.nota}.
                      </span>
                    </p>
                  )}
                </div>
                {!atencion && (
                  <button type="button" onClick={() => setEnAtencion(a)} className="rn-boton rn-borde !min-h-10 shrink-0">
                    Marcar atendida
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {enAtencion && <DialogoAtender alerta={enAtencion} alCerrar={() => setEnAtencion(null)} alAtender={(nota) => control.atenderAlerta(enAtencion.id, administrador, nota)} />}
    </section>
  );
}
