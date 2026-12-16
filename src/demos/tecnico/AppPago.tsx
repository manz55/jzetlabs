import { useState } from "react";
import { Fuel, Gauge, Package, PackagePlus, TriangleAlert, Truck, Wallet } from "lucide-react";
import { BONO_EVIDENCIA, inicioDelDia, km, momentoDe, q, stockTotal, type Empleado, type TipoIncidente } from "./modelos";
import { buscarProyecto, type Almacen } from "./store";
import { Campo, Sello } from "./Comunes";

const FALLAS: TipoIncidente[] = ["Pinchazo", "Falla mecánica", "Percance vial", "Rayón"];
const GASOLINERAS = ["Shell Roosevelt", "Puma Zona 10", "Texaco Mixco", "UNO Carretera a El Salvador"];

type Linea = { rotulo: string; valor: number; resta?: boolean };

export function MiPago({ a, e }: { a: Almacen; e: Empleado }) {
  const p = a.pagos.find((x) => x.e.id === e.id)!;
  const lineas: Linea[] = [
    { rotulo: "Salario base", valor: e.salario },
    { rotulo: "Incentivo de Ley", valor: p.incentivo },
    { rotulo: "Bono puntualidad GPS", valor: p.puntualidad },
    { rotulo: `Bonos por evidencias (${p.propias})`, valor: p.porEvidencia },
    { rotulo: "Bonos manuales y horas extra", valor: p.bonosManuales + p.extras },
    { rotulo: "Viáticos por reembolsar", valor: p.reembolsos },
    { rotulo: `IGSS ${e.igssActivo ? `${e.igssPct}%` : "no aplicado"}`, valor: p.igss, resta: true },
    { rotulo: e.isrActivo ? "Retención de ISR" : "ISR no aplicado", valor: p.isr, resta: true },
    { rotulo: "Cuota de préstamo o anticipo", valor: p.cuotaPrestamo, resta: true },
    { rotulo: "Descuentos", valor: p.descuentos, resta: true },
  ];
  return (
    <section className="cl-tarjeta" aria-label="Mi pago y bonos del período">
      <div className="cl-titulo"><h2 className="cl-h2">Mi pago y bonos del período</h2><Wallet size={16} strokeWidth={1.5} aria-hidden /></div>
      <div className="cl-cuerpo grid gap-3">
        <ul className="grid gap-2">
          {lineas.map((l) => (
            <li key={l.rotulo} className="flex items-baseline justify-between gap-3 text-sm">
              <span>{l.resta ? "Menos " : ""}{l.rotulo}</span>
              <strong className="cl-cifra text-[var(--tinta)]">{l.resta && l.valor ? "-" : ""}{q(l.valor)}</strong>
            </li>
          ))}
        </ul>
        <div className="flex items-baseline justify-between gap-3 border-t border-[var(--borde)] pt-3">
          <span className="font-semibold text-[var(--tinta)]">Total neto proyectado</span>
          <strong className="cl-cifra text-xl text-[var(--tinta)]">{q(p.total)}</strong>
        </div>
        <p className="text-xs">Cada evidencia enviada suma {q(BONO_EVIDENCIA)}. Este total es el mismo de Expedientes y Nómina.</p>
      </div>
    </section>
  );
}

