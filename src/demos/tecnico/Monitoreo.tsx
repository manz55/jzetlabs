import { useState } from "react";
import { coordenadas, hora, iniciales, momentoDe } from "./modelos";
import { BODEGA_CENTRAL, PROYECTOS, buscarProyecto, posicionEmpleado, type Almacen } from "./store";
import Mapa, { type PuntoMapa } from "./Mapa";
import { Dialogo, Sello } from "./Comunes";
import { EnlaceProyecto } from "./Enlaces";
import { useSeleccion } from "./navegacion";
import { ConsolaEmpleado, PanelProyecto } from "./MonitoreoConsola";

export default function Monitoreo({ a }: { a: Almacen }) {
  const [seleccion, setSeleccion] = useSeleccion("monitoreo", undefined, "e1");
  const [galeria, setGaleria] = useState<string | null>(null);
  const e = a.activos.find((x) => x.id === seleccion) ?? a.activos[0];
  const m = a.marcajeDe(e.id);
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

  const alElegir = (id: string) => {
    if (a.activos.some((x) => x.id === id)) setSeleccion(id);
    else if (PROYECTOS.some((p) => p.id === id)) setSeleccion(`prj:${id}`);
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
                        <span className="cl-sub pl-11"><EnlaceProyecto id={emp.proyectoId}>{buscarProyecto(emp.proyectoId).codigo}</EnlaceProyecto></span>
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

      {seleccion.startsWith("prj:") ? <PanelProyecto a={a} id={seleccion.slice(4)} /> : <ConsolaEmpleado a={a} e={e} m={m} alEvidencia={() => setGaleria(e.id)} />}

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
