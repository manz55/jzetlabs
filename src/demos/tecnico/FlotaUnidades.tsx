import { useState } from "react";
import { MapPin, MessageCircle, Send } from "lucide-react";
import { coordenadas, fechaDe, isoDia, km, type TipoServicio } from "./modelos";
import { BODEGA_CENTRAL, estadoVehiculo, proximoAServicio, restantes, ubicacionVehiculo, type Almacen } from "./store";
import { LUGARES_TRANSITO } from "./datos";
import Mapa, { type PuntoMapa } from "./Mapa";
import { FOTO_VEHICULO } from "./fotos";
import { Barra, Campo, Foto, Sello } from "./Comunes";
import { EnlaceEmpleado, EnlaceFinanzas, EnlaceVehiculo } from "./Enlaces";
import { useSeleccion } from "./navegacion";

const dia = (ms: number) => fechaDe(isoDia(new Date(ms)));
const TIPOS: TipoServicio[] = ["Cambio de aceite", "Frenos", "Llantas", "Batería", "Servicio general"];

export function Vehiculos({ a }: { a: Almacen }) {
  const [id, setId] = useSeleccion("flota", "vehiculos", "v1");
  const v = a.vehiculos.find((x) => x.id === id) ?? a.vehiculos[0];
  const ub = ubicacionVehiculo(a, v);
  const elegir = setId;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="grid min-w-0 grid-cols-1 content-start gap-4 sm:grid-cols-2 xl:col-span-7 2xl:grid-cols-4">
        {a.vehiculos.map((x) => {
          const estado = estadoVehiculo(a.incidentes, x);
          return (
            <button key={x.id} type="button" onClick={() => elegir(x.id)} aria-pressed={x.id === v.id} className="cl-tarjeta cl-card-boton cl-vehiculo">
              <Foto src={FOTO_VEHICULO[x.id]} titulo={`${x.nombre} ${x.placa}`} detalle={x.placa} clase="cl-foto-chica" />
              <strong className="text-[var(--tinta)]">{x.nombre}<span className="cl-sub cl-cifra">{x.placa}</span></strong>
              <Sello tono={estado === "Operativo" ? (proximoAServicio(x) ? "ambar" : "verde") : "ambar"}>{estado === "Operativo" ? (proximoAServicio(x) ? "Servicio próximo" : "Operativo") : "Con incidente"}</Sello>
            </button>
          );
        })}
      </div>

      <section className="cl-tarjeta min-w-0 self-start xl:sticky xl:top-36 xl:col-span-5" aria-label={`Detalle de ${v.nombre}`}>
        <Foto src={FOTO_VEHICULO[v.id]} titulo={`${v.nombre} ${v.placa}`} detalle={v.placa} clase="cl-foto-grande" />
        <div className="cl-titulo"><div><h2 className="cl-h2">{v.nombre}</h2><p className="cl-cifra text-xs">{v.placa}</p></div><Sello tono={estadoVehiculo(a.incidentes, v) === "Operativo" ? "verde" : "ambar"}>{estadoVehiculo(a.incidentes, v)}</Sello></div>
        <div className="cl-cuerpo grid gap-4">
          <p className="flex items-start gap-2 text-sm"><MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /> <span>{ub.texto}<span className="cl-sub cl-cifra">{coordenadas(ub.lat, ub.lon)}</span></span></p>
          <div>
            <div className="mb-1 flex justify-between text-xs"><span>Combustible</span><strong className="cl-cifra text-[var(--tinta)]">{v.combustible}%</strong></div>
            <Barra valor={v.combustible} tono={v.combustible < 30 ? "ambar" : "verde"} />
          </div>
          <p className="text-xs">Último mantenimiento {dia(v.ultimoMantenimiento)}. {restantes(v) > 0 ? `Faltan ${km(restantes(v))} para el servicio de ${km(v.proximo)}.` : "Servicio vencido."}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Campo rotulo="Piloto asignado"><select value={ub.piloto?.id ?? ""} onChange={(e) => e.target.value && a.asignarPiloto(v.id, e.target.value)}><option value="">Sin piloto</option>{a.activos.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select></Campo>
            <Campo rotulo="Odómetro km"><input type="number" min={0} inputMode="numeric" className="cl-cifra" value={v.km} onChange={(e) => a.editarVehiculoDatos(v.id, Number(e.target.value), v.combustible)} /></Campo>
            <Campo rotulo="Combustible %"><input type="number" min={0} max={100} inputMode="numeric" className="cl-cifra" value={v.combustible} onChange={(e) => a.editarVehiculoDatos(v.id, v.km, Number(e.target.value))} /></Campo>
          </div>
          {ub.piloto && <p className="text-xs">Piloto: <EnlaceFinanzas id={ub.piloto.id} sub="ficha">{ub.piloto.nombre}</EnlaceFinanzas>, <EnlaceEmpleado id={ub.piloto.id}>ver en GPS</EnlaceEmpleado>. Los cambios se guardan al instante.</p>}
        </div>
      </section>
    </div>
  );
}