export function MiUnidad({ a, e, alAvisar }: { a: Almacen; e: Empleado; alAvisar: (texto: string) => void }) {
  const [pestana, setPestana] = useState<"km" | "gas" | "falla">("km");
  const [kmFinal, setKmFinal] = useState("");
  const [galones, setGalones] = useState("");
  const [monto, setMonto] = useState("");
  const [gasolinera, setGasolinera] = useState(GASOLINERAS[0]);
  const [tipo, setTipo] = useState<TipoIncidente>("Pinchazo");
  const [detalle, setDetalle] = useState("");
  const v = a.vehiculos.find((x) => x.id === (e.vehiculoId ?? "v3"))!;
  const incidentesAbiertos = a.incidentes.filter((i) => i.vehiculoId === v.id && i.estado !== "Resuelto").length;

  return (
    <section className="cl-tarjeta" aria-label="Control de unidad asignada">
      <div className="cl-titulo">
        <div><h2 className="cl-h2">Unidad asignada hoy</h2><p className="text-xs">{v.nombre}, <span className="cl-cifra">{v.placa}</span></p></div>
        <Sello tono={incidentesAbiertos ? "rojo" : "verde"}>{incidentesAbiertos ? `${incidentesAbiertos} incidente${incidentesAbiertos > 1 ? "s" : ""}` : "Operativa"}</Sello>
      </div>
      <div className="cl-cuerpo grid gap-3">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"><span className="flex items-center gap-1"><Gauge size={14} strokeWidth={1.5} aria-hidden /> Odómetro <strong className="cl-cifra text-[var(--tinta)]">{km(v.km)}</strong></span><span className="flex items-center gap-1"><Fuel size={14} strokeWidth={1.5} aria-hidden /> Tanque <strong className="cl-cifra text-[var(--tinta)]">{v.combustible}%</strong></span></p>
        <div className="cl-subtabs" role="tablist" aria-label="Control de unidad">
          <button type="button" role="tab" aria-pressed={pestana === "km"} onClick={() => setPestana("km")} className="cl-vista"><Truck size={14} strokeWidth={1.5} aria-hidden /> Kilometraje</button>
          <button type="button" role="tab" aria-pressed={pestana === "gas"} onClick={() => setPestana("gas")} className="cl-vista"><Fuel size={14} strokeWidth={1.5} aria-hidden /> Gasolina</button>
          <button type="button" role="tab" aria-pressed={pestana === "falla"} onClick={() => setPestana("falla")} className="cl-vista"><TriangleAlert size={14} strokeWidth={1.5} aria-hidden /> Reportar falla</button>
        </div>
        {pestana === "km" && (
          <div className="grid gap-3">
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1"><Campo rotulo="Odómetro final de ruta"><input type="number" inputMode="numeric" min={v.km} className="cl-cifra" value={kmFinal} onChange={(x) => setKmFinal(x.target.value)} placeholder={String(v.km)} /></Campo></div>
              <button type="button" onClick={() => setKmFinal(String(v.km + 180))} className="cl-boton cl-boton-linea">+180 km</button>
            </div>
            <button type="button" disabled={!kmFinal || Number(kmFinal) < v.km} onClick={() => { const cruza = a.registrarVehiculo(e.id, v.id, Number(kmFinal)); setKmFinal(""); alAvisar(cruza ? "Kilometraje guardado. Mantenimiento próximo, se avisó al jefe." : "Odómetro final registrado."); }} className="cl-boton"><Truck size={16} strokeWidth={1.5} aria-hidden /> Registrar odómetro</button>
          </div>
        )}
        {pestana === "gas" && (
          <form className="grid gap-3" onSubmit={(ev) => { ev.preventDefault(); a.cargarEnRuta(e.id, v.id, gasolinera, Number(galones), Number(monto)); setGalones(""); setMonto(""); alAvisar("Carga de combustible enviada a la pestaña Gasolina del administrador."); }}>
            <Campo rotulo="Gasolinera"><select value={gasolinera} onChange={(x) => setGasolinera(x.target.value)}>{GASOLINERAS.map((g) => <option key={g}>{g}</option>)}</select></Campo>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Galones"><input type="number" step="0.1" min={0.1} inputMode="decimal" className="cl-cifra" value={galones} onChange={(x) => setGalones(x.target.value)} /></Campo>
              <Campo rotulo="Monto en Q"><input type="number" step="0.01" min={1} inputMode="decimal" className="cl-cifra" value={monto} onChange={(x) => setMonto(x.target.value)} /></Campo>
            </div>
            <div><button type="submit" disabled={Number(galones) <= 0 || Number(monto) <= 0} className="cl-boton"><Fuel size={16} strokeWidth={1.5} aria-hidden /> Registrar carga</button></div>
          </form>
        )}
        {pestana === "falla" && (
          <form className="grid gap-3" onSubmit={(ev) => { ev.preventDefault(); a.reportarFalla(e.id, v.id, tipo, detalle.trim()); setDetalle(""); alAvisar("Falla reportada. Aparece como incidente abierto en el panel del administrador."); }}>
            <Campo rotulo="Tipo de falla"><select value={tipo} onChange={(x) => setTipo(x.target.value as TipoIncidente)}>{FALLAS.map((f) => <option key={f}>{f}</option>)}</select></Campo>
            <Campo rotulo="Qué pasó"><textarea value={detalle} onChange={(x) => setDetalle(x.target.value)} placeholder="Ejemplo: luz de check engine encendida en Calzada Roosevelt" /></Campo>
            <div><button type="submit" disabled={detalle.trim().length < 5} className="cl-boton"><TriangleAlert size={16} strokeWidth={1.5} aria-hidden /> Reportar incidente</button></div>
          </form>
        )}
      </div>
    </section>
  );
}

