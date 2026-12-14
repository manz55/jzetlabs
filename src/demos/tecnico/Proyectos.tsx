import { useState } from "react";
import { Image, Phone, Users } from "lucide-react";
import { duracion, hora, momentoDe, q } from "./modelos";
import { PROYECTOS, buscarProyecto, type Almacen } from "./store";
import { Barra, Dialogo, Sello } from "./Comunes";

export default function Proyectos({ a }: { a: Almacen }) {
  const [id, setId] = useState("p1");
  const [foto, setFoto] = useState<string | null>(null);
  const [contacto, setContacto] = useState<string | null>(null);
  const p = buscarProyecto(id);
  const equipo = a.colaboradores.filter((c) => c.proyectoId === id);
  const evidencias = a.evidencias.filter((e) => e.proyectoId === id).sort((x, y) => y.ts - x.ts);
  const ordenes = a.ordenes.filter((o) => o.proyectoId === id);
  const gastoMateriales = ordenes.reduce((s, o) => s + o.costo, 0);
  const gastado = gastoMateriales + p.manoDeObra;
  const presente = (cid: string) => a.marcajeDe(cid);
  const aTiempo = equipo.filter((c) => presente(c.id) && !presente(c.id)!.tarde).length;
  const llamado = a.colaboradores.find((c) => c.id === contacto);
  const fotoVista = a.evidencias.find((e) => e.id === foto);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <aside className="grid min-w-0 content-start gap-3 xl:col-span-4">
        {PROYECTOS.map((x) => {
          const gente = a.colaboradores.filter((c) => c.proyectoId === x.id);
          const llegados = gente.filter((c) => a.marcajeDe(c.id)).length;
          return (
            <button key={x.id} type="button" onClick={() => setId(x.id)} aria-pressed={x.id === id} className="cl-proyecto">
              <span className="text-xs font-semibold">{x.codigo}</span>
              <strong>{x.nombre}</strong>
              <span className="text-xs">{x.cliente}</span>
              <span className="text-xs">{llegados} de {gente.length} en sitio</span>
            </button>
          );
        })}
      </aside>

      <div className="grid min-w-0 content-start gap-6 xl:col-span-8">
        <section className="cl-tarjeta">
          <div className="cl-titulo">
            <div>
              <h2 className="cl-h2">Ficha operativa, {p.codigo}</h2>
              <p className="text-xs">{p.nombre}, {p.cliente}</p>
            </div>
            <Sello tono={aTiempo === equipo.length ? "verde" : "ambar"}>{aTiempo} de {equipo.length} a tiempo</Sello>
          </div>
          <div className="cl-cuerpo grid gap-3">
            <h3 className="flex items-center gap-2 text-sm"><Users size={16} strokeWidth={1.5} aria-hidden /> Personal asignado</h3>
            <ul className="grid gap-2">
              {equipo.map((c) => {
                const m = presente(c.id);
                const evs = a.evidencias.filter((e) => e.colaboradorId === c.id).length;
                return (
                  <li key={c.id} className="cl-fila">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--marino)]">{c.nombre}</p>
                      <p className="text-xs">{c.cargo}</p>
                      <p className="text-xs text-[var(--marino)]">
                        {m ? `${m.salida ? "Salió" : "En sitio"}, ${m.origen === "Llegada manual" ? "Entrada manual" : "Entrada automática GPS"} ${hora(m.entrada)}${m.salida ? `, salida ${hora(m.salida)}, ${duracion(m.horasTrabajadas ?? 0)}` : ""}` : "En ruta, fuera de perímetro"}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {m?.tarde ? <Sello tono="ambar">Tardía</Sello> : m ? <Sello tono="verde">A tiempo</Sello> : <Sello tono="acero">Pendiente</Sello>}
                      <Sello tono={evs >= 2 ? "verde" : "acero"}>{evs} {evs === 1 ? "evidencia" : "evidencias"}</Sello>
                      <button type="button" onClick={() => setContacto(c.id)} className="cl-boton cl-boton-linea cl-boton-chico"><Phone size={14} strokeWidth={1.5} aria-hidden /> Contactar</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="cl-tarjeta">
          <div className="cl-titulo"><h2 className="cl-h2">Presupuesto y materiales</h2><span className="text-xs">{q(gastado)} de {q(p.presupuesto)}</span></div>
          <div className="cl-cuerpo grid gap-4">
            <Barra valor={(gastado / p.presupuesto) * 100} tono={gastado / p.presupuesto > 0.7 ? "ambar" : "verde"} />
            <p className="text-xs">Mano de obra {q(p.manoDeObra)}, materiales {q(gastoMateriales)}.</p>
            <ul className="grid gap-2">
              {ordenes.map((o) => (
                <li key={o.id} className="cl-fila">
                  <div className="min-w-0"><p className="text-[var(--marino)]">{o.material}</p><p className="text-xs">{o.proveedor}{o.solicitante ? `, pedido por ${o.solicitante}` : ""}</p></div>
                  <div className="flex items-center gap-2"><span className="font-semibold text-[var(--marino)]">{q(o.costo)}</span><Sello tono={o.estado === "Entregado" ? "verde" : o.estado === "Urgente" ? "ambar" : "acero"}>{o.estado}</Sello></div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="cl-tarjeta">
          <div className="cl-titulo"><h2 className="cl-h2">Galería de evidencias</h2><span className="text-xs">{evidencias.length} fotos</span></div>
          <div className="cl-cuerpo">
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {evidencias.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => setFoto(e.id)} className="cl-evidencia">
                    <img src={e.foto} alt={e.tipo} loading="lazy" />
                    <span className="text-xs font-semibold text-[var(--marino)]">{momentoDe(e.ts)}</span>
                    <span className="text-xs">{a.colaboradores.find((c) => c.id === e.colaboradorId)?.nombre}</span>
                    <span className="text-xs">{e.nota}</span>
                  </button>
                </li>
              ))}
            </ul>
            {!evidencias.length && <p className="flex items-center gap-2 text-sm"><Image size={16} strokeWidth={1.5} aria-hidden /> Sin evidencias todavía.</p>}
          </div>
        </section>
      </div>

      <Dialogo abierto={!!fotoVista} alCerrar={() => setFoto(null)} titulo="Evidencia">
        {fotoVista && (
          <div className="grid gap-3 p-4">
            <img src={fotoVista.foto} alt={fotoVista.tipo} className="w-full rounded" />
            <p className="text-[var(--marino)]">{fotoVista.nota}</p>
            <p className="text-xs">{momentoDe(fotoVista.ts)}, {a.colaboradores.find((c) => c.id === fotoVista.colaboradorId)?.nombre}</p>
            <div><button type="button" onClick={() => setFoto(null)} className="cl-boton cl-boton-linea">Cerrar</button></div>
          </div>
        )}
      </Dialogo>
      <Dialogo abierto={!!llamado} alCerrar={() => setContacto(null)} titulo="Contacto">
        {llamado && (
          <div className="grid gap-3 p-5">
            <h2 className="cl-h2">{llamado.nombre}</h2>
            <p>{llamado.cargo}</p>
            <p className="font-semibold text-[var(--marino)]">{llamado.telefono}</p>
            <div><button type="button" onClick={() => setContacto(null)} className="cl-boton cl-boton-linea">Cerrar</button></div>
          </div>
        )}
      </Dialogo>
    </div>
  );
}