export function Mantenimiento({ a }: { a: Almacen }) {
  const [vehiculoId, setVehiculoId] = useState("v1");
  const [tipo, setTipo] = useState<TipoServicio>(TIPOS[0]);
  const [taller, setTaller] = useState("");
  const [costo, setCosto] = useState("");
  const [odometro, setOdometro] = useState("");
  const [verMensaje, setVerMensaje] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const v = a.vehiculos.find((x) => x.id === vehiculoId)!;
  const mensaje = `Hola, soy del equipo de Climatec. Necesitamos cita para ${tipo.toLowerCase()} del vehículo ${v.nombre} con placa ${v.placa}, que tiene ${km(v.km)} de odómetro. ¿Para cuándo nos pueden atender?`;
  const servicios = a.vehiculos.flatMap((x) => x.historial.map((s) => ({ ...s, vehiculo: x }))).sort((x, y) => y.ts - x.ts);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="cl-tarjeta min-w-0 xl:col-span-8">
        <div className="cl-titulo"><h2 className="cl-h2">Historial y programación de servicios</h2><span className="text-xs">Edite taller, costo y próximo servicio en la fila</span></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Vehículo</th><th>Próximo servicio</th><th>Servicio</th><th>Fecha</th><th>Taller</th><th className="cl-num">Costo</th></tr></thead>
            <tbody>
              {servicios.map((s) => (
                <tr key={s.id}>
                  <td className="font-semibold">{s.vehiculo.nombre}<span className="cl-sub cl-cifra"><EnlaceVehiculo id={s.vehiculo.id}>{s.vehiculo.placa}</EnlaceVehiculo></span></td>
                  <td><input aria-label="Próximo servicio km" type="number" min={0} inputMode="numeric" className="cl-cifra cl-chico" value={s.vehiculo.proximo} onChange={(e) => a.editarVehiculoCampos(s.vehiculo.id, { proximo: Number(e.target.value) })} /><span className="cl-sub">{restantes(s.vehiculo) > 0 ? `faltan ${km(restantes(s.vehiculo))}` : "vencido"}</span></td>
                  <td>{s.tipo}<span className="cl-sub">{s.descripcion}</span></td>
                  <td className="cl-cifra">{dia(s.ts)}</td>
                  <td><input aria-label="Taller" className="min-w-32" value={s.taller} onChange={(e) => a.editarServicio(s.vehiculo.id, s.id, { taller: e.target.value })} /></td>
                  <td className="cl-num"><input aria-label="Costo del servicio" type="number" min={0} inputMode="numeric" className="cl-cifra cl-chico" value={s.costo} onChange={(e) => a.editarServicio(s.vehiculo.id, s.id, { costo: Math.max(0, Number(e.target.value)) })} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <form className="cl-tarjeta min-w-0 self-start xl:col-span-4" onSubmit={(ev) => { ev.preventDefault(); a.registrarMantenimiento(v.id, tipo, tipo, taller.trim(), Number(costo) || 0, Number(odometro) || v.km); setTaller(""); setCosto(""); setOdometro(""); }}>
        <div className="cl-titulo"><h2 className="cl-h2">Registrar nuevo mantenimiento</h2></div>
        <div className="cl-cuerpo grid gap-3">
          <Campo rotulo="Vehículo"><select value={vehiculoId} onChange={(e) => { setVehiculoId(e.target.value); setEnviado(false); }}>{a.vehiculos.map((x) => <option key={x.id} value={x.id}>{x.nombre}, {x.placa}</option>)}</select></Campo>
          <Campo rotulo="Tipo de servicio"><select value={tipo} onChange={(e) => { setTipo(e.target.value as TipoServicio); setEnviado(false); }}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></Campo>
          <Campo rotulo="Taller asignado"><input value={taller} onChange={(e) => setTaller(e.target.value)} placeholder="Taller Aliado Zona 12" required /></Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Costo Q"><input type="number" min={0} inputMode="numeric" className="cl-cifra" value={costo} onChange={(e) => setCosto(e.target.value)} required /></Campo>
            <Campo rotulo="Odómetro km"><input type="number" min={v.km} inputMode="numeric" className="cl-cifra" value={odometro} onChange={(e) => setOdometro(e.target.value)} placeholder={String(v.km)} /></Campo>
          </div>
          <div><button type="submit" className="cl-boton">Registrar servicio</button></div>
          <div><button type="button" aria-expanded={verMensaje} onClick={() => { setVerMensaje((x) => !x); setEnviado(false); }} className="cl-boton cl-boton-verde"><MessageCircle size={16} strokeWidth={1.5} aria-hidden /> WhatsApp Mecánico</button></div>
          {verMensaje && (
            <div className="grid gap-3 border-t border-[var(--borde)] pt-3">
              <p className="cl-cifra text-xs">+502 0000-0000 · Taller Aliado Demo</p>
              <p className="cl-mensaje">{mensaje}</p>
              {enviado && <p className="cl-aviso" role="status">Orden enviada a Taller Aliado Demo.</p>}
              <div className="flex gap-3"><button type="button" disabled={enviado} onClick={() => setEnviado(true)} className="cl-boton cl-boton-verde"><Send size={16} strokeWidth={1.5} aria-hidden /> Simular envío al taller</button><button type="button" onClick={() => setVerMensaje(false)} className="cl-boton cl-boton-linea">Cerrar</button></div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

const interpolar = (ruta: [number, number][], f: number): [number, number] => {
  const t = f * (ruta.length - 1);
  const i = Math.min(ruta.length - 2, Math.floor(t));
  const r = t - i;
  return [ruta[i][0] + (ruta[i + 1][0] - ruta[i][0]) * r, ruta[i][1] + (ruta[i + 1][1] - ruta[i][1]) * r];
};

export function SeguimientoGps({ a }: { a: Almacen }) {
  const [id, setId] = useSeleccion("flota", "gps", "v1");
  const indice = Math.max(0, a.vehiculos.findIndex((x) => x.id === id));
  const v = a.vehiculos[indice];
  const r = v.recorrido;
  const ub = ubicacionVehiculo(a, v);
  const salio = r.encendido !== "Apagado";
  const intermedios = [LUGARES_TRANSITO[indice % LUGARES_TRANSITO.length], LUGARES_TRANSITO[(indice + 2) % LUGARES_TRANSITO.length]];
  const ruta: [number, number][] = salio ? [[BODEGA_CENTRAL.lat, BODEGA_CENTRAL.lon], ...intermedios.map((l) => [l.lat, l.lon] as [number, number]), [ub.lat, ub.lon]] : [];
  const paradas = salio ? r.paradas.map((p, k) => ({ ...p, pos: interpolar(ruta, (k + 1) / (r.paradas.length + 1) * 0.9) })) : [];
  const puntos: PuntoMapa[] = [
    { id: v.id, lat: ub.lat, lon: ub.lon, etiqueta: `V${indice + 1}`, titulo: `${v.nombre} ${v.placa}`, tono: "cobalto", nombre: v.placa, estado: ub.texto.split(" · ")[0] },
    ...paradas.map((p, k) => ({ id: `${v.id}-p${k}`, lat: p.pos[0], lon: p.pos[1], etiqueta: `P${k + 1}`, titulo: `${p.lugar}, ${p.minutos} min`, tono: "ambar" as const, nombre: `${p.minutos} min` })),
  ];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <ul className="grid min-w-0 content-start gap-2 xl:col-span-4" aria-label="Vehículos">
        {a.vehiculos.map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => setId(x.id)} aria-pressed={x.id === v.id} className="cl-tarjeta cl-card-boton cl-vehiculo-fila">
              <span><strong className="text-[var(--tinta)]">{x.nombre}</strong><span className="cl-sub cl-cifra">{x.placa}</span></span>
              <span className="cl-cifra text-xs">{km(x.km - x.kmSalida)} hoy</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="grid min-w-0 content-start gap-6 xl:col-span-8">
        <section className="cl-tarjeta overflow-hidden">
          <div className="cl-titulo"><h2 className="cl-h2">{v.nombre}, <span className="cl-cifra">{v.placa}</span></h2><span className="text-xs">{ub.texto}</span></div>
          <Mapa puntos={puntos} alElegir={() => undefined} ruta={ruta} claveVista={v.id} />
        </section>
        <section className="cl-tarjeta">
          <div className="cl-titulo"><h2 className="cl-h2">Ficha de recorrido</h2></div>
          <div className="cl-cuerpo grid gap-4 md:grid-cols-4">
            <div><p className="text-xs">Hora de encendido</p><p className="cl-cifra font-semibold text-[var(--tinta)]">{r.encendido}</p></div>
            <div><p className="text-xs">Velocidad máxima</p><p className="cl-cifra font-semibold text-[var(--tinta)]">{r.velocidadMaxima} km/h</p></div>
            <div><p className="text-xs">Kilómetros hoy</p><p className="cl-cifra font-semibold text-[var(--tinta)]">{km(v.km - v.kmSalida)}</p></div>
            <div><p className="text-xs">Piloto</p><p className="font-semibold text-[var(--tinta)]">{ub.piloto ? <EnlaceEmpleado id={ub.piloto.id}>{ub.piloto.nombre}</EnlaceEmpleado> : "Sin piloto"}</p></div>
            <div className="md:col-span-4"><p className="text-xs">Ruta tomada</p><p className="text-[var(--tinta)]">{r.ruta}</p></div>
            <div className="md:col-span-4">
              <p className="mb-1 text-xs">Paradas realizadas</p>
              <ul className="grid gap-1 text-sm">{r.paradas.map((p, k) => <li key={p.hora}><span className="cl-cifra">{p.hora}</span> P{k + 1}, {p.lugar}, {p.minutos} min</li>)}{!r.paradas.length && <li>Sin paradas hoy.</li>}</ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
