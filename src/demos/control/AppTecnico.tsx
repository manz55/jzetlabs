import { useEffect, useRef, useState } from "react";
import { BellRing, CarFront, CircleCheck, Clock, LocateFixed, LogIn, LogOut, MapPin, MapPinOff } from "lucide-react";
import { ACTIVIDADES, SITIOS, actividadDe, sitioDe, usuarioDe } from "./catalogo";
import type { Control } from "./almacen";
import { ChipLlegada, ChipServicio, ChipZona } from "./Chips";
import { DialogoEntrada, DialogoSalida } from "./DialogosTecnico";
import { Cronometro, EstadoVacio } from "./Piezas";
import {
  alertasDelTecnico,
  diaSemana,
  duracion,
  estadoServicio,
  fechaCorta,
  fechaHora,
  horaCorta,
  jornadaDeHoy,
  kilometros,
  segmentoActual,
  tiempoFacturable,
  tiempoPorActividad,
  tiempoTotal,
  tiempoTrabajado,
} from "./reglas";
import { useUbicacion, type EstadoGps } from "./ubicacion";
import type { Jornada } from "./tipos";

const saludo = (ms: number) => {
  const h = new Date(ms).getHours();
  return h < 12 ? "Buen día" : h < 19 ? "Buenas tardes" : "Buenas noches";
};

const TEXTO_GPS: Record<EstadoGps, { titulo: string; detalle: string }> = {
  consultando: { titulo: "Consultando permisos", detalle: "Verificando el acceso a la ubicación del dispositivo." },
  inactiva: { titulo: "Ubicación desactivada", detalle: "Actívela para que su entrada y su ruta queden registradas durante la jornada." },
  activa: { titulo: "Ubicación activa", detalle: "El sistema sigue su posición mientras la jornada esté abierta." },
  denegada: { titulo: "Permiso de ubicación bloqueado", detalle: "Habilítelo en la configuración del navegador y vuelva a intentarlo." },
  "sin-senal": { titulo: "Sin señal GPS", detalle: "Muévase a un lugar abierto. El tiempo sigue corriendo y coordinación recibe el aviso." },
  "no-disponible": { titulo: "Ubicación no disponible", detalle: "Este dispositivo no ofrece ubicación. Las marcas quedan en revisión." },
};

function TarjetaUbicacion({ estado, posicion, alActivar }: { estado: EstadoGps; posicion: { lat: number; lng: number; precision: number; en: number } | null; alActivar: () => void }) {
  const bien = estado === "activa";
  const Icono = bien ? LocateFixed : MapPinOff;
  return (
    <section aria-labelledby="titulo-gps" className="rn-tarjeta p-5">
      <div className="flex items-start gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${bien ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
          <Icono size={19} strokeWidth={1.5} aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 id="titulo-gps" className="text-[0.98rem] font-extrabold">
            {TEXTO_GPS[estado].titulo}
          </h2>
          <p className="mt-0.5 text-[0.82rem] leading-relaxed text-slate-600">{TEXTO_GPS[estado].detalle}</p>
        </div>
      </div>
      {bien && posicion && (
        <dl className="mt-4 grid grid-cols-2 gap-3 text-[0.8rem]">
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="font-bold text-slate-500">Coordenadas</dt>
            <dd className="mt-0.5 font-extrabold">
              {posicion.lat.toFixed(5)}, {posicion.lng.toFixed(5)}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <dt className="font-bold text-slate-500">Precisión</dt>
            <dd className="mt-0.5 font-extrabold">±{posicion.precision} m</dd>
          </div>
        </dl>
      )}
      {(estado === "inactiva" || estado === "denegada" || estado === "sin-senal") && (
        <button type="button" onClick={alActivar} className="rn-boton rn-tinta mt-4 w-full">
          <LocateFixed size={17} strokeWidth={1.5} aria-hidden />
          {estado === "inactiva" ? "Activar ubicación" : "Reintentar"}
        </button>
      )}
    </section>
  );
}

