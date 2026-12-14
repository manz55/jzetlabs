import { useState } from "react";
import { BellRing, MessageCircle, Phone, UserCheck, Wallet } from "lucide-react";
import { duracion, hora, iniciales, momentoDe, q, type Empleado, type TipoMovimiento } from "./modelos";
import { buscarProyecto, horasDe, type Almacen } from "./store";
import { Campo, Dialogo, Sello } from "./Comunes";

const MOTIVOS: Record<TipoMovimiento, string[]> = {
  bono: ["Bono instalación rápida", "Bono por rack certificado sin observaciones", "Bono por trabajo fuera de horario"],
  descuento: ["Descuento por llegada tardía", "Descuento por herramienta extraviada", "Descuento por falta injustificada"],
};
const SUGERENCIAS = ["Favor subir foto del rack terminado.", "Revisar nivel de aceite del Hilux antes de salir."];

type Accion = { tipo: "contacto" | "bono" | "alerta" | "foto"; id: string } | null;

export default function Monitoreo({ a }: { a: Almacen }) {
  const [accion, setAccion] = useState<Accion>(null);
  const [aviso, setAviso] = useState("");
  const [tipo, setTipo] = useState<TipoMovimiento>("bono");
  const [monto, setMonto] = useState("");
  const [motivo, setMotivo] = useState(MOTIVOS.bono[0]);
  const [texto, setTexto] = useState("");
  const [contactoHecho, setContactoHecho] = useState("");
  const e = accion ? a.empleados.find((x) => x.id === accion.id) : undefined;
  const cerrar = () => { setAccion(null); setContactoHecho(""); };
  const abrir = (tipoAccion: NonNullable<Accion>["tipo"], emp: Empleado) => {
    if (tipoAccion === "bono") { setTipo("bono"); setMonto(""); setMotivo(MOTIVOS.bono[0]); }
    if (tipoAccion === "alerta") setTexto("");
    setAccion({ tipo: tipoAccion, id: emp.id });
  };
  const foto = accion?.tipo === "foto" && e ? a.ultimaEvidencia(e.id) : undefined;

  const marcarPorEl = (emp: Empleado) => {
    const m = a.marcajeDe(emp.id);
    if (!m) { a.marcarEntrada(emp.id, "Marcado desde oficina"); setAviso(`Entrada de ${emp.nombre} registrada desde oficina.`); }
    else if (!m.salida) { a.marcarSalida(emp.id); setAviso(`Salida de ${emp.nombre} registrada desde oficina.`); }
  };

  return (
    <section className="cl-tarjeta">
      <div className="cl-titulo"><h2 className="cl-h2">Monitoreo en vivo</h2><span className="text-xs">{a.resumen.enSitio} en sitio, actualizado {hora(a.ahora)}</span></div>
      {aviso && <p className="cl-aviso m-4" role="status">{aviso}</p>}
      <div className="overflow-x-auto">
        <table className="cl-tabla">
          <thead><tr><th>Empleado y contacto</th><th>Ubicación y proyecto</th><th>Tiempos</th><th>Vehículo y materiales</th><th>Última evidencia</th><th>Acciones</th></tr></thead>
          <tbody>
            {a.activos.map((emp) => {
              const m = a.marcajeDe(emp.id);
              const h = m ? horasDe(m, a.ahora) : 0;
              const veh = a.vehiculoDe(emp);
              const usos = a.usosDe(emp.id);
              const ev = a.ultimaEvidencia(emp.id);
              const estado = m ? (m.salida ? "Salió de obra" : "En sitio") : emp.vehiculoId ? "En ruta" : "Sin marcar";
              return (
                <tr key={emp.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <span className="cl-avatar" aria-hidden>{iniciales(emp.nombre)}</span>
                      <div className="min-w-0">
                        <p className="font-semibold">{emp.nombre}</p>
                        <p className="cl-sub">{emp.puesto}, {emp.telefono}</p>
                        <button type="button" onClick={() => abrir("contacto", emp)} className="cl-enlace"><Phone size={12} strokeWidth={1.5} aria-hidden /> Llamar o WhatsApp</button>
                      </div>
                    </div>
                  </td>
                  <td>
                    {a.puede.ubicaciones ? (
                      <>
                        <Sello tono={m ? (m.tarde ? "ambar" : "verde") : "acero"}>{estado}</Sello>
                        <span className="cl-sub">{buscarProyecto(emp.proyectoId).nombre}</span>
                        <span className="cl-sub">{m ? `${m.origen === "Llegada automática por geocerca" ? "GPS verificado" : m.origen} ${hora(m.entrada)}` : "Fuera de perímetro"}</span>
                      </>
                    ) : <span className="cl-sub">Sin permiso para ver ubicaciones</span>}
                  </td>
                  <td>
                    {m ? (
                      <>
                        <p>Entrada {hora(m.entrada)}, {m.salida ? `salida ${hora(m.salida)}` : "reloj activo"}</p>
                        <span className="cl-sub">Regulares {duracion(Math.min(8, h))}</span>
                        <span className="cl-sub">Extra {duracion(Math.max(0, h - 8))}</span>
                      </>
                    ) : <span className="cl-sub">Sin entrada registrada</span>}
                  </td>
                  <td>
                    <p>{veh ? `${veh.nombre}, ${veh.placa}` : "Sin vehículo"}</p>
                    <span className="cl-sub">{usos.length ? usos.map((u) => `${u.cantidad} ${a.inventario.find((i) => i.id === u.materialId)?.nombre ?? ""}`).join("; ") : "Sin materiales hoy"}</span>
                  </td>
                  <td>
                    {ev ? (
                      <button type="button" onClick={() => abrir("foto", emp)} className="cl-miniatura" aria-label={`Ampliar evidencia de ${emp.nombre}`}>
                        <img src={ev.foto} alt={ev.tipo} loading="lazy" />
                        <span>{hora(ev.ts)}</span>
                      </button>
                    ) : <span className="cl-sub">Sin evidencias</span>}
                  </td>
                  <td>
                    <div className="cl-pila">
                      <button type="button" disabled={!a.puede.marcar || !!m?.salida} onClick={() => marcarPorEl(emp)} className="cl-boton cl-boton-linea cl-boton-chico"><UserCheck size={14} strokeWidth={1.5} aria-hidden /> Marcar por él</button>
                      <button type="button" disabled={!a.puede.bonos} onClick={() => abrir("bono", emp)} className="cl-boton cl-boton-linea cl-boton-chico"><Wallet size={14} strokeWidth={1.5} aria-hidden /> Bonificar / Descontar</button>
                      <button type="button" disabled={!a.puede.ubicaciones} onClick={() => abrir("alerta", emp)} className="cl-boton cl-boton-linea cl-boton-chico"><BellRing size={14} strokeWidth={1.5} aria-hidden /> Enviar alerta al móvil</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Dialogo abierto={accion?.tipo === "contacto"} alCerrar={cerrar} titulo="Contacto">
        {e && (
          <div className="grid gap-4 p-5">
            <div><h2 className="cl-h2">{e.nombre}</h2><p className="text-xs">{e.puesto}</p></div>
            <p className="font-semibold text-[var(--marino)]">{e.telefono}</p>
            {contactoHecho && <p className="cl-aviso" role="status">{contactoHecho}</p>}
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setContactoHecho(`Llamando a ${e.nombre}...`)} className="cl-boton"><Phone size={16} strokeWidth={1.5} aria-hidden /> Simular llamada</button>
              <button type="button" onClick={() => setContactoHecho(`Mensaje de WhatsApp enviado a ${e.nombre}.`)} className="cl-boton cl-boton-verde"><MessageCircle size={16} strokeWidth={1.5} aria-hidden /> Simular WhatsApp</button>
              <button type="button" onClick={cerrar} className="cl-boton cl-boton-linea">Cerrar</button>
            </div>
          </div>
        )}
      </Dialogo>

      <Dialogo abierto={accion?.tipo === "foto"} alCerrar={cerrar} titulo="Evidencia">
        {e && foto && (
          <div className="grid gap-3 p-4">
            <img src={foto.foto} alt={foto.tipo} className="w-full rounded" />
            <p className="text-[var(--marino)]">{foto.nota}</p>
            <p className="text-xs">{e.nombre}, {buscarProyecto(foto.proyectoId).codigo}, {momentoDe(foto.ts)}</p>
            <div><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea">Cerrar</button></div>
          </div>
        )}
      </Dialogo>

      <Dialogo abierto={accion?.tipo === "bono"} alCerrar={cerrar} titulo="Bonificar o descontar">
        {e && (
          <form
            className="grid gap-4 p-5"
            onSubmit={(ev) => { ev.preventDefault(); const n = Number(monto); if (n <= 0 || !motivo.trim()) return; a.aplicarMovimiento(e.id, tipo, n, motivo.trim()); setAviso(`${tipo === "bono" ? "Bono" : "Descuento"} de ${q(n)} aplicado a ${e.nombre}.`); cerrar(); }}
          >
            <div><h2 className="cl-h2">Bonificar o descontar</h2><p className="text-xs">{e.nombre}</p></div>
            <div className="flex gap-2" role="group" aria-label="Tipo">
              {(["bono", "descuento"] as const).map((t) => (
                <button key={t} type="button" aria-pressed={tipo === t} onClick={() => { setTipo(t); setMotivo(MOTIVOS[t][0]); }} className="cl-vista">{t === "bono" ? "Bono (+Q)" : "Descuento (-Q)"}</button>
              ))}
            </div>
            <Campo rotulo="Monto Q"><input type="number" min={1} inputMode="numeric" value={monto} onChange={(x) => setMonto(x.target.value)} placeholder="150" required /></Campo>
            <Campo rotulo="Motivo">
              <select value={motivo} onChange={(x) => setMotivo(x.target.value)}>{MOTIVOS[tipo].map((m) => <option key={m}>{m}</option>)}</select>
            </Campo>
            <div className="flex gap-3"><button type="submit" className="cl-boton">Aplicar</button><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea">Cancelar</button></div>
          </form>
        )}
      </Dialogo>

      <Dialogo abierto={accion?.tipo === "alerta"} alCerrar={cerrar} titulo="Enviar alerta al móvil">
        {e && (
          <form className="grid gap-4 p-5" onSubmit={(ev) => { ev.preventDefault(); if (!texto.trim()) return; a.enviarAlerta(e.id, texto.trim()); setAviso(`Alerta enviada al móvil de ${e.nombre}.`); cerrar(); }}>
            <div><h2 className="cl-h2">Enviar alerta al móvil</h2><p className="text-xs">{e.nombre}</p></div>
            <div className="flex flex-wrap gap-2">{SUGERENCIAS.map((s) => <button key={s} type="button" onClick={() => setTexto(s)} className="cl-boton cl-boton-linea cl-boton-chico">{s}</button>)}</div>
            <Campo rotulo="Mensaje"><textarea value={texto} onChange={(x) => setTexto(x.target.value)} required /></Campo>
            <div className="flex gap-3"><button type="submit" className="cl-boton">Enviar alerta</button><button type="button" onClick={cerrar} className="cl-boton cl-boton-linea">Cancelar</button></div>
          </form>
        )}
      </Dialogo>
    </section>
  );
}
