import { useState } from "react";
import { MessageSquare, PackageCheck, Send, Truck } from "lucide-react";
import { MONTO_ADELANTO_DUENO, hora, momentoDe, q, type Empleado, type TipoSolicitud } from "./modelos";
import { encargoAtrasado, minutosAtraso, type Almacen } from "./store";
import { Campo, Sello } from "./Comunes";
import { Hilo } from "./Chat";

const TIPOS: TipoSolicitud[] = ["Material urgente", "Falla de vehículo", "Adelanto de sueldo", "Viáticos", "Permiso"];

export function MisEncargos({ a, e, alAvisar }: { a: Almacen; e: Empleado; alAvisar: (texto: string) => void }) {
  const activos = a.encargos.filter((x) => x.responsableId === e.id && !(x.estado === "completado" && x.validado));
  if (!activos.length) return null;
  return (
    <section className="cl-tarjeta" aria-label="Mis encargos">
      <div className="cl-titulo"><h2 className="cl-h2">Mis encargos</h2><Sello tono="ambar">{activos.length}</Sello></div>
      <ul className="cl-cuerpo grid gap-3">
        {activos.map((x) => {
          const atrasado = encargoAtrasado(x, a.ahora);
          return (
            <li key={x.id} className="cl-aviso grid gap-2" data-tono={atrasado ? "rojo" : x.estado === "pendiente" ? "ambar" : undefined}>
              <span className="flex items-start gap-2 text-[var(--tinta)]"><Truck size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /><span><strong>{x.descripcion}</strong><span className="cl-sub text-xs font-normal">De {x.origen} a {x.destino}, límite <span className="cl-cifra">{hora(x.limite)}</span></span></span></span>
              {x.estado === "pendiente" && (
                <>
                  <span className="text-xs font-normal">{atrasado ? <>Sin confirmar, ya se escaló al supervisor y al dueño hace <span className="cl-cifra">{minutosAtraso(x, a.ahora)}</span> min.</> : <>Si no lo confirma antes de las <span className="cl-cifra">{hora(x.limite)}</span>, el sistema avisa al supervisor y al dueño.</>}</span>
                  <span><button type="button" onClick={() => { a.confirmarEncargo(x.id); alAvisar("Encargo confirmado. El supervisor ve que va en camino."); }} className="cl-boton cl-boton-chico">Confirmar recibido, en camino</button></span>
                </>
              )}
              {x.estado === "en_ruta" && <span><button type="button" onClick={() => { a.entregarEncargo(x.id); alAvisar("Entrega registrada. El supervisor debe validarla."); }} className="cl-boton cl-boton-verde cl-boton-chico"><PackageCheck size={14} strokeWidth={1.5} aria-hidden /> Marcar entregado</button></span>}
              {x.estado === "completado" && <span className="text-xs font-normal">Entregado a las <span className="cl-cifra">{hora(x.completadoTs ?? x.limite)}</span>, esperando validación del supervisor.</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function MisSolicitudes({ a, e, alAvisar }: { a: Almacen; e: Empleado; alAvisar: (texto: string) => void }) {
  const [tipo, setTipo] = useState<TipoSolicitud>("Material urgente");
  const [detalle, setDetalle] = useState("");
  const [monto, setMonto] = useState("");
  const propias = a.solicitudes.filter((s) => s.empleadoId === e.id).sort((x, y) => y.ts - x.ts).slice(0, 6);
  const necesitaMonto = tipo === "Adelanto de sueldo" || tipo === "Viáticos";
  return (
    <section className="cl-tarjeta" aria-label="Mis solicitudes">
      <div className="cl-titulo"><h2 className="cl-h2">Mis solicitudes</h2></div>
      <div className="cl-cuerpo grid gap-4">
        <form className="grid gap-3" onSubmit={(ev) => { ev.preventDefault(); a.crearSolicitud(e.id, tipo, detalle.trim(), necesitaMonto ? Number(monto) : undefined); setDetalle(""); setMonto(""); alAvisar(`Solicitud de ${tipo.toLowerCase()} enviada al supervisor.`); }}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><Campo rotulo="Tipo de solicitud"><select value={tipo} onChange={(x) => setTipo(x.target.value as TipoSolicitud)}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></Campo>
            {necesitaMonto && <Campo rotulo="Monto en Q"><input type="number" min={1} inputMode="numeric" className="cl-cifra" value={monto} onChange={(x) => setMonto(x.target.value)} /></Campo>}</div>
          <Campo rotulo="Detalle"><textarea value={detalle} onChange={(x) => setDetalle(x.target.value)} placeholder="Explique qué necesita y para cuándo" /></Campo>
          {necesitaMonto && Number(monto) > (tipo === "Viáticos" ? 1000 : MONTO_ADELANTO_DUENO) && <p className="text-xs">Las solicitudes de más de {q(tipo === "Viáticos" ? 1000 : MONTO_ADELANTO_DUENO)} las firma el dueño.</p>}
          <div><button type="submit" disabled={detalle.trim().length < 4 || (necesitaMonto && Number(monto) < 1)} className="cl-boton"><Send size={16} strokeWidth={1.5} aria-hidden /> Enviar solicitud</button></div>
        </form>
        <ul className="grid gap-2">
          {propias.map((s) => (
            <li key={s.id} className="cl-fila">
              <span className="min-w-0"><strong className="text-[var(--tinta)]">{s.tipo}{s.monto ? `, ${q(s.monto)}` : ""}</strong><span className="cl-sub text-xs">{s.detalle}</span><span className="cl-sub cl-cifra text-xs">{momentoDe(s.ts)}{s.resueltaPor ? `, ${s.resueltaPor}` : ""}</span></span>
              <Sello tono={s.estado === "Aprobada" ? "verde" : s.estado === "Rechazada" ? "rojo" : "ambar"}>{s.estado}</Sello>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ChatOficina({ a, e }: { a: Almacen; e: Empleado }) {
  return (
    <section className="cl-tarjeta" aria-label="Chat con oficina">
      <div className="cl-titulo"><h2 className="cl-h2">Chat con la oficina</h2><MessageSquare size={16} strokeWidth={1.5} aria-hidden /></div>
      <div className="cl-cuerpo"><Hilo mensajes={a.mensajes.filter((m) => m.empleadoId === e.id)} propio="empleado" alEnviar={(t) => a.enviarMensaje(e.id, "empleado", t)} marcador="Escribir al supervisor" /></div>
    </section>
  );
}
