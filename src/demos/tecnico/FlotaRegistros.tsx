import { useState } from "react";
import { fechaDe, isoDia, type EstadoIncidente, type TipoIncidente } from "./modelos";
import type { Almacen } from "./store";
import { Campo, Sello } from "./Comunes";
import { EnlaceEmpleado, EnlaceVehiculo } from "./Enlaces";

const dia = (ms: number) => fechaDe(isoDia(new Date(ms)));
const TIPOS: TipoIncidente[] = ["Pinchazo", "Rayón", "Multa EMETRA", "Falla mecánica", "Percance vial"];
const ESTADOS: EstadoIncidente[] = ["Abierto", "En proceso", "Resuelto"];
const GASOLINERAS = ["Shell Roosevelt", "Puma Zona 10", "Texaco Mixco", "UNO Carretera a El Salvador", "Shell Cayalá"];

export function Incidentes({ a }: { a: Almacen }) {
  const [vehiculoId, setVehiculoId] = useState("v1");
  const [tipo, setTipo] = useState<TipoIncidente>(TIPOS[0]);
  const [descripcion, setDescripcion] = useState("");
  const [responsable, setResponsable] = useState(a.activos[0].nombre);
  const [estado, setEstado] = useState<EstadoIncidente>("Abierto");

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="cl-tarjeta min-w-0 xl:col-span-8">
        <div className="cl-titulo"><h2 className="cl-h2">Novedades de flota</h2><span className="text-xs">{a.incidentes.filter((i) => i.estado !== "Resuelto").length} sin resolver</span></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Fecha</th><th>Vehículo</th><th>Incidente</th><th>Responsable</th><th>Estado</th></tr></thead>
            <tbody>
              {a.incidentes.map((i) => {
                const v = a.vehiculos.find((x) => x.id === i.vehiculoId)!;
                return (
                  <tr key={i.id}>
                    <td className="cl-cifra">{dia(i.ts)}</td>
                    <td className="font-semibold">{v.nombre}<span className="cl-sub cl-cifra"><EnlaceVehiculo id={v.id}>{v.placa}</EnlaceVehiculo></span></td>
                    <td>
                      <select aria-label={`Tipo de incidente en ${v.placa}`} value={i.tipo} onChange={(e) => a.editarIncidente(i.id, { tipo: e.target.value as TipoIncidente })} className="cl-selector">{TIPOS.map((t) => <option key={t}>{t}</option>)}</select>
                      <input aria-label={`Descripción en ${v.placa}`} className="mt-1 min-w-40" value={i.descripcion} onChange={(e) => a.editarIncidente(i.id, { descripcion: e.target.value })} />
                    </td>
                    <td>
                      <select aria-label={`Responsable de ${i.tipo} en ${v.placa}`} value={i.responsable} onChange={(e) => a.editarIncidente(i.id, { responsable: e.target.value })} className="cl-selector">{[...new Set([i.responsable, ...a.activos.map((x) => x.nombre)])].map((n) => <option key={n}>{n}</option>)}</select>
                      {a.empleados.find((x) => x.nombre === i.responsable) && <span className="cl-sub text-xs"><EnlaceEmpleado id={a.empleados.find((x) => x.nombre === i.responsable)!.id}>ver ficha</EnlaceEmpleado></span>}
                    </td>
                    <td>
                      <select aria-label={`Estado de ${i.tipo} en ${v.placa}`} value={i.estado} onChange={(e) => a.cambiarEstadoIncidente(i.id, e.target.value as EstadoIncidente)} className="cl-selector">{ESTADOS.map((s) => <option key={s}>{s}</option>)}</select>
                      <Sello tono={i.estado === "Resuelto" ? "verde" : i.estado === "Abierto" ? "ambar" : "cobalto"}>{i.estado}</Sello>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <form className="cl-tarjeta min-w-0 self-start xl:col-span-4" onSubmit={(ev) => { ev.preventDefault(); a.reportarIncidente(vehiculoId, tipo, descripcion.trim(), responsable, estado); setDescripcion(""); }}>
        <div className="cl-titulo"><h2 className="cl-h2">Reportar incidente</h2></div>
        <div className="cl-cuerpo grid gap-3">
          <Campo rotulo="Vehículo"><select value={vehiculoId} onChange={(e) => setVehiculoId(e.target.value)}>{a.vehiculos.map((v) => <option key={v.id} value={v.id}>{v.nombre}, {v.placa}</option>)}</select></Campo>
          <Campo rotulo="Tipo"><select value={tipo} onChange={(e) => setTipo(e.target.value as TipoIncidente)}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></Campo>
          <Campo rotulo="Descripción"><textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required /></Campo>
          <Campo rotulo="Responsable"><select value={responsable} onChange={(e) => setResponsable(e.target.value)}>{a.activos.map((e) => <option key={e.id}>{e.nombre}</option>)}</select></Campo>
          <Campo rotulo="Estado"><select value={estado} onChange={(e) => setEstado(e.target.value as EstadoIncidente)}>{ESTADOS.map((s) => <option key={s}>{s}</option>)}</select></Campo>
          <div><button type="submit" className="cl-boton">Reportar incidente</button></div>
        </div>
      </form>
    </div>
  );
}

export function Gasolina({ a }: { a: Almacen }) {
  const [vehiculoId, setVehiculoId] = useState("v1");
  const [gasolinera, setGasolinera] = useState(GASOLINERAS[0]);
  const [galones, setGalones] = useState("");
  const [monto, setMonto] = useState("");
  const [odometro, setOdometro] = useState("");
  const v = a.vehiculos.find((x) => x.id === vehiculoId)!;
  const cargas = a.vehiculos
    .flatMap((x) => {
      const ordenadas = [...x.cargas].sort((p, r) => p.odometro - r.odometro);
      return ordenadas.map((c, i) => ({ ...c, vehiculo: x, rendimiento: i ? (c.odometro - ordenadas[i - 1].odometro) / c.galones : null }));
    })
    .sort((x, y) => y.ts - x.ts);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="cl-tarjeta min-w-0 xl:col-span-8">
        <div className="cl-titulo"><h2 className="cl-h2">Vales y cargas de combustible</h2><span className="text-xs">Edite galones, monto y gasolinera en la fila</span></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Fecha</th><th>Vehículo</th><th>Gasolinera</th><th className="cl-num">Galones</th><th className="cl-num">Monto</th><th className="cl-num">Odómetro</th><th className="cl-num">Rendimiento</th></tr></thead>
            <tbody>
              {cargas.map((c) => (
                <tr key={c.id}>
                  <td className="cl-cifra">{dia(c.ts)}</td>
                  <td className="font-semibold">{c.vehiculo.nombre}<span className="cl-sub cl-cifra"><EnlaceVehiculo id={c.vehiculo.id}>{c.vehiculo.placa}</EnlaceVehiculo></span></td>
                  <td><select aria-label="Gasolinera" value={c.gasolinera} onChange={(e) => a.editarCarga(c.vehiculo.id, c.id, { gasolinera: e.target.value })} className="cl-selector">{[...new Set([c.gasolinera, ...GASOLINERAS])].map((g) => <option key={g}>{g}</option>)}</select></td>
                  <td className="cl-num"><input aria-label="Galones" type="number" min={0} step="0.1" inputMode="decimal" className="cl-cifra cl-chico" value={c.galones} onChange={(e) => a.editarCarga(c.vehiculo.id, c.id, { galones: Math.max(0, Number(e.target.value)) })} /></td>
                  <td className="cl-num"><input aria-label="Monto de la carga" type="number" min={0} inputMode="decimal" className="cl-cifra cl-chico" value={c.monto} onChange={(e) => a.editarCarga(c.vehiculo.id, c.id, { monto: Math.max(0, Number(e.target.value)) })} /></td>
                  <td className="cl-num cl-cifra">{c.odometro.toLocaleString("en-US")}</td>
                  <td className="cl-num cl-cifra">{c.rendimiento ? `${c.rendimiento.toFixed(1)} km/gal` : "Primera carga"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <form className="cl-tarjeta min-w-0 self-start xl:col-span-4" onSubmit={(ev) => { ev.preventDefault(); a.cargarCombustible(v.id, gasolinera, Number(galones), Number(monto), Number(odometro) || v.km); setGalones(""); setMonto(""); setOdometro(""); }}>
        <div className="cl-titulo"><h2 className="cl-h2">Registrar carga</h2></div>
        <div className="cl-cuerpo grid gap-3">
          <Campo rotulo="Vehículo"><select value={vehiculoId} onChange={(e) => setVehiculoId(e.target.value)}>{a.vehiculos.map((x) => <option key={x.id} value={x.id}>{x.nombre}, {x.placa}</option>)}</select></Campo>
          <Campo rotulo="Gasolinera"><select value={gasolinera} onChange={(e) => setGasolinera(e.target.value)}>{GASOLINERAS.map((g) => <option key={g}>{g}</option>)}</select></Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Galones"><input type="number" min={1} step="0.1" inputMode="decimal" className="cl-cifra" value={galones} onChange={(e) => { setGalones(e.target.value); setMonto(String(Math.round(Number(e.target.value) * 32))); }} required /></Campo>
            <Campo rotulo="Monto Q"><input type="number" min={1} inputMode="numeric" className="cl-cifra" value={monto} onChange={(e) => setMonto(e.target.value)} required /></Campo>
          </div>
          <Campo rotulo="Odómetro al cargar"><input type="number" min={v.km} inputMode="numeric" className="cl-cifra" value={odometro} onChange={(e) => setOdometro(e.target.value)} placeholder={String(v.km)} /></Campo>
          <div><button type="submit" className="cl-boton">Registrar carga</button></div>
        </div>
      </form>
    </div>
  );
}
