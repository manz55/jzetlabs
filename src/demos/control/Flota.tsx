import { useState } from "react";
import { CalendarClock, Gauge, Wrench } from "lucide-react";
import { usuarioDe } from "./catalogo";
import type { Control } from "./almacen";
import { ChipServicio } from "./Chips";
import { Dialogo } from "./Piezas";
import { diasHasta, estadoServicio, fechaCorta, kilometros, vehiculoEnUso } from "./reglas";
import type { NivelServicio, Vehiculo } from "./tipos";

type Filtro = "todos" | "uso" | "libres" | "taller" | "servicio";

const FILTROS: { id: Filtro; nombre: string }[] = [
  { id: "todos", nombre: "Todos" },
  { id: "uso", nombre: "En uso" },
  { id: "libres", nombre: "Disponibles" },
  { id: "taller", nombre: "En taller" },
  { id: "servicio", nombre: "Servicio pendiente" },
];

const COLOR_BARRA: Record<NivelServicio, string> = { vencido: "bg-rose-600", proximo: "bg-amber-500", aldia: "bg-emerald-600" };

const numero = (n: number) => n.toLocaleString("en-US");

export function DialogoServicio({ control, vehiculoId, alCerrar }: { control: Control; vehiculoId: string; alCerrar: () => void }) {
  const [elegido, setElegido] = useState(vehiculoId);
  const vehiculo = control.estado.vehiculos.find((v) => v.id === elegido) ?? control.estado.vehiculos[0];
  const [km, setKm] = useState(String(vehiculo.odometro));
  const valido = Number.isFinite(Number(km)) && Number(km) >= vehiculo.odometro;

  return (
    <Dialogo titulo="Registrar servicio realizado" detalle="Reinicia el conteo de kilómetros y días del plan de mantenimiento." alCerrar={alCerrar}>
      <div className="grid gap-4">
        <div>
          <label htmlFor="vehiculo-servicio" className="rn-etiqueta">
            Vehículo
          </label>
          <select
            id="vehiculo-servicio"
            value={elegido}
            onChange={(e) => {
              setElegido(e.target.value);
              const v = control.estado.vehiculos.find((x) => x.id === e.target.value);
              if (v) setKm(String(v.odometro));
            }}
            className="rn-campo"
          >
            {control.estado.vehiculos.map((v) => (
              <option key={v.id} value={v.id}>
                {v.placa}, {v.modelo}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="km-servicio" className="rn-etiqueta">
            Kilometraje al momento del servicio
          </label>
          <input id="km-servicio" type="number" inputMode="numeric" min={vehiculo.odometro} value={km} onChange={(e) => setKm(e.target.value)} className="rn-campo" />
          <p className="mt-1.5 text-[0.78rem] text-slate-500">
            Servicio: {vehiculo.servicio}. Próximo a los {numero(Number(km) + vehiculo.intervaloKm)} km o en {vehiculo.intervaloDias} días.
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2.5 pt-1">
          <button type="button" onClick={alCerrar} className="rn-boton rn-borde">
            Cancelar
          </button>
          <button
            type="button"
            disabled={!valido}
            onClick={() => {
              control.registrarServicio(vehiculo.id, Number(km));
              alCerrar();
            }}
            className="rn-boton rn-primario"
          >
            Registrar servicio
          </button>
        </div>
      </div>
    </Dialogo>
  );
}

function Barra({ etiqueta, valor, avance, nivel }: { etiqueta: string; valor: string; avance: number; nivel: NivelServicio }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-[0.78rem]">
        <span className="font-bold text-slate-500">{etiqueta}</span>
        <span className="font-extrabold">{valor}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${etiqueta}: ${valor}`}>
        <div className={`h-full rounded-full ${COLOR_BARRA[nivel]}`} style={{ width: `${avance}%` }} />
      </div>
    </div>
  );
}

function TarjetaVehiculo({ control, vehiculo, alServicio }: { control: Control; vehiculo: Vehiculo; alServicio: () => void }) {
  const { estado, ahora } = control;
  const servicio = estadoServicio(vehiculo, ahora);
  const uso = vehiculoEnUso(estado, vehiculo.id, ahora);
  const diasTarjeta = diasHasta(vehiculo.tarjetaVence, ahora);
  const situacion = vehiculo.enTaller
    ? { texto: "En taller", clase: "rn-aviso" }
    : uso
      ? { texto: `En uso, ${usuarioDe(uso.usuarioId).nombre.split(" ")[0]}`, clase: "rn-ok" }
      : { texto: "Disponible", clase: "rn-neutro" };

  return (
    <article className="rn-tarjeta flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[1.1rem] font-extrabold">{vehiculo.placa}</h3>
          <p className="truncate text-[0.82rem] text-slate-500">{vehiculo.modelo}</p>
        </div>
        <span className={`rn-chip ${situacion.clase}`}>{situacion.texto}</span>
      </div>

      <p className="mt-4 flex items-center gap-2 text-[0.84rem]">
        <Gauge size={16} strokeWidth={1.5} aria-hidden className="text-slate-500" />
        <span className="font-extrabold">{kilometros(vehiculo.odometro)}</span>
      </p>

      <div className="mt-4 grid gap-3.5 rounded-xl bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[0.8rem] font-extrabold">
            <Wrench size={15} strokeWidth={1.5} aria-hidden /> {vehiculo.servicio}
          </span>
          <ChipServicio nivel={servicio.nivel} />
        </div>
        <Barra etiqueta="Por kilometraje" valor={servicio.kmRestantes <= 0 ? `Pasado ${numero(-servicio.kmRestantes)} km` : `Faltan ${numero(servicio.kmRestantes)} km`} avance={servicio.avanceKm} nivel={servicio.kmRestantes <= 0 ? "vencido" : servicio.kmRestantes <= 500 ? "proximo" : "aldia"} />
        <Barra etiqueta="Por fecha" valor={servicio.diasRestantes <= 0 ? `Pasado ${-servicio.diasRestantes} días` : `Faltan ${servicio.diasRestantes} días`} avance={servicio.avanceDias} nivel={servicio.diasRestantes <= 0 ? "vencido" : servicio.diasRestantes <= 15 ? "proximo" : "aldia"} />
      </div>

      <p className="mt-4 flex items-center justify-between gap-2 text-[0.8rem]">
        <span className="flex items-center gap-1.5 font-semibold text-slate-600">
          <CalendarClock size={15} strokeWidth={1.5} aria-hidden /> Tarjeta de circulación
        </span>
        <span className={`font-extrabold ${diasTarjeta <= 30 ? "text-rose-700" : ""}`}>{fechaCorta(vehiculo.tarjetaVence)}</span>
      </p>

      <div className="mt-5 flex flex-wrap gap-2.5 pt-1">
        <button type="button" onClick={alServicio} className="rn-boton rn-tinta flex-1 !min-h-10">
          Registrar servicio
        </button>
        <button type="button" disabled={Boolean(uso)} onClick={() => control.cambiarTaller(vehiculo.id, !vehiculo.enTaller)} className="rn-boton rn-borde flex-1 !min-h-10">
          {vehiculo.enTaller ? "Devolver al servicio" : "Enviar a taller"}
        </button>
      </div>
    </article>
  );
}

export function Flota({ control, alServicio }: { control: Control; alServicio: (vehiculoId: string) => void }) {
  const { estado, ahora } = control;
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const cumple = (v: Vehiculo, f: Filtro) =>
    f === "todos" ||
    (f === "uso" && Boolean(vehiculoEnUso(estado, v.id, ahora))) ||
    (f === "libres" && !v.enTaller && !vehiculoEnUso(estado, v.id, ahora)) ||
    (f === "taller" && v.enTaller) ||
    (f === "servicio" && !v.enTaller && estadoServicio(v, ahora).nivel !== "aldia");
  const visibles = estado.vehiculos.filter((v) => cumple(v, filtro));

  return (
    <section aria-labelledby="titulo-flota">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="titulo-flota" className="text-lg font-extrabold">
            Flota y mantenimiento
          </h2>
          <p className="text-[0.82rem] text-slate-500">El kilometraje se actualiza con cada salida que marca el técnico.</p>
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)} className="rn-pildora">
              {f.nombre}
              <span className="tabular-nums opacity-70">{estado.vehiculos.filter((v) => cumple(v, f.id)).length}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibles.map((v) => (
          <TarjetaVehiculo key={v.id} control={control} vehiculo={v} alServicio={() => alServicio(v.id)} />
        ))}
      </div>
    </section>
  );
}
