import { useState } from "react";
import { BellRing, UserCheck, X } from "lucide-react";
import { coordenadas, hora, iniciales, momentoDe } from "./modelos";
import { buscarProyecto, type Almacen } from "./store";
import { Campo, Dialogo, Sello } from "./Comunes";

const SUGERENCIAS = ["Favor subir foto del rack terminado.", "Revisar nivel de aceite del Hilux antes de salir."];

export default function Monitoreo({ a }: { a: Almacen }) {
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [alerta, setAlerta] = useState(false);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  const e = a.activos.find((x) => x.id === seleccion);
  const m = e && a.marcajeDe(e.id);
  const evidencias = e ? a.evidencias.filter((x) => x.empleadoId === e.id).sort((x, y) => y.ts - x.ts) : [];

  const ubicacion = (id: string) => {
    const emp = a.empleados.find((x) => x.id === id)!;
    if (emp.intentoBloqueado) return { texto: "Intento de marcaje bloqueado", tono: "rojo" as const };
    if (!emp.gps) return { texto: "Alerta: Ubicación desactivada", tono: "rojo" as const };
    if (a.marcajeDe(id)) return { texto: "GPS Activo en obra", tono: "verde" as const };
    return { texto: "Sin marcar", tono: "acero" as const };
  };

  const marcarPorEl = () => {
    if (!e) return;
    if (!m) { a.marcarEntrada(e.id, "Marcado desde oficina"); setAviso(`Entrada de ${e.nombre} registrada desde oficina.`); }
    else if (!m.salida) { a.marcarSalida(e.id); setAviso(`Salida de ${e.nombre} registrada desde oficina.`); }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className={`cl-tarjeta min-w-0 ${e ? "xl:col-span-7" : "xl:col-span-12"}`}>
        <div className="cl-titulo"><h2 className="cl-h2">Monitoreo en vivo</h2><span className="text-xs">{a.resumen.enSitio} en sitio, actualizado {hora(a.ahora)}</span></div>
        {aviso && <p className="cl-aviso m-4" role="status">{aviso}</p>}
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Empleado</th><th>Puntualidad</th><th>Ubicación</th><th>Evidencia</th></tr></thead>
            <tbody>
              {a.activos.map((emp) => {
                const mm = a.marcajeDe(emp.id);
                const u = ubicacion(emp.id);
                const n = a.evidencias.filter((x) => x.empleadoId === emp.id).length;
                return (
                  <tr key={emp.id} className="cl-seleccion" data-activa={emp.id === seleccion ? "" : undefined}>
                    <td>
                      <button type="button" onClick={() => setSeleccion(emp.id)} aria-pressed={emp.id === seleccion} className="cl-fila-boton cl-fila-avatar">
                        <span className="cl-avatar" aria-hidden>{iniciales(emp.nombre)}</span>
                        <span><strong>{emp.nombre}</strong><span className="cl-sub">{emp.puesto}, {buscarProyecto(emp.proyectoId).codigo}</span></span>
                      </button>
                    </td>
                    <td>{mm ? <Sello tono={mm.tarde ? "ambar" : "verde"}>{mm.tarde ? "Tardanza" : "A tiempo"}</Sello> : <Sello tono="acero">Pendiente</Sello>}{mm && <span className="cl-sub">Entrada {hora(mm.entrada)}</span>}</td>
                    <td><Sello tono={u.tono === "rojo" ? "rojo" : u.tono}>{u.texto}</Sello></td>
                    <td><Sello tono={n ? "verde" : "ambar"}>{n ? "Evidencia subida" : "Pendiente"}</Sello></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {e && (
        <aside className="cl-tarjeta min-w-0 self-start xl:sticky xl:top-36 xl:col-span-5" aria-label={`Ficha rápida de ${e.nombre}`}>
          <div className="cl-titulo">
            <div><h2 className="cl-h2">{e.nombre}</h2><p className="text-xs">{e.puesto}, {e.telefono}</p></div>
            <button type="button" onClick={() => setSeleccion(null)} className="cl-boton cl-boton-linea cl-boton-chico"><X size={14} strokeWidth={1.5} aria-hidden /> Cerrar</button>
          </div>
          <div className="cl-cuerpo grid gap-4">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div><dt className="text-xs">Coordenadas</dt><dd className="font-semibold text-[var(--marino)]">{!a.puede.ubicaciones ? "Sin permiso" : m ? coordenadas(m.lat, m.lon) : "Fuera de perímetro"}</dd></div>
              <div><dt className="text-xs">Dispositivo autorizado</dt><dd className="font-semibold text-[var(--marino)]">{e.dispositivo}</dd></div>
            </dl>
            <div>
              <h3 className="mb-1 text-sm">Historial de marcajes del día</h3>
              <ul className="grid gap-1 text-xs">
                {m ? <li>{hora(m.entrada)}, entrada, {m.origen}{m.tarde ? ", tardanza" : ""}</li> : <li>Sin marcajes registrados.</li>}
                {m?.salida && <li>{hora(m.salida)}, salida de obra</li>}
                {e.intentoBloqueado && <li className="text-[var(--rojo)]">{hora(e.intentoBloqueado)}, intento de marcaje bloqueado desde otro dispositivo</li>}
                {!e.gps && <li className="text-[var(--rojo)]">Ubicación GPS desactivada en el teléfono</li>}
              </ul>
            </div>
            <div>
              <h3 className="mb-1 text-sm">Evidencia</h3>
              {evidencias[0] ? (
                <div className="grid gap-1">
                  <img src={evidencias[0].foto} alt={evidencias[0].tipo} className="w-full rounded" />
                  <p className="text-[var(--marino)]">{evidencias[0].nota}</p>
                  <p className="text-xs">{momentoDe(evidencias[0].ts)}, {evidencias.length} {evidencias.length === 1 ? "foto" : "fotos"} hoy</p>
                </div>
              ) : <p className="text-xs">Sin evidencias todavía.</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={!a.puede.ubicaciones} onClick={() => { setTexto(""); setAlerta(true); }} className="cl-boton"><BellRing size={16} strokeWidth={1.5} aria-hidden /> Enviar alerta al móvil</button>
              <button type="button" disabled={!a.puede.marcar || !!m?.salida} onClick={marcarPorEl} className="cl-boton cl-boton-linea"><UserCheck size={16} strokeWidth={1.5} aria-hidden /> Marcar por él</button>
            </div>
          </div>
        </aside>
      )}

      <Dialogo abierto={alerta} alCerrar={() => setAlerta(false)} titulo="Enviar alerta al móvil">
        {e && (
          <form className="grid gap-4 p-5" onSubmit={(ev) => { ev.preventDefault(); if (!texto.trim()) return; a.enviarAlerta(e.id, texto.trim()); setAviso(`Alerta enviada al móvil de ${e.nombre}.`); setAlerta(false); }}>
            <div className="flex items-start justify-between gap-3"><div><h2 className="cl-h2">Enviar alerta al móvil</h2><p className="text-xs">{e.nombre}</p></div><button type="button" onClick={() => setAlerta(false)} className="cl-boton cl-boton-linea cl-boton-chico"><X size={14} strokeWidth={1.5} aria-hidden /> Cerrar</button></div>
            <div className="flex flex-wrap gap-2">{SUGERENCIAS.map((s) => <button key={s} type="button" onClick={() => setTexto(s)} className="cl-boton cl-boton-linea cl-boton-chico">{s}</button>)}</div>
            <Campo rotulo="Mensaje"><textarea value={texto} onChange={(x) => setTexto(x.target.value)} required /></Campo>
            <div className="flex gap-3"><button type="submit" className="cl-boton">Enviar alerta</button><button type="button" onClick={() => setAlerta(false)} className="cl-boton cl-boton-linea">Cancelar</button></div>
          </form>
        )}
      </Dialogo>
    </div>
  );
}