function BarraDelDia({ jornada, ahora }: { jornada: Jornada; ahora: number }) {
  const partes = tiempoPorActividad(jornada, ahora);
  const total = partes.reduce((s, p) => s + p.ms, 0) || 1;
  return (
    <ul className="grid gap-3">
      {partes.map(({ actividad, ms }) => (
        <li key={actividad.id}>
          <div className="flex items-center justify-between gap-3 text-[0.82rem]">
            <span className="flex min-w-0 items-center gap-2 font-bold">
              <actividad.Icono size={15} strokeWidth={1.5} aria-hidden className="shrink-0" />
              <span className="truncate">{actividad.nombre}</span>
            </span>
            <span className="shrink-0 font-extrabold">{duracion(ms)}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full ${actividad.pausa ? "bg-slate-400" : actividad.facturable ? "bg-[#1D4ED8]" : "bg-slate-600"}`} style={{ width: `${(ms / total) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function TarjetaJornada({ jornada, ahora, alEntrada, alSalida, nombre }: { jornada: Jornada | null; ahora: number; alEntrada: () => void; alSalida: () => void; nombre: string }) {
  const usuario = usuarioDe(jornada?.usuarioId ?? "carlos");
  if (!jornada)
    return (
      <section aria-labelledby="titulo-jornada" className="rn-tarjeta p-6 sm:p-8">
        <p className="text-sm font-bold text-slate-500">{saludo(ahora)}, {nombre}</p>
        <h2 id="titulo-jornada" className="mt-1 text-[1.6rem] font-extrabold leading-tight">
          Aún no marca su entrada de hoy
        </h2>
        <p className="mt-2 text-[0.92rem] text-slate-600">Su turno inicia a las {usuario.turnoInicio}. Al marcar se registra su ubicación y empieza a correr el tiempo.</p>
        <button type="button" onClick={alEntrada} className="rn-boton rn-primario mt-6 w-full !min-h-14 text-base sm:w-auto sm:px-10">
          <LogIn size={19} strokeWidth={1.5} aria-hidden />
          Marcar entrada
        </button>
      </section>
    );

  const cerrada = jornada.salida !== null;
  return (
    <section aria-labelledby="titulo-jornada" className="rn-tarjeta p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-500">{cerrada ? "Jornada cerrada" : "Jornada en curso"}</p>
        <div className="flex flex-wrap gap-1.5">
          <ChipLlegada jornada={jornada} />
          <ChipZona marca={jornada.entrada} />
        </div>
      </div>
      <h2 id="titulo-jornada" className="sr-only">
        Jornada de hoy
      </h2>
      <p className="mt-2 text-[3rem] font-extrabold leading-none sm:text-[3.6rem]">
        {cerrada ? duracion(tiempoTotal(jornada, ahora)) : <Cronometro desde={jornada.entrada.en} />}
      </p>
      <p className="mt-2 text-[0.88rem] text-slate-600">
        Entrada {fechaHora(jornada.entrada.en)}
        {jornada.salida && `. Salida ${fechaHora(jornada.salida.en)}.`}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-50 p-3.5">
          <dt className="text-[0.74rem] font-bold text-slate-500">Trabajado</dt>
          <dd className="mt-0.5 text-[1.15rem] font-extrabold">{duracion(tiempoTrabajado(jornada, ahora))}</dd>
        </div>
        <div className="rounded-xl bg-slate-50 p-3.5">
          <dt className="text-[0.74rem] font-bold text-slate-500">Facturable</dt>
          <dd className="mt-0.5 text-[1.15rem] font-extrabold">{duracion(tiempoFacturable(jornada, ahora))}</dd>
        </div>
      </dl>
      {!cerrada && (
        <button type="button" onClick={alSalida} className="rn-boton rn-peligro mt-6 w-full !min-h-14 text-base sm:w-auto sm:px-10">
          <LogOut size={19} strokeWidth={1.5} aria-hidden />
          Marcar salida
        </button>
      )}
    </section>
  );
}

function SelectorActividad({ jornada, control }: { jornada: Jornada; control: Control }) {
  const abierto = segmentoActual(jornada);
  const [sitioId, setSitioId] = useState(abierto?.sitioId ?? jornada.sitioId);
  return (
    <section aria-labelledby="titulo-actividad" className="rn-tarjeta p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="titulo-actividad" className="text-lg font-extrabold">
            ¿Qué está haciendo ahora?
          </h2>
          <p className="text-[0.82rem] text-slate-500">Al cambiar de actividad se cierra el tiempo de la anterior.</p>
        </div>
        {abierto && (
          <p className="rounded-xl bg-[#0E1A2B] px-4 py-2 text-right text-white">
            <span className="block text-[0.72rem] font-bold text-slate-300">{actividadDe(abierto.actividad).corto}</span>
            <Cronometro desde={abierto.desde} className="text-[1.15rem] font-extrabold" />
          </p>
        )}
      </div>

      <div className="mt-5">
        <label htmlFor="sitio-actividad" className="rn-etiqueta">
          Sitio de trabajo
        </label>
        <select id="sitio-actividad" value={sitioId} onChange={(e) => setSitioId(e.target.value)} className="rn-campo">
          {SITIOS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nombre}, {s.zona}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {ACTIVIDADES.map((a) => {
          const activa = abierto?.actividad === a.id && abierto.sitioId === sitioId;
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={activa}
              onClick={() => control.iniciarActividad(jornada.usuarioId, a.id, sitioId)}
              className={`flex min-h-20 flex-col items-start justify-between gap-2 rounded-xl border p-3.5 text-left transition active:scale-[0.98] ${
                activa ? "border-[#1D4ED8] bg-[#1D4ED8] text-white" : "border-slate-200 bg-white hover:border-slate-400"
              }`}
            >
              <a.Icono size={20} strokeWidth={1.5} aria-hidden />
              <span className="text-[0.82rem] font-bold leading-tight">{a.nombre}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function TarjetaVehiculo({ control, jornada }: { control: Control; jornada: Jornada | null }) {
  const vehiculo = control.estado.vehiculos.find((v) => v.id === jornada?.vehiculoId) ?? null;
  const servicio = vehiculo ? estadoServicio(vehiculo, control.ahora) : null;
  return (
    <section aria-labelledby="titulo-vehiculo" className="rn-tarjeta p-5">
      <h2 id="titulo-vehiculo" className="flex items-center gap-2 text-[0.98rem] font-extrabold">
        <CarFront size={18} strokeWidth={1.5} aria-hidden /> Vehículo de hoy
      </h2>
      {vehiculo && servicio && jornada ? (
        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-extrabold">
              {vehiculo.placa} <span className="font-semibold text-slate-500">{vehiculo.modelo}</span>
            </p>
            <ChipServicio nivel={servicio.nivel} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-[0.8rem]">
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="font-bold text-slate-500">Salió con</dt>
              <dd className="mt-0.5 font-extrabold">{jornada.kmInicio === null ? "—" : kilometros(jornada.kmInicio)}</dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <dt className="font-bold text-slate-500">Próximo servicio</dt>
              <dd className="mt-0.5 font-extrabold">{servicio.kmRestantes <= 0 ? "Vencido" : `en ${kilometros(servicio.kmRestantes)}`}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="mt-3 text-[0.86rem] text-slate-600">{jornada ? "Hoy no usa vehículo de la empresa." : "Se asigna al marcar la entrada."}</p>
      )}
    </section>
  );
}

function MisAlertas({ control, usuarioId }: { control: Control; usuarioId: string }) {
  const alertas = alertasDelTecnico(control.estado, usuarioId, control.ahora);
  return (
    <section aria-labelledby="titulo-mis-alertas" className="rn-tarjeta p-5">
      <h2 id="titulo-mis-alertas" className="flex items-center gap-2 text-[0.98rem] font-extrabold">
        <BellRing size={18} strokeWidth={1.5} aria-hidden /> Avisos para usted
      </h2>
      {alertas.length === 0 ? (
        <p className="mt-3 flex items-center gap-2 text-[0.86rem] font-semibold text-emerald-800">
          <CircleCheck size={17} aria-hidden /> Sin avisos pendientes
        </p>
      ) : (
        <ul className="mt-3 grid gap-2.5">
          {alertas.map((a) => (
            <li key={a.id} className={`rounded-xl px-3.5 py-3 text-[0.82rem] ${a.critica ? "bg-rose-50 text-rose-900" : "bg-amber-50 text-amber-900"}`}>
              <p className="font-bold">{a.titulo}</p>
              <p className="mt-0.5">{a.detalle}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function UltimosDias({ control, usuarioId }: { control: Control; usuarioId: string }) {
  const previas = control.estado.jornadas.filter((j) => j.usuarioId === usuarioId && j.dia !== jornadaDeHoy(control.estado, usuarioId, control.ahora)?.dia).sort((a, b) => b.entrada.en - a.entrada.en).slice(0, 6);
  return (
    <section aria-labelledby="titulo-previos" className="rn-tarjeta p-5">
      <h2 id="titulo-previos" className="flex items-center gap-2 text-[0.98rem] font-extrabold">
        <Clock size={18} strokeWidth={1.5} aria-hidden /> Últimos marcajes
      </h2>
      {previas.length === 0 ? (
        <div className="mt-3">
          <EstadoVacio texto="Todavía no hay jornadas anteriores." />
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {previas.map((j) => (
            <li key={j.id} className="flex items-center justify-between gap-3 py-2.5 text-[0.82rem]">
              <div className="min-w-0">
                <p className="font-bold capitalize">
                  {diaSemana(j.entrada.en)} {fechaCorta(j.entrada.en)}
                </p>
                <p className="text-slate-500">
                  {horaCorta(j.entrada.en)} a {j.salida ? horaCorta(j.salida.en) : "sin salida"}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="font-extrabold">{duracion(tiempoTrabajado(j, control.ahora))}</span>
                <ChipLlegada jornada={j} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AppTecnico({ control, usuarioId }: { control: Control; usuarioId: string }) {
  const usuario = usuarioDe(usuarioId);
  const { estado: gps, posicion, activar } = useUbicacion();
  const jornada = jornadaDeHoy(control.estado, usuarioId, control.ahora);
  const abierta = jornada !== null && jornada.salida === null;
  const [dialogo, setDialogo] = useState<"entrada" | "salida" | null>(null);
  const ultimoEnvio = useRef(0);

  useEffect(() => {
    if (!posicion || !abierta || posicion.en - ultimoEnvio.current < 15_000) return;
    ultimoEnvio.current = posicion.en;
    control.actualizarPosicion(usuarioId, posicion);
  }, [posicion, abierta]);

  useEffect(() => {
    if (abierta && (gps === "denegada" || gps === "sin-senal")) control.perderGps(usuarioId);
  }, [gps, abierta]);

  const segmento = jornada ? segmentoActual(jornada) : null;

  return (
    <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-500">{fechaHora(control.ahora)}</p>
          <h1 className="text-[1.7rem] font-extrabold leading-tight">{usuario.nombre}</h1>
          <p className="text-[0.9rem] text-slate-600">
            {usuario.puesto}, turno de {usuario.turnoInicio} a {usuario.turnoFin}
          </p>
        </div>
        {segmento && abierta && (
          <p className="flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-[0.82rem] font-bold text-emerald-900">
            <span className="rn-pulso size-2.5 rounded-full bg-emerald-600" aria-hidden />
            <MapPin size={15} strokeWidth={1.5} aria-hidden />
            {actividadDe(segmento.actividad).corto} en {sitioDe(segmento.sitioId).zona}
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid min-w-0 content-start gap-6 lg:col-span-7">
          <TarjetaJornada jornada={jornada} ahora={control.ahora} nombre={usuario.nombre.split(" ")[0]} alEntrada={() => setDialogo("entrada")} alSalida={() => setDialogo("salida")} />
          {jornada && abierta && <SelectorActividad key={jornada.id} jornada={jornada} control={control} />}
          {jornada && (
            <section aria-labelledby="titulo-dia" className="rn-tarjeta p-6">
              <h2 id="titulo-dia" className="text-lg font-extrabold">
                Tiempo por actividad
              </h2>
              <div className="mt-4">
                <BarraDelDia jornada={jornada} ahora={control.ahora} />
              </div>
            </section>
          )}
        </div>
        <div className="grid min-w-0 content-start gap-6 lg:col-span-5">
          <TarjetaUbicacion estado={gps} posicion={posicion} alActivar={activar} />
          <TarjetaVehiculo control={control} jornada={jornada} />
          <MisAlertas control={control} usuarioId={usuarioId} />
          <UltimosDias control={control} usuarioId={usuarioId} />
        </div>
      </div>

      {dialogo === "entrada" && <DialogoEntrada control={control} usuarioId={usuarioId} alCerrar={() => setDialogo(null)} />}
      {dialogo === "salida" && jornada && <DialogoSalida control={control} jornada={jornada} alCerrar={() => setDialogo(null)} />}
    </div>
  );
}
