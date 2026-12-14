import { useState } from "react";
import { Phone } from "lucide-react";
import { TECNICOS, actividadDe, sitioDe } from "./catalogo";
import type { Control } from "./almacen";
import { ChipLlegada, ChipZona } from "./Chips";
import { Mapa, type PuntoTecnico } from "./Mapa";
import { Cronometro, EstadoVacio, Inicial } from "./Piezas";
import { alertasAbiertas, duracion, evaluarZona, fechaCorta, haceCuanto, horaCorta, jornadaDeHoy, segmentoActual, tiempoTrabajado } from "./reglas";
import type { Jornada, Usuario } from "./tipos";

type Filtro = "todos" | "turno" | "sin-marcar" | "alerta";

const FILTROS: { id: Filtro; nombre: string }[] = [
  { id: "todos", nombre: "Todos" },
  { id: "turno", nombre: "En turno" },
  { id: "sin-marcar", nombre: "Sin marcar" },
  { id: "alerta", nombre: "Con alerta" },
];

type Fila = { usuario: Usuario; jornada: Jornada | null; alertas: number };

function estadoDeFila({ jornada }: Fila) {
  if (!jornada) return { texto: "Sin marcar", clase: "rn-neutro" };
  if (jornada.salida) return { texto: "Cerró jornada", clase: "rn-neutro" };
  return { texto: "En turno", clase: "rn-ok" };
}

function Ubicacion({ control, fila }: { control: Control; fila: Fila }) {
  const { jornada, usuario } = fila;
  const posicion = control.estado.posiciones[usuario.id];
  if (!jornada || jornada.salida) return <span className="text-slate-400">Sin seguimiento</span>;
  if (jornada.gpsPerdidoDesde !== null) return <span className="rn-chip rn-error">Sin GPS desde las {horaCorta(jornada.gpsPerdidoDesde)}</span>;
  if (!posicion) return <span className="rn-chip rn-aviso">Sin ubicación</span>;
  const sitioId = segmentoActual(jornada)?.sitioId ?? jornada.sitioId;
  const { enZona } = evaluarZona(posicion, sitioId);
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <ChipZona marca={{ ...jornada.entrada, sinGps: false, enZona }} />
      <span className="text-[0.74rem] text-slate-500">{haceCuanto(posicion.en, control.ahora)}</span>
    </span>
  );
}

