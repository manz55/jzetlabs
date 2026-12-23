import { useState } from "react";
import { CheckCheck, FileSignature, Plus } from "lucide-react";
import { EQUIPO_OBLIGATORIO, momentoDe, q } from "./modelos";
import { PROYECTOS, avanceObra, type Almacen } from "./store";
import { Campo, Sello } from "./Comunes";
import { EnlaceEmpleado, EnlaceProyecto } from "./Enlaces";
import { useNav } from "./navegacion";

export function ClientesEsperando({ a }: { a: Almacen }) {
  const nav = useNav();
  const [cliente, setCliente] = useState("");
  const [contacto, setContacto] = useState("");
  const [detalle, setDetalle] = useState("");
  const [estimado, setEstimado] = useState("");
  const abiertas = a.consultas.filter((c) => c.estado === "Sin atender");

  return (
    <section className="cl-tarjeta" aria-label="Clientes esperando cotización">
      <div className="cl-titulo"><h2 className="cl-h2">Clientes esperando cotización</h2><Sello tono={abiertas.length ? "ambar" : "verde"}>{abiertas.length}</Sello></div>
      <div className="cl-cuerpo grid gap-4">
        <ul className="grid gap-3">
          {abiertas.map((c) => {
            const min = Math.round((a.ahora - c.ts) / 60_000);
            return (
              <li key={c.id} className="grid gap-2 rounded-md border border-[var(--borde)] bg-white p-3">
                <p className="text-[var(--tinta)]"><strong>{c.cliente}</strong><span className="cl-sub text-xs">{c.detalle}</span><span className="cl-sub text-xs">{c.contacto}</span><span className="cl-sub cl-cifra text-xs">Venta estimada {q(c.estimado)}, esperando hace {Math.floor(min / 60)} h {min % 60} min</span></p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => nav?.ir({ tab: "cotizador" })} className="cl-boton cl-boton-chico"><FileSignature size={14} strokeWidth={1.5} aria-hidden /> Cotizar</button>
                  <button type="button" onClick={() => a.atenderConsulta(c.id)} className="cl-boton cl-boton-linea cl-boton-chico"><CheckCheck size={14} strokeWidth={1.5} aria-hidden /> Marcar atendida</button>
                </div>
              </li>
            );
          })}
          {!abiertas.length && <li className="text-sm">Ningún cliente espera respuesta.</li>}
        </ul>
        <form className="grid gap-3 border-t border-[var(--borde)] pt-4 sm:grid-cols-2" onSubmit={(ev) => { ev.preventDefault(); const n = Number(estimado); if (!cliente.trim() || !detalle.trim() || n <= 0) return; a.registrarConsulta(cliente.trim(), contacto.trim() || "Sin contacto", detalle.trim(), n); setCliente(""); setContacto(""); setDetalle(""); setEstimado(""); }}>
          <Campo rotulo="Cliente"><input value={cliente} onChange={(x) => setCliente(x.target.value)} required /></Campo>
          <Campo rotulo="Contacto y teléfono"><input value={contacto} onChange={(x) => setContacto(x.target.value)} /></Campo>
          <div className="sm:col-span-2"><Campo rotulo="Qué necesita"><input value={detalle} onChange={(x) => setDetalle(x.target.value)} required /></Campo></div>
          <Campo rotulo="Venta estimada Q"><input type="number" min={1} inputMode="decimal" className="cl-cifra" value={estimado} onChange={(x) => setEstimado(x.target.value)} required /></Campo>
          <div className="flex items-end"><button type="submit" className="cl-boton"><Plus size={14} strokeWidth={1.5} aria-hidden /> Registrar solicitud</button></div>
        </form>
      </div>
    </section>
  );
}

export function CumplimientoSeguridad({ a }: { a: Almacen }) {
  const cumplen = a.activos.filter((e) => EQUIPO_OBLIGATORIO.every((x) => a.indumentaria.find((r) => r.empleadoId === e.id)?.items.includes(x))).length;
  return (
    <section className="cl-tarjeta" aria-label="Cumplimiento de seguridad">
      <div className="cl-titulo"><div><h2 className="cl-h2">Cumplimiento de seguridad</h2><p className="text-xs"><span className="cl-cifra">{cumplen}</span> de <span className="cl-cifra">{a.activos.length}</span> con indumentaria completa hoy</p></div></div>
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Colaborador</th><th>Indumentaria</th></tr></thead>
            <tbody>
              {a.activos.map((e) => {
                const r = a.indumentaria.find((x) => x.empleadoId === e.id);
                const faltan = EQUIPO_OBLIGATORIO.filter((x) => !r?.items.includes(x));
                return (
                  <tr key={e.id}>
                    <td><EnlaceEmpleado id={e.id}>{e.nombre}</EnlaceEmpleado></td>
                    <td>{!faltan.length ? <Sello tono="verde">Completa</Sello> : r ? <Sello tono="ambar">Falta {faltan.length}</Sello> : <Sello tono="rojo">Sin registro</Sello>}{r && <span className="cl-sub cl-cifra">{momentoDe(r.ts)}</span>}{!!faltan.length && r && <span className="cl-sub text-xs">{faltan.join(", ").toLowerCase()}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Proyecto</th><th className="cl-num">Avance</th><th>Cierre de seguridad</th></tr></thead>
            <tbody>
              {PROYECTOS.map((p) => {
                const av = avanceObra(a.tareas, p.id);
                const c = a.cierres.find((x) => x.proyectoId === p.id);
                return (
                  <tr key={p.id}>
                    <td><EnlaceProyecto id={p.id}>{p.codigo}</EnlaceProyecto><span className="cl-sub">{p.cliente}</span></td>
                    <td className="cl-num cl-cifra">{av.porcentaje}%</td>
                    <td>{c ? <Sello tono="verde">Firmado</Sello> : av.porcentaje === 100 ? <Sello tono="rojo">Falta firma</Sello> : <Sello tono="acero">En obra</Sello>}{c && <span className="cl-sub text-xs">{c.firmante}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
