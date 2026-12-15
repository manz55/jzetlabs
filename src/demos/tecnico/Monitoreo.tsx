import { useState } from "react";
import { BellRing, Images, UserCheck } from "lucide-react";
import { coordenadas, hora, iniciales, momentoDe } from "./modelos";
import { BODEGA_CENTRAL, PROYECTOS, avanceObra, buscarProyecto, posicionEmpleado, type Almacen } from "./store";
import Mapa, { type PuntoMapa } from "./Mapa";
import { Campo, Dialogo, Sello } from "./Comunes";

const SUGERENCIAS = ["Favor subir foto del rack terminado.", "Revisar nivel de aceite del Hilux antes de salir."];

export default function Monitoreo({ a }: { a: Almacen }) {
  const [seleccion, setSeleccion] = useState("e1");
  const [galeria, setGaleria] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  const e = a.activos.find((x) => x.id === seleccion) ?? a.activos[0];
  const m = a.marcajeDe(e.id);
  const pos = posicionEmpleado(e, m);
  const fotosGaleria = galeria ? a.evidencias.filter((x) => x.empleadoId === galeria).sort((x, y) => y.ts - x.ts) : [];
  const dueno = a.activos.find((x) => x.id === galeria);

  const estadoDe = (id: string) => {
    const emp = a.empleados.find((x) => x.id === id)!;
    const p = posicionEmpleado(emp, a.marcajeDe(id));
    return { emp, p, alerta: !emp.gps ? "Alerta: Ubicación desactivada" : emp.intentoBloqueado ? "Intento de marcaje bloqueado" : "" };
  };

  const puntos = ((): PuntoMapa[] => {
    const base: PuntoMapa[] = [
      { id: "bodega", lat: BODEGA_CENTRAL.lat, lon: BODEGA_CENTRAL.lon, etiqueta: "BC", titulo: "Bodega Central Zona 12", tono: "carbon" },
      ...PROYECTOS.map((p) => ({ id: p.id, lat: p.lat, lon: p.lon, etiqueta: p.codigo.slice(-2), titulo: `${p.codigo}, ${p.cliente}`, tono: "carbon" as const })),
    ];
    const gente = a.activos.map((emp, i) => {
      const p = posicionEmpleado(emp, a.marcajeDe(emp.id));
      const separacion = p.estado === "sitio" ? a.activos.slice(0, i).filter((x) => x.proyectoId === emp.proyectoId && a.marcajeDe(x.id)).length * 0.0012 : 0;
      const tono = !emp.gps || emp.intentoBloqueado ? "rojo" : p.estado === "sitio" ? "verde" : p.estado === "parada" ? "ambar" : "cobalto";
      return { id: emp.id, lat: p.lat + separacion, lon: p.lon + separacion, etiqueta: iniciales(emp.nombre), titulo: `${emp.nombre}, ${p.direccion}`, tono, nombre: emp.nombre.split(" ")[0], estado: !emp.gps ? "Ubicación desactivada" : emp.intentoBloqueado ? "Marcaje bloqueado" : p.estado === "sitio" ? "En sitio" : p.estado === "parada" ? "Parada" : "En tránsito" } as PuntoMapa;
    });
    return [...base, ...gente];
  })();

  const alElegir = (id: string) => { if (a.activos.some((x) => x.id === id)) setSeleccion(id); };

  const base = m?.entrada ?? a.ahora;
  const linea: { hora: number; texto: string }[] = [
    { hora: base - 70 * 60_000, texto: "Salida de Bodega Central, Zona 12" },
    { hora: base - 55 * 60_000, texto: `En tránsito por ${e.ubicacion.direccion.split(",")[0]}` },
    { hora: base - 38 * 60_000, texto: `Parada de ${e.ubicacion.paradaMin} min en ${e.ubicacion.paradaLugar}` },
    m ? { hora: m.entrada, texto: `Llegada a ${buscarProyecto(e.proyectoId).cliente}, ${m.origen}` } : { hora: a.ahora, texto: pos.estado === "parada" ? pos.parada : `En tránsito a ${pos.velocidad} km/h, ${pos.trafico}` },
  ];
  if (m?.salida) linea.push({ hora: m.salida, texto: "Salida de obra" });

  const marcarPorEl = () => {
    if (!m) { a.marcarEntrada(e.id, "Marcado desde oficina"); setAviso(`Entrada de ${e.nombre} registrada desde oficina.`); }
    else if (!m.salida) { a.marcarSalida(e.id); setAviso(`Salida de ${e.nombre} registrada desde oficina.`); }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="grid min-w-0 content-start gap-6 xl:col-span-8">
        <section className="cl-tarjeta overflow-hidden">
          <div className="cl-titulo">
            <h2 className="cl-h2">Mapa en vivo, Ciudad de Guatemala y Mixco</h2>
            <span className="text-xs">{a.resumen.enSitio} en sitio, actualizado {hora(a.ahora)}</span>
          </div>
          <Mapa puntos={puntos} seleccionado={seleccion} alElegir={alElegir} />
          <ul className="cl-leyenda">
            <li><i className="cl-pin-muestra cl-pin-verde" /> En sitio (Obra)</li>
            <li><i className="cl-pin-muestra cl-pin-cobalto" /> En tránsito</li>
            <li><i className="cl-pin-muestra cl-pin-ambar" /> Parada registrada</li>
            <li><i className="cl-pin-muestra cl-pin-rojo" /> Alerta</li>
          </ul>
        </section>

        <section className="cl-tarjeta">
          <div className="cl-titulo"><h2 className="cl-h2">Control del día</h2></div>
          <div className="overflow-x-auto">
            <table className="cl-tabla">
              <thead><tr><th>Empleado</th><th>Estado</th><th>Ubicación actual</th><th>Puntualidad</th><th>Paradas</th><th>Evidencia</th></tr></thead>
              <tbody>
                {a.activos.map((emp) => {
                  const { p, alerta } = estadoDe(emp.id);
                  const mm = a.marcajeDe(emp.id);
                  const n = a.evidencias.filter((x) => x.empleadoId === emp.id).length;
                  return (
                    <tr key={emp.id} className="cl-seleccion cursor-pointer" data-activa={emp.id === seleccion ? "" : undefined} onClick={() => setSeleccion(emp.id)}>
                      <td className={emp.id === seleccion ? "border-l-4 border-blue-700" : "border-l-4 border-transparent"}>
                        <button type="button" onClick={() => setSeleccion(emp.id)} aria-pressed={emp.id === seleccion} className="cl-fila-boton cl-fila-avatar">
                          <span className="cl-avatar" aria-hidden>{iniciales(emp.nombre)}</span>
                          <span><strong>{emp.nombre}</strong><span className="cl-sub">{emp.puesto}</span></span>
                        </button>
                      </td>
                      <td>
                        {alerta ? <Sello tono="rojo">{alerta}</Sello> : p.estado === "sitio" ? <Sello tono="verde">En sitio (Obra)</Sello> : p.estado === "parada" ? <Sello tono="ambar">Parada registrada</Sello> : <Sello tono="cobalto">En tránsito</Sello>}
                        {p.estado === "transito" && <span className="cl-sub">{p.velocidad} km/h, {p.trafico}</span>}
                      </td>
                      <td><span className="cl-dir">{p.direccion}</span><span className="cl-sub cl-cifra">{coordenadas(p.lat, p.lon)}</span></td>
                      <td>{mm ? <Sello tono={mm.tarde ? "ambar" : "verde"}>{mm.tarde ? "Tardanza" : "A tiempo"}</Sello> : <Sello tono="acero">Pendiente</Sello>}{mm && <span className="cl-sub cl-cifra">{hora(mm.entrada)}</span>}</td>
                      <td>{emp.ubicacion.paradaMin} min<span className="cl-sub">{emp.ubicacion.paradaLugar}</span></td>
                      <td>{n ? <button type="button" onClick={(ev) => { ev.stopPropagation(); setGaleria(emp.id); }} className="cl-enlace">Ver evidencia ({n} {n === 1 ? "foto" : "fotos"})</button> : <span className="cl-sub">Pendiente</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <aside className="cl-tarjeta min-w-0 self-start xl:sticky xl:top-36 xl:col-span-4" aria-label={`Ficha de ${e.nombre}`}>
        <div className="cl-titulo">
          <div><h2 className="cl-h2">{e.nombre}</h2><p className="text-xs">{e.puesto}, {e.telefono}</p></div>
          <Sello tono={pos.estado === "sitio" ? "verde" : pos.estado === "parada" ? "ambar" : "cobalto"}>{pos.estado === "sitio" ? "En sitio" : pos.estado === "parada" ? "Parada" : "En tránsito"}</Sello>
        </div>
        <div className="cl-cuerpo grid gap-4">
          {aviso && <p className="cl-aviso" role="status">{aviso}</p>}
          <dl className="grid gap-3">
            <div><dt className="text-xs">Ubicación exacta</dt><dd className="font-semibold text-[var(--tinta)]">{a.puede.ubicaciones ? pos.direccion : "Sin permiso para ver ubicaciones"}</dd>{a.puede.ubicaciones && <dd className="cl-cifra text-xs">{coordenadas(pos.lat, pos.lon)}</dd>}</div>
            <div><dt className="text-xs">Avance de {buscarProyecto(e.proyectoId).codigo}</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{avanceObra(a.tareas, e.proyectoId).hechas} de {avanceObra(a.tareas, e.proyectoId).total} tareas, {avanceObra(a.tareas, e.proyectoId).porcentaje}%</dd></div>
            <div><dt className="text-xs">Dispositivo vinculado</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{e.dispositivo}</dd></div>
          </dl>
          <div>
            <h3 className="mb-2 text-sm">Línea de tiempo del día</h3>
            <ol className="cl-linea">
              {linea.map((l, i) => <li key={i}><span className="cl-cifra">{hora(l.hora)}</span> {l.texto}</li>)}
              {e.intentoBloqueado && <li className="text-[var(--rojo)]"><span className="cl-cifra">{hora(e.intentoBloqueado)}</span> Intento de marcaje bloqueado desde otro dispositivo</li>}
              {!e.gps && <li className="text-[var(--rojo)]"><span className="cl-cifra">{hora(a.ahora)}</span> Ubicación GPS desactivada en el teléfono</li>}
            </ol>
          </div>
          {a.evidencias.some((x) => x.empleadoId === e.id) && <button type="button" onClick={() => setGaleria(e.id)} className="cl-boton cl-boton-linea cl-boton-chico justify-self-start"><Images size={14} strokeWidth={1.5} aria-hidden /> Ver evidencia</button>}
          <div className="grid gap-2 border-t border-[var(--borde)] pt-4">
            <div className="flex flex-wrap gap-2">{SUGERENCIAS.map((s) => <button key={s} type="button" onClick={() => setTexto(s)} className="cl-boton cl-boton-linea cl-boton-chico">{s}</button>)}</div>
            <Campo rotulo="Mensaje al móvil"><textarea value={texto} onChange={(x) => setTexto(x.target.value)} /></Campo>
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={!a.puede.ubicaciones || !texto.trim()} onClick={() => { a.enviarAlerta(e.id, texto.trim()); setTexto(""); setAviso(`Alerta enviada al móvil de ${e.nombre}.`); }} className="cl-boton"><BellRing size={16} strokeWidth={1.5} aria-hidden /> Enviar alerta al móvil</button>
              <button type="button" disabled={!a.puede.marcar || !!m?.salida} onClick={marcarPorEl} className="cl-boton cl-boton-linea"><UserCheck size={16} strokeWidth={1.5} aria-hidden /> Marcar por él</button>
            </div>
          </div>
        </div>
      </aside>

      <Dialogo abierto={!!galeria} alCerrar={() => setGaleria(null)} titulo="Evidencia fotográfica">
        {dueno && (
          <div className="grid gap-4 p-5">
            <div className="flex items-start justify-between gap-3"><div><h2 className="cl-h2">Evidencia de {dueno.nombre}</h2><p className="text-xs">{buscarProyecto(dueno.proyectoId).codigo}, {buscarProyecto(dueno.proyectoId).cliente}</p></div><button type="button" onClick={() => setGaleria(null)} className="cl-boton cl-boton-linea cl-boton-chico">Cerrar</button></div>
            <ul className="grid gap-4">
              {fotosGaleria.map((f) => {
                const p = buscarProyecto(f.proyectoId);
                return (
                  <li key={f.id} className="grid gap-1">
                    <img src={f.foto} alt={f.tipo} className="w-full rounded" />
                    <p className="text-[var(--tinta)]">{f.nota}</p>
                    <p className="cl-cifra text-xs">{momentoDe(f.ts)}, GPS {coordenadas(p.lat, p.lon)}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Dialogo>
    </div>
  );
}
