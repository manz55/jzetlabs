import { useState } from "react";
import { TECNICOS, sitioDe, usuarioDe } from "./catalogo";
import type { Control } from "./almacen";
import { ChipLlegada, ChipZona } from "./Chips";
import { EstadoVacio } from "./Piezas";
import { DIA, diaISO, diaSemana, duracion, fechaCorta, horaCorta, kilometros, llegoTarde, tiempoFacturable, tiempoTrabajado } from "./reglas";

type Rango = 1 | 7 | 14;

const RANGOS: { dias: Rango; nombre: string }[] = [
  { dias: 1, nombre: "Hoy" },
  { dias: 7, nombre: "7 días" },
  { dias: 14, nombre: "14 días" },
];

export function Asistencia({ control }: { control: Control }) {
  const { estado, ahora } = control;
  const [rango, setRango] = useState<Rango>(7);
  const [persona, setPersona] = useState("todos");
  const desde = diaISO(ahora - (rango - 1) * DIA);

  const filas = estado.jornadas
    .filter((j) => j.dia >= desde && (persona === "todos" || j.usuarioId === persona))
    .sort((a, b) => b.entrada.en - a.entrada.en);

  const trabajado = filas.reduce((s, j) => s + tiempoTrabajado(j, ahora), 0);
  const puntuales = filas.filter((j) => !llegoTarde(j)).length;

  return (
    <section aria-labelledby="titulo-asistencia" className="rn-tarjeta overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:px-6">
        <div>
          <h2 id="titulo-asistencia" className="text-lg font-extrabold">
            Registro de asistencia
          </h2>
          <p className="text-[0.82rem] text-slate-500">
            {filas.length} marcajes, {duracion(trabajado)} trabajadas y {filas.length ? Math.round((puntuales / filas.length) * 100) : 0}% de puntualidad.
          </p>
        </div>
        <div className="w-full sm:w-64">
          <label htmlFor="filtro-persona" className="rn-etiqueta">
            Persona
          </label>
          <select id="filtro-persona" value={persona} onChange={(e) => setPersona(e.target.value)} className="rn-campo">
            <option value="todos">Todo el personal técnico</option>
            {TECNICOS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto border-y border-slate-200 bg-slate-50/70 px-5 py-3 sm:px-6">
        {RANGOS.map((r) => (
          <button key={r.dias} type="button" aria-pressed={rango === r.dias} onClick={() => setRango(r.dias)} className="rn-pildora">
            {r.nombre}
          </button>
        ))}
      </div>

      {filas.length === 0 ? (
        <div className="p-5">
          <EstadoVacio texto="No hay marcajes en este rango." />
        </div>
      ) : (
        <div className="max-h-[34rem] overflow-auto">
          <table className="w-full min-w-[60rem] text-[0.82rem] tabular-nums">
            <thead className="sticky top-0 z-10 bg-white">
              <tr className="border-b border-slate-200 text-[0.68rem] uppercase tracking-wide text-slate-500">
                <th scope="col" className="py-3 pr-2 pl-6 text-left font-bold">Fecha</th>
                <th scope="col" className="px-2 py-3 text-left font-bold">Técnico</th>
                <th scope="col" className="px-2 py-3 text-left font-bold">Entrada</th>
                <th scope="col" className="px-2 py-3 text-left font-bold">Salida</th>
                <th scope="col" className="px-2 py-3 text-right font-bold">Trabajado</th>
                <th scope="col" className="px-2 py-3 text-right font-bold">Facturable</th>
                <th scope="col" className="px-2 py-3 text-right font-bold">Recorrido</th>
                <th scope="col" className="py-3 pr-6 pl-4 text-left font-bold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filas.map((j) => (
                <tr key={j.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap py-2 pr-2 pl-6 font-semibold capitalize">
                    {diaSemana(j.entrada.en)} {fechaCorta(j.entrada.en)}
                  </td>
                  <th scope="row" className="px-2 py-2 text-left">
                    <span className="block font-bold">{usuarioDe(j.usuarioId).nombre}</span>
                    <span className="block text-[0.72rem] font-medium text-slate-500">{sitioDe(j.sitioId).nombre}</span>
                  </th>
                  <td className="px-2 py-2 font-bold">{horaCorta(j.entrada.en)}</td>
                  <td className="px-2 py-2 font-bold">{j.salida ? horaCorta(j.salida.en) : <span className="font-semibold text-slate-400">{j.dia === diaISO(ahora) ? "En curso" : "Sin salida"}</span>}</td>
                  <td className="whitespace-nowrap px-2 py-2 text-right font-bold">{duracion(tiempoTrabajado(j, ahora))}</td>
                  <td className="whitespace-nowrap px-2 py-2 text-right">{duracion(tiempoFacturable(j, ahora))}</td>
                  <td className="whitespace-nowrap px-2 py-2 text-right">{j.kmInicio !== null && j.kmFin !== null ? kilometros(j.kmFin - j.kmInicio) : "—"}</td>
                  <td className="py-2 pr-6 pl-4">
                    <span className="flex flex-wrap gap-1.5">
                      <ChipLlegada jornada={j} />
                      <ChipZona marca={j.entrada} />
                      {!j.salida && j.dia !== diaISO(ahora) && <span className="rn-chip rn-error">Sin salida</span>}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
