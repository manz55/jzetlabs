import { useEffect, useState } from "react";
import { LocateFixed, MapPinOff, RefreshCw } from "lucide-react";
import { MOTIVOS_SIN_GPS, SITIOS, sitioDe } from "./catalogo";
import type { Control } from "./almacen";
import { Dialogo } from "./Piezas";
import { distanciaLegible, duracion, estadoServicio, evaluarZona, kilometros, tiempoFacturable, tiempoTotal, tiempoTrabajado, vehiculoEnUso } from "./reglas";
import { obtenerPosicion, type ResultadoGps } from "./ubicacion";
import type { Jornada } from "./tipos";

function useLecturaGps() {
  const [lectura, setLectura] = useState<ResultadoGps | "buscando">("buscando");
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    let vivo = true;
    setLectura("buscando");
    obtenerPosicion().then((r) => vivo && setLectura(r));
    return () => {
      vivo = false;
    };
  }, [intento]);
  return { lectura, reintentar: () => setIntento((n) => n + 1) };
}

function LecturaGps({ lectura, sitioId, reintentar }: { lectura: ResultadoGps | "buscando"; sitioId: string; reintentar: () => void }) {
  if (lectura === "buscando")
    return (
      <p role="status" className="flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-600">
        <LocateFixed size={17} strokeWidth={1.5} aria-hidden className="animate-pulse" />
        Buscando su ubicación
      </p>
    );
  if ("error" in lectura)
    return (
      <div role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <p className="flex items-center gap-2 font-bold">
          <MapPinOff size={17} strokeWidth={1.5} aria-hidden />
          {lectura.error === "denegada" ? "El permiso de ubicación está bloqueado" : lectura.error === "no-disponible" ? "Este dispositivo no ofrece ubicación" : "No hay señal GPS"}
        </p>
        <p className="mt-1 text-[0.82rem]">La marca queda registrada sin ubicación y pasa a revisión de coordinación.</p>
        <button type="button" onClick={reintentar} className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 text-[0.8rem] font-bold">
          <RefreshCw size={14} aria-hidden /> Reintentar ubicación
        </button>
      </div>
    );
  const { distancia, enZona } = evaluarZona(lectura.posicion, sitioId);
  const sitio = sitioDe(sitioId);
  return (
    <div role="status" className={`rounded-xl px-4 py-3 text-sm ${enZona ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
      <p className="flex items-center gap-2 font-bold">
        <LocateFixed size={17} strokeWidth={1.5} aria-hidden />
        {enZona ? "Dentro de la zona de trabajo" : "Fuera de la zona de trabajo"}
      </p>
      <p className="mt-1 text-[0.82rem]">
        A {distancia === null ? "—" : distanciaLegible(distancia)} de {sitio.nombre}, precisión de {lectura.posicion.precision} m.
        {!enZona && " La marca se registra y coordinación recibe una alerta."}
      </p>
    </div>
  );
}

function MotivoSinGps({ valor, alCambiar }: { valor: string; alCambiar: (v: string) => void }) {
  return (
    <div>
      <label htmlFor="motivo-gps" className="rn-etiqueta">
        Motivo para marcar sin ubicación
      </label>
      <select id="motivo-gps" value={valor} onChange={(e) => alCambiar(e.target.value)} className="rn-campo">
        {MOTIVOS_SIN_GPS.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>
    </div>
  );
}

export function DialogoEntrada({ control, usuarioId, alCerrar }: { control: Control; usuarioId: string; alCerrar: () => void }) {
  const { estado, ahora } = control;
  const { lectura, reintentar } = useLecturaGps();
  const disponibles = estado.vehiculos.filter((v) => !v.enTaller && !vehiculoEnUso(estado, v.id, ahora));
  const [sitioId, setSitioId] = useState(SITIOS[0].id);
  const [vehiculoId, setVehiculoId] = useState<string>(disponibles[0]?.id ?? "");
  const vehiculo = disponibles.find((v) => v.id === vehiculoId) ?? null;
  const [km, setKm] = useState<string>(vehiculo ? String(vehiculo.odometro) : "");
  const [motivo, setMotivo] = useState<string>(MOTIVOS_SIN_GPS[0]);
  const sinGps = lectura !== "buscando" && "error" in lectura;
  const kmNumero = Number(km);
  const kmValido = !vehiculo || (Number.isFinite(kmNumero) && kmNumero >= vehiculo.odometro);
  const servicio = vehiculo ? estadoServicio(vehiculo, ahora) : null;

  return (
    <Dialogo titulo="Marcar entrada" detalle="Se registra su hora, su ubicación y el vehículo que usará hoy." alCerrar={alCerrar}>
      <div className="grid gap-4">
        <div>
          <label htmlFor="sitio-entrada" className="rn-etiqueta">
            Primer sitio de trabajo
          </label>
          <select id="sitio-entrada" value={sitioId} onChange={(e) => setSitioId(e.target.value)} className="rn-campo">
            {SITIOS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}, {s.zona}
              </option>
            ))}
          </select>
        </div>

        <LecturaGps lectura={lectura} sitioId={sitioId} reintentar={reintentar} />
        {sinGps && <MotivoSinGps valor={motivo} alCambiar={setMotivo} />}

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,9rem)]">
          <div>
            <label htmlFor="vehiculo-entrada" className="rn-etiqueta">
              Vehículo
            </label>
            <select
              id="vehiculo-entrada"
              value={vehiculoId}
              onChange={(e) => {
                setVehiculoId(e.target.value);
                const elegido = disponibles.find((v) => v.id === e.target.value);
                setKm(elegido ? String(elegido.odometro) : "");
              }}
              className="rn-campo"
            >
              <option value="">Sin vehículo</option>
              {disponibles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.placa}, {v.modelo}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="km-entrada" className="rn-etiqueta">
              Kilometraje
            </label>
            <input id="km-entrada" type="number" inputMode="numeric" min={vehiculo?.odometro} disabled={!vehiculo} value={km} onChange={(e) => setKm(e.target.value)} className="rn-campo" />
          </div>
        </div>
        {servicio && servicio.nivel !== "aldia" && (
          <p className={`rounded-xl px-4 py-3 text-[0.82rem] font-semibold ${servicio.nivel === "vencido" ? "bg-rose-50 text-rose-900" : "bg-amber-50 text-amber-900"}`}>
            {servicio.nivel === "vencido" ? "Este vehículo tiene el servicio vencido." : "Este vehículo está por llegar a su servicio."} Se avisa a coordinación.
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2.5 pt-1">
          <button type="button" onClick={alCerrar} className="rn-boton rn-borde">
            Cancelar
          </button>
          <button
            type="button"
            disabled={lectura === "buscando" || !kmValido}
            onClick={() => {
              control.marcarEntrada({
                usuarioId,
                sitioId,
                vehiculoId: vehiculo ? vehiculo.id : null,
                kmInicio: vehiculo ? kmNumero : null,
                posicion: lectura !== "buscando" && "posicion" in lectura ? lectura.posicion : null,
                motivo: sinGps ? motivo : null,
              });
              alCerrar();
            }}
            className="rn-boton rn-primario"
          >
            {sinGps ? "Marcar sin ubicación" : "Confirmar entrada"}
          </button>
        </div>
      </div>
    </Dialogo>
  );
}

export function DialogoSalida({ control, jornada, alCerrar }: { control: Control; jornada: Jornada; alCerrar: () => void }) {
  const { ahora } = control;
  const { lectura, reintentar } = useLecturaGps();
  const vehiculo = control.estado.vehiculos.find((v) => v.id === jornada.vehiculoId) ?? null;
  const inicio = jornada.kmInicio ?? 0;
  const [km, setKm] = useState(String(inicio));
  const [motivo, setMotivo] = useState<string>(MOTIVOS_SIN_GPS[0]);
  const sinGps = lectura !== "buscando" && "error" in lectura;
  const kmNumero = Number(km);
  const kmValido = !vehiculo || (Number.isFinite(kmNumero) && kmNumero >= inicio);
  const sitioId = jornada.segmentos.find((s) => s.hasta === null)?.sitioId ?? jornada.sitioId;

  return (
    <Dialogo titulo="Marcar salida" detalle="Cierra su jornada y el conteo de tiempo." alCerrar={alCerrar}>
      <div className="grid gap-4">
        <dl className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 text-center">
          {[
            ["Jornada", duracion(tiempoTotal(jornada, ahora))],
            ["Trabajado", duracion(tiempoTrabajado(jornada, ahora))],
            ["Facturable", duracion(tiempoFacturable(jornada, ahora))],
          ].map(([titulo, valor]) => (
            <div key={titulo}>
              <dt className="text-[0.72rem] font-bold text-slate-500">{titulo}</dt>
              <dd className="mt-0.5 text-[1rem] font-extrabold">{valor}</dd>
            </div>
          ))}
        </dl>

        <LecturaGps lectura={lectura} sitioId={sitioId} reintentar={reintentar} />
        {sinGps && <MotivoSinGps valor={motivo} alCambiar={setMotivo} />}

        {vehiculo && (
          <div>
            <label htmlFor="km-salida" className="rn-etiqueta">
              Kilometraje final de {vehiculo.placa}
            </label>
            <input id="km-salida" type="number" inputMode="numeric" min={inicio} value={km} onChange={(e) => setKm(e.target.value)} className="rn-campo" />
            <p className="mt-1.5 text-[0.78rem] text-slate-500">
              Salió con {kilometros(inicio)}.{kmValido && kmNumero > inicio ? ` Recorrido de hoy: ${kilometros(kmNumero - inicio)}.` : ""}
            </p>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2.5 pt-1">
          <button type="button" onClick={alCerrar} className="rn-boton rn-borde">
            Seguir trabajando
          </button>
          <button
            type="button"
            disabled={lectura === "buscando" || !kmValido}
            onClick={() => {
              control.marcarSalida({
                usuarioId: jornada.usuarioId,
                kmFin: vehiculo ? kmNumero : null,
                posicion: lectura !== "buscando" && "posicion" in lectura ? lectura.posicion : null,
                motivo: sinGps ? motivo : null,
              });
              alCerrar();
            }}
            className="rn-boton rn-peligro"
          >
            {sinGps ? "Marcar salida sin ubicación" : "Confirmar salida"}
          </button>
        </div>
      </div>
    </Dialogo>
  );
}
