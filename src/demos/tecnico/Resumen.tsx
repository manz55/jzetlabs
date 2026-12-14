import { useState } from "react";
import { Download } from "lucide-react";
import { Kpis } from "../panel";
import { Barra, Dialogo, Sello } from "./Comunes";
import { coordenadas, hora, momentoDe, q } from "./modelos";
import { descargarReporte } from "./Reporte";
import { TEMA, buscarProyecto, calcularBono, type Almacen } from "./store";

function Marcajes({ a, alVerEvidencia }: { a: Almacen; alVerEvidencia: (id: string) => void }) {
  return (
    <section className="cl-tarjeta min-w-0 xl:col-span-7">
      <div className="cl-titulo">
        <h2 className="cl-h2">Marcajes y ubicación en vivo</h2>
        <p className="text-xs">{a.resumen.presentes} de {a.resumen.total} en sitio</p>
      </div>
      <div className="overflow-x-auto">
        <table className="cl-tabla">
          <thead>
            <tr><th>Colaborador</th><th>Proyecto asignado</th><th>Entrada</th><th>Estado GPS</th><th className="cl-num">Bono o descuento</th><th /></tr>
          </thead>
          <tbody>
            {a.colaboradores.map((c) => {
              const { neto, propias } = calcularBono(c, a.evidencias);
              const enSitio = c.entrada !== undefined;
              return (
                <tr key={c.id}>
                  <td><b>{c.nombre}</b><span className="cl-sub">{c.cargo}</span></td>
                  <td>{buscarProyecto(c.proyectoId).nombre}</td>
                  <td>{enSitio ? hora(c.entrada!) : "Sin marcar"}</td>
                  <td><Sello tono={enSitio ? "verde" : "ambar"}>{enSitio ? "En sitio" : "En ruta"}</Sello></td>
                  <td className="cl-num" style={{ color: neto < 0 ? "var(--rojo)" : undefined }}><b>{neto > 0 ? `+${q(neto)}` : q(neto)}</b></td>
                  <td>
                    <div className="cl-acciones">
                      {!enSitio && <button type="button" onClick={() => a.marcarLlegada(c.id)} className="cl-boton cl-boton-chico">Marcar llegada</button>}
                      <button type="button" disabled={!propias} onClick={() => alVerEvidencia(c.id)} className="cl-boton cl-boton-linea cl-boton-chico">Ver evidencia</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Proyeccion({ a }: { a: Almacen }) {
  const { resumen } = a;
  const tope = Math.max(resumen.proyeccion, resumen.montoActivas, resumen.costoFlota);
  const filas = [
    { nombre: "Facturación proyectada del mes", valor: resumen.proyeccion, tono: "marino" as const },
    { nombre: "Cotizaciones por cerrar", valor: resumen.montoActivas, tono: "acero" as const },
    { nombre: "Costo de flota y taller", valor: resumen.costoFlota, tono: "ambar" as const },
  ];
  return (
    <section className="cl-tarjeta min-w-0 xl:col-span-5">
      <div className="cl-titulo"><h2 className="cl-h2">Proyección operativa y financiera, 30 días</h2></div>
      <div className="cl-cuerpo grid gap-5">
        <ul className="grid gap-4">
          {filas.map((f) => (
            <li key={f.nombre} className="grid gap-1.5">
              <div className="flex justify-between gap-3 text-xs font-semibold"><span>{f.nombre}</span><span className="text-[var(--marino)]">{q(f.valor)}</span></div>
              <Barra valor={(f.valor / tope) * 100} tono={f.tono} />
            </li>
          ))}
        </ul>
        <div className="grid gap-1.5 border-t border-[var(--borde)] pt-4">
          <div className="flex justify-between gap-3 text-xs font-semibold"><span>Cumplimiento de personal, entradas a tiempo</span><span className="text-[var(--marino)]">{resumen.cumplimiento}%</span></div>
          <Barra valor={resumen.cumplimiento} />
        </div>
        <p className="text-xs">Las cotizaciones aprobadas suman a la facturación proyectada. Cada vehículo en taller o próximo a servicio suma a los costos.</p>
        <button type="button" onClick={() => descargarReporte(a)} className="cl-boton"><Download size={16} strokeWidth={1.5} aria-hidden /> Descargar Reporte Excel (CSV)</button>
      </div>
    </section>
  );
}

export default function Resumen({ a }: { a: Almacen }) {
  const [verId, setVerId] = useState<string | null>(null);
  const { resumen } = a;
  const evidencia = verId ? a.evidencias.filter((e) => e.colaboradorId === verId).sort((x, y) => y.ts - x.ts)[0] : undefined;
  const dueno = a.colaboradores.find((c) => c.id === verId);
  return (
    <div>
      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Personal en proyecto", valor: `${resumen.presentes} / ${resumen.total}`, nota: "Validación GPS activa" },
          { etiqueta: "Cotizaciones activas", valor: q(resumen.montoActivas), nota: `${resumen.cotizacionesActivas} pendientes de cierre` },
          { etiqueta: "Flota y taller", valor: `${resumen.alertasFlota} ${resumen.alertasFlota === 1 ? "alerta" : "alertas"}`, nota: `${resumen.enTaller} en taller · ${resumen.proximos} próximo a servicio` },
          { etiqueta: "Proyección cierre de mes", valor: q(resumen.proyeccion), nota: "Facturación estimada + control operativo" },
        ]}
      />
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Marcajes a={a} alVerEvidencia={setVerId} />
        <Proyeccion a={a} />
      </div>
      <Dialogo abierto={!!evidencia} alCerrar={() => setVerId(null)} titulo="Evidencia">
        {evidencia && dueno && (
          <div className="grid gap-3 p-4">
            <img src={evidencia.foto} alt={evidencia.tipo} className="aspect-video w-full rounded object-cover" />
            <div>
              <h3 className="cl-h2">{dueno.nombre}</h3>
              <p className="text-xs">{evidencia.tipo}, {buscarProyecto(evidencia.proyectoId).nombre}</p>
            </div>
            <p>{evidencia.nota || "Sin nota."}</p>
            <p className="text-xs">Sello de hora: <b>{momentoDe(evidencia.ts)}</b>. Ubicación: <b>{coordenadas(buscarProyecto(evidencia.proyectoId).lat, buscarProyecto(evidencia.proyectoId).lon)}</b></p>
            <button type="button" onClick={() => setVerId(null)} className="cl-boton cl-boton-linea">Cerrar</button>
          </div>
        )}
      </Dialogo>
    </div>
  );
}