function Detalle({ control, fila }: { control: Control; fila: Fila }) {
  const { jornada, usuario } = fila;
  const posicion = control.estado.posiciones[usuario.id];
  return (
    <section aria-label={`Detalle de ${usuario.nombre}`} className="rn-tarjeta rn-entra p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Inicial nombre={usuario.nombre} tamano="size-11" />
          <div className="min-w-0">
            <h3 className="truncate text-[1rem] font-extrabold">{usuario.nombre}</h3>
            <p className="truncate text-[0.8rem] text-slate-500">{usuario.puesto}, {usuario.zona}</p>
          </div>
        </div>
        <a href={`tel:${usuario.telefono.replace("-", "")}`} className="rn-boton rn-borde !min-h-10 shrink-0 !px-3.5">
          <Phone size={15} strokeWidth={1.5} aria-hidden />
          {usuario.telefono}
        </a>
      </div>
      {posicion && (
        <p className="mt-3 text-[0.8rem] text-slate-600">
          Última posición {posicion.lat.toFixed(5)}, {posicion.lng.toFixed(5)}, precisión de {posicion.precision} m, {haceCuanto(posicion.en, control.ahora)}.
        </p>
      )}
      {jornada ? (
        <ol className="mt-4 grid gap-2.5 border-t border-slate-100 pt-4">
          {jornada.segmentos.map((s) => {
            const a = actividadDe(s.actividad);
            return (
              <li key={s.id} className="flex items-center gap-3 text-[0.82rem]">
                <span className={`grid size-8 shrink-0 place-items-center rounded-full ${s.hasta === null ? "bg-[#1D4ED8] text-white" : "bg-slate-100 text-slate-600"}`}>
                  <a.Icono size={15} strokeWidth={1.5} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{a.nombre}</span>
                  <span className="block truncate text-slate-500">{sitioDe(s.sitioId).nombre}</span>
                </span>
                <span className="shrink-0 text-right text-slate-600">
                  {horaCorta(s.desde)} a {s.hasta ? horaCorta(s.hasta) : "ahora"}
                  <span className="block font-bold text-[#0E1A2B]">{s.hasta === null ? <Cronometro desde={s.desde} /> : duracion(s.hasta - s.desde)}</span>
                </span>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="mt-4">
          <EstadoVacio texto={`Aún no marca entrada. Turno de ${usuario.turnoInicio} a ${usuario.turnoFin}.`} />
        </div>
      )}
    </section>
  );
}

export function EnVivo({ control }: { control: Control }) {
  const { estado, ahora } = control;
  const abiertas = alertasAbiertas(estado, ahora);
  const filas: Fila[] = TECNICOS.map((usuario) => ({
    usuario,
    jornada: jornadaDeHoy(estado, usuario.id, ahora),
    alertas: abiertas.filter((a) => a.usuarioId === usuario.id).length,
  }));
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [elegidoId, setElegidoId] = useState<string>(filas.find((f) => f.jornada && !f.jornada.salida)?.usuario.id ?? filas[0].usuario.id);

  const cuenta = (f: Filtro) =>
    filas.filter((x) => (f === "todos" ? true : f === "turno" ? x.jornada && !x.jornada.salida : f === "sin-marcar" ? !x.jornada : x.alertas > 0)).length;
  const visibles = filas.filter((x) => (filtro === "todos" ? true : filtro === "turno" ? x.jornada && !x.jornada.salida : filtro === "sin-marcar" ? !x.jornada : x.alertas > 0));
  const elegido = filas.find((f) => f.usuario.id === elegidoId) ?? filas[0];

  const puntos: PuntoTecnico[] = filas
    .filter((f) => f.jornada && !f.jornada.salida)
    .map((f) => {
      const posicion = estado.posiciones[f.usuario.id] ?? null;
      const j = f.jornada as Jornada;
      const sitioId = segmentoActual(j)?.sitioId ?? j.sitioId;
      const fuera = posicion ? evaluarZona(posicion, sitioId).enZona === false : false;
      const tono = fuera ? "error" : j.gpsPerdidoDesde !== null || !posicion ? "aviso" : "ok";
      return { id: f.usuario.id, nombre: f.usuario.nombre, posicion, tono };
    });

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <section aria-labelledby="titulo-envivo" className="rn-tarjeta overflow-hidden xl:col-span-7">
        <div className="p-5 sm:px-6">
          <h2 id="titulo-envivo" className="text-lg font-extrabold">
            Personal técnico hoy
          </h2>
          <p className="text-[0.82rem] text-slate-500">{fechaCorta(ahora)}. Toque a una persona para ver su ruta del día.</p>
        </div>
        <div className="flex gap-2 overflow-x-auto border-y border-slate-200 bg-slate-50/70 px-5 py-3 sm:px-6">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)} className="rn-pildora">
              {f.nombre}
              <span className="tabular-nums opacity-70">{cuenta(f.id)}</span>
            </button>
          ))}
        </div>
        {visibles.length === 0 ? (
          <div className="p-5">
            <EstadoVacio texto="Nadie coincide con este filtro." />
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibles.map((f) => {
              const e = estadoDeFila(f);
              const j = f.jornada;
              const seg = j ? segmentoActual(j) : null;
              const activo = elegido.usuario.id === f.usuario.id;
              return (
                <li key={f.usuario.id}>
                  <button
                    type="button"
                    aria-pressed={activo}
                    onClick={() => setElegidoId(f.usuario.id)}
                    className={`grid w-full min-w-0 gap-x-4 gap-y-2 px-5 py-3.5 text-left transition sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] md:items-center ${activo ? "bg-blue-50/70" : "hover:bg-slate-50"}`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Inicial nombre={f.usuario.nombre} />
                      <span className="min-w-0">
                        <span className="block truncate text-[0.9rem] font-bold">{f.usuario.nombre}</span>
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className={`rn-chip ${e.clase}`}>{e.texto}</span>
                          {f.alertas > 0 && <span className="rn-chip rn-error">{f.alertas} {f.alertas === 1 ? "alerta" : "alertas"}</span>}
                        </span>
                      </span>
                    </span>
                    <span className="min-w-0 text-[0.82rem]">
                      {j ? (
                        <>
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold">Entrada {horaCorta(j.entrada.en)}</span>
                            <ChipLlegada jornada={j} />
                          </span>
                          <span className="mt-0.5 block truncate text-slate-500">
                            {seg ? (
                              <>
                                {actividadDe(seg.actividad).nombre}, <Cronometro desde={seg.desde} />
                              </>
                            ) : (
                              `Trabajó ${duracion(tiempoTrabajado(j, ahora))}`
                            )}
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-500">Turno de {f.usuario.turnoInicio} a {f.usuario.turnoFin}</span>
                      )}
                    </span>
                    <span className="min-w-0 text-[0.82rem]">
                      <span className="block truncate font-semibold">{seg ? `${sitioDe(seg.sitioId).nombre}, ${sitioDe(seg.sitioId).zona}` : j ? sitioDe(j.sitioId).nombre : "Sin sitio"}</span>
                      <span className="mt-0.5 block">
                        <Ubicacion control={control} fila={f} />
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="grid min-w-0 content-start gap-6 xl:col-span-5">
        <Mapa puntos={puntos} elegido={elegido.usuario.id} alElegir={setElegidoId} />
        <Detalle control={control} fila={elegido} />
      </div>
    </div>
  );
}