export function MisMateriales({ a, e, alAvisar }: { a: Almacen; e: Empleado; alAvisar: (texto: string) => void }) {
  const [modo, setModo] = useState<"usar" | "pedir">("usar");
  const [materialId, setMaterialId] = useState(a.inventario[0].id);
  const [cantidad, setCantidad] = useState("1");
  const p = buscarProyecto(e.proyectoId);
  const material = a.inventario.find((m) => m.id === materialId)!;
  const hoy = inicioDelDia();
  const usados = a.usos.filter((u) => u.empleadoId === e.id && u.ts >= hoy).sort((x, y) => y.ts - x.ts);
  const pedidos = a.pedidos.filter((x) => x.empleadoId === e.id).sort((x, y) => y.ts - x.ts);
  const n = Math.floor(Number(cantidad));

  return (
    <section className="cl-tarjeta" aria-label="Materiales y solicitud a bodega">
      <div className="cl-titulo"><h2 className="cl-h2">Materiales en {p.codigo}</h2><Package size={16} strokeWidth={1.5} aria-hidden /></div>
      <div className="cl-cuerpo grid gap-3">
        <div className="cl-subtabs" role="tablist" aria-label="Materiales">
          <button type="button" role="tab" aria-pressed={modo === "usar"} onClick={() => setModo("usar")} className="cl-vista"><Package size={14} strokeWidth={1.5} aria-hidden /> Material utilizado</button>
          <button type="button" role="tab" aria-pressed={modo === "pedir"} onClick={() => setModo("pedir")} className="cl-vista"><PackagePlus size={14} strokeWidth={1.5} aria-hidden /> Pedir material urgente</button>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_5rem] items-end gap-3">
          <Campo rotulo={modo === "usar" ? "Material" : "Material que falta"}><select value={materialId} onChange={(x) => setMaterialId(x.target.value)}>{a.inventario.map((m) => <option key={m.id} value={m.id}>{m.nombre}, stock {stockTotal(m)}</option>)}</select></Campo>
          <Campo rotulo="Cantidad"><input type="number" min={1} inputMode="numeric" className="cl-cifra" value={cantidad} onChange={(x) => setCantidad(x.target.value)} /></Campo>
        </div>
        {modo === "usar" ? (
          <button type="button" disabled={n < 1} onClick={() => { const usado = a.registrarMaterial(e.id, materialId, n); alAvisar(usado ? `${usado} ${material.unidad} descontadas del inventario y sumadas a su hoja.` : "No hay stock disponible."); }} className="cl-boton"><Package size={16} strokeWidth={1.5} aria-hidden /> Registrar material</button>
        ) : (
          <button type="button" disabled={n < 1} onClick={() => { a.pedirMaterial(e.id, materialId, n); alAvisar(`Pedido de ${n} ${material.unidad} enviado a bodega para ${p.codigo}.`); }} className="cl-boton"><PackagePlus size={16} strokeWidth={1.5} aria-hidden /> Enviar pedido a bodega</button>
        )}
        {!!usados.length && (
          <div>
            <h3 className="mb-2 text-sm">Mi hoja de hoy</h3>
            <ul className="grid gap-1 text-xs">{usados.map((u) => <li key={u.id} className="flex justify-between gap-3"><span>{a.inventario.find((m) => m.id === u.materialId)!.nombre}</span><span className="cl-cifra">{u.cantidad}, {momentoDe(u.ts)}</span></li>)}</ul>
          </div>
        )}
        {!!pedidos.length && (
          <div>
            <h3 className="mb-2 text-sm">Mis pedidos a bodega</h3>
            <ul className="grid gap-1 text-xs">{pedidos.map((x) => <li key={x.id} className="flex items-center justify-between gap-3"><span>{x.cantidad} de {a.inventario.find((m) => m.id === x.materialId)!.nombre}</span><Sello tono={x.atendido ? "verde" : "ambar"}>{x.atendido ? "Atendido" : "Pendiente"}</Sello></li>)}</ul>
          </div>
        )}
      </div>
    </section>
  );
}
