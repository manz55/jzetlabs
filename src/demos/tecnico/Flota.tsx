import { useState } from "react";
import { MapPin, PackagePlus, UserRoundPlus, Wrench, X } from "lucide-react";
import { fechaDe, hora, isoDia, km, momentoDe, q, type TipoServicio } from "./modelos";
import { PROYECTOS, buscarProyecto, proximoAServicio, restantes, ubicacionVehiculo, type Almacen } from "./store";
import { Barra, Campo, Dialogo, Sello } from "./Comunes";

const TIPOS: TipoServicio[] = ["Mantenimiento preventivo", "Reparación mecánica", "Incidente / choque"];

type Modal = { tipo: "unidad" | "servicio" | "material"; id: string } | null;

export default function Flota({ a }: { a: Almacen }) {
  const [modal, setModal] = useState<Modal>(null);
  const [modo, setModo] = useState<"asignar" | "compra">("asignar");
  const [tipo, setTipo] = useState<TipoServicio>(TIPOS[0]);
  const [descripcion, setDescripcion] = useState("");
  const [taller, setTaller] = useState("");
  const [costo, setCosto] = useState("");
  const [odometro, setOdometro] = useState("");
  const [tecnico, setTecnico] = useState("");
  const [cantidad, setCantidad] = useState("1");
  const [aviso, setAviso] = useState("");
  const cerrar = () => setModal(null);
  const v = modal && modal.tipo !== "material" ? a.vehiculos.find((x) => x.id === modal.id) : undefined;
  const mat = modal?.tipo === "material" ? a.inventario.find((x) => x.id === modal.id) : undefined;
  const dia = (ms: number) => fechaDe(isoDia(new Date(ms)));
  const quienLleva = (id: string) => a.activos.find((e) => e.vehiculoId === id);

  const abrirServicio = (id: string) => { setTipo(TIPOS[0]); setDescripcion(""); setTaller(""); setCosto(""); setOdometro(""); setModal({ tipo: "servicio", id }); };
  const abrirMaterial = (id: string) => { setModo("asignar"); setCantidad("1"); setTecnico(a.activos[0]?.id ?? ""); setModal({ tipo: "material", id }); };

  return (
    <div className="grid gap-6">
      {aviso && <p className="cl-aviso" role="status">{aviso}</p>}
      <section aria-label="Vehículos">
        <h2 className="cl-h2 mb-3">Vehículos con rastreo GPS en vivo</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {a.vehiculos.map((x) => {
            const quien = quienLleva(x.id);
            const alerta = proximoAServicio(x);
            return (
              <article key={x.id} className="cl-tarjeta cl-card">
                <button type="button" onClick={() => setModal({ tipo: "unidad", id: x.id })} className="cl-card-boton" aria-label={`Ver detalle de ${x.nombre} ${x.placa}`}>
                  <span className="flex items-start justify-between gap-2"><strong className="text-[var(--marino)]">{x.nombre}<span className="cl-sub">{x.placa}</span></strong><Sello tono={x.estado === "Operativo" ? (alerta ? "ambar" : "verde") : "rojo"}>{x.estado === "Operativo" ? (alerta ? "Mantenimiento próximo" : "Operativo") : "Con incidente"}</Sello></span>
                  <span className="flex items-start gap-2 text-xs"><MapPin size={14} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /> {ubicacionVehiculo(a, x)}</span>
                  <span className="text-xs">Lo lleva hoy: <strong className="text-[var(--marino)]">{quien?.nombre ?? "Disponible"}</strong></span>
                  <span className="text-xs">Kilometraje {km(x.km)}, último mantenimiento {dia(x.ultimoMantenimiento)}</span>
                  <Barra valor={((x.km - (x.proximo - x.intervalo)) / x.intervalo) * 100} tono={alerta ? "ambar" : "verde"} />
                  <span className="text-xs">{restantes(x) > 0 ? `Faltan ${km(restantes(x))} para el servicio de ${km(x.proximo)}` : "Servicio vencido"}</span>
                </button>
                <div className="px-4 pb-4"><button type="button" onClick={() => abrirServicio(x.id)} className="cl-boton cl-boton-linea cl-boton-chico"><Wrench size={14} strokeWidth={1.5} aria-hidden /> Registrar servicio / incidente</button></div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-label="Bodega">
        <h2 className="cl-h2 mb-3">Bodega y materiales</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {a.inventario.map((m) => (
            <button key={m.id} type="button" onClick={() => abrirMaterial(m.id)} className="cl-tarjeta cl-card cl-card-boton" aria-label={`Gestionar ${m.nombre}`}>
              <strong className="text-[var(--marino)]">{m.nombre}</strong>
              <span className="text-2xl font-bold text-[var(--marino)]">{m.stock}<span className="ml-1 text-xs font-normal">{m.unidad}</span></span>
              <Barra valor={Math.min(100, (m.stock / (m.minimo * 4)) * 100)} tono={m.stock <= m.minimo ? "ambar" : "verde"} />
              <span className="text-xs">{m.stock <= m.minimo ? "Stock bajo" : `Mínimo ${m.minimo}`}</span>
            </button>
          ))}
        </div>
      </section>

      <Dialogo abierto={modal?.tipo === "unidad"} alCerrar={cerrar} titulo="Detalle de unidad">
        {v && (
          <div className="grid gap-4 p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="cl-h2">{v.nombre}, {v.placa}</h2><p className="text-xs">{ubicacionVehiculo(a, v)}</p></div><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea cl-boton-chico"><X size={14} strokeWidth={1.5} aria-hidden /> Cerrar</button></div>
            <div>
              <h3 className="mb-1 text-sm">Ruta GPS del día</h3>
              {(() => {
                const e = quienLleva(v.id);
                const m = e && a.marcajeDe(e.id);
                return (
                  <ol className="grid gap-1 text-xs">
                    <li>Salida de bodega central, Zona 12</li>
                    <li>Paso por {v.ruta}</li>
                    <li>{e && m ? `${hora(m.entrada)}, llegada a ${buscarProyecto(e.proyectoId).cliente}` : e ? `En trayecto hacia ${buscarProyecto(e.proyectoId).cliente}` : "Sin ruta activa"}</li>
                    <li>Recorrido de hoy: {km(v.km - v.kmSalida)} (salida {km(v.kmSalida)})</li>
                  </ol>
                );
              })()}
            </div>
            <div>
              <h3 className="mb-1 text-sm">Historial de servicios e incidentes</h3>
              <ul className="grid gap-2">
                {v.historial.map((s) => (
                  <li key={s.id} className="cl-fila"><div className="min-w-0"><p className="text-[var(--marino)]">{s.tipo}, {dia(s.ts)}</p><p className="text-xs">{s.descripcion}. {s.taller}</p></div><strong className="text-[var(--marino)]">{q(s.costo)}</strong></li>
                ))}
              </ul>
            </div>
            <div className="flex gap-3"><button type="button" onClick={() => abrirServicio(v.id)} className="cl-boton"><Wrench size={16} strokeWidth={1.5} aria-hidden /> Registrar servicio / incidente</button><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea">Cerrar</button></div>
          </div>
        )}
      </Dialogo>

      <Dialogo abierto={modal?.tipo === "servicio"} alCerrar={cerrar} titulo="Registrar servicio o incidente">
        {v && (
          <form
            className="grid gap-4 p-5"
            onSubmit={(ev) => {
              ev.preventDefault();
              a.registrarServicioVehiculo(v.id, tipo, descripcion.trim(), taller.trim(), Number(costo) || 0, odometro ? Number(odometro) : null);
              setAviso(`${tipo} registrado en ${v.nombre} ${v.placa}.`);
              cerrar();
            }}
          >
            <div className="flex items-start justify-between gap-3"><div><h2 className="cl-h2">Registrar servicio o incidente</h2><p className="text-xs">{v.nombre}, {v.placa}</p></div><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea cl-boton-chico"><X size={14} strokeWidth={1.5} aria-hidden /> Cerrar</button></div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo">
              {TIPOS.map((t) => <button key={t} type="button" aria-pressed={tipo === t} onClick={() => setTipo(t)} className="cl-vista">{t}</button>)}
            </div>
            <Campo rotulo="Descripción"><textarea value={descripcion} onChange={(x) => setDescripcion(x.target.value)} required /></Campo>
            <div className="grid gap-3 sm:grid-cols-3">
              <Campo rotulo="Taller"><input value={taller} onChange={(x) => setTaller(x.target.value)} required /></Campo>
              <Campo rotulo="Costo Q"><input type="number" min={0} inputMode="numeric" value={costo} onChange={(x) => setCosto(x.target.value)} required /></Campo>
              <Campo rotulo="Odómetro actual"><input type="number" min={v.km} inputMode="numeric" value={odometro} onChange={(x) => setOdometro(x.target.value)} placeholder={String(v.km)} /></Campo>
            </div>
            <div className="flex gap-3"><button type="submit" className="cl-boton">Guardar</button><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea">Cancelar</button></div>
          </form>
        )}
      </Dialogo>

      <Dialogo abierto={modal?.tipo === "material"} alCerrar={cerrar} titulo="Gestión de material">
        {mat && (
          <div className="grid gap-4 p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="cl-h2">{mat.nombre}</h2><p className="text-xs">Stock actual: {mat.stock} {mat.unidad}</p></div><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea cl-boton-chico"><X size={14} strokeWidth={1.5} aria-hidden /> Cerrar</button></div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Acción">
              <button type="button" aria-pressed={modo === "asignar"} onClick={() => setModo("asignar")} className="cl-vista"><UserRoundPlus size={16} strokeWidth={1.5} aria-hidden /> Asignar a técnico / obra</button>
              <button type="button" aria-pressed={modo === "compra"} onClick={() => setModo("compra")} className="cl-vista"><PackagePlus size={16} strokeWidth={1.5} aria-hidden /> Ingresar compra a bodega (+)</button>
            </div>
            <form
              className="grid gap-3"
              onSubmit={(ev) => {
                ev.preventDefault();
                const n = Math.floor(Number(cantidad));
                if (n < 1) return;
                if (modo === "compra") { a.ingresarCompra(mat.id, n); setAviso(`Ingresaron ${n} ${mat.unidad} de ${mat.nombre} a bodega.`); }
                else { const usado = a.registrarMaterial(tecnico, mat.id, n); setAviso(`${usado} ${mat.unidad} de ${mat.nombre} asignadas a ${a.nombreDe(tecnico)}.`); }
                cerrar();
              }}
            >
              {modo === "asignar" && (
                <Campo rotulo="Técnico">
                  <select value={tecnico} onChange={(x) => setTecnico(x.target.value)}>{a.activos.map((e) => <option key={e.id} value={e.id}>{e.nombre}, {buscarProyecto(e.proyectoId).codigo}</option>)}</select>
                </Campo>
              )}
              <Campo rotulo="Cantidad"><input type="number" min={1} inputMode="numeric" value={cantidad} onChange={(x) => setCantidad(x.target.value)} required /></Campo>
              <div className="flex gap-3"><button type="submit" className="cl-boton">Guardar</button><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea">Cancelar</button></div>
            </form>
            <div>
              <h3 className="mb-1 text-sm">Últimas asignaciones</h3>
              <ul className="grid gap-1 text-xs">
                {a.usos.filter((u) => u.materialId === mat.id).sort((x, y) => y.ts - x.ts).slice(0, 4).map((u) => <li key={u.id}>{momentoDe(u.ts)}, {u.cantidad} a {a.nombreDe(u.empleadoId)}, {PROYECTOS.find((p) => p.id === u.proyectoId)?.codigo}</li>)}
                {!a.usos.some((u) => u.materialId === mat.id) && <li>Sin asignaciones hoy.</li>}
              </ul>
            </div>
          </div>
        )}
      </Dialogo>
    </div>
  );
}
