import { useState } from "react";
import { ArrowUpCircle, CheckCheck, Eye, Fuel, MapPin, Phone, Send, Wallet, MessageCircle, CircleCheck, Users } from "lucide-react";
import { COSTO_MATERIAL } from "./datos";
import { hora, q } from "./modelos";
import { TEMA, actividadDe, buscarProyecto, costoHora, horasDe, type Almacen } from "./store";
import { Kpis, Atajos } from "../panel";
import { alertasActivas, type Prioridad } from "./Alertas";
import { Encargos, Solicitudes } from "./Encargos";
import { EnlaceEmpleado, EnlaceProyecto, EnlaceVehiculo } from "./Enlaces";
import { useNav } from "./navegacion";
import { Campo, Sello } from "./Comunes";
import { ClientesEsperando, CumplimientoSeguridad } from "./Cumplimiento";

const tonoPrioridad: Record<Prioridad, "rojo" | "ambar" | "cobalto"> = { Crítica: "rojo", Operativa: "ambar", Preventiva: "cobalto" };

const horasTexto = (h: number) => {
  const minutos = Math.round(h * 60);
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
};

const soloDigitos = (t: string) => t.replace(/\D/g, "");

function Alertas({ a }: { a: Almacen }) {
  const lista = alertasActivas(a);
  const nav = useNav();
  return (
    <section className="cl-tarjeta" aria-label="Alertas activas y escalamientos">
      <div className="cl-titulo"><h2 className="cl-h2">Alertas activas y escalamientos</h2><Sello tono={lista.some((x) => x.prioridad === "Crítica") ? "rojo" : lista.length ? "ambar" : "verde"}>{lista.length}</Sello></div>
      <ul className="cl-cuerpo grid gap-3">
        {lista.map((x) => (
          <li key={x.clave} className="grid gap-3 rounded-md border border-[var(--borde)] bg-white p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <strong className="text-[var(--tinta)]">{x.titulo}</strong>
                <span className="cl-sub text-xs">{x.detalle}</span>
                <span className="cl-sub text-xs">Impacto estimado <span className="cl-cifra font-semibold">{q(x.impacto)}</span>{x.escalada ? `, escalada por ${a.gestion[x.clave].autor}` : ""}</span>
              </div>
              <Sello tono={tonoPrioridad[x.prioridad]}>{x.prioridad}</Sello>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => a.gestionarAlerta(x.clave, "resuelta", x.titulo)} className="cl-boton cl-boton-chico"><CheckCheck size={14} strokeWidth={1.5} aria-hidden /> Resolver</button>
              <button type="button" disabled={x.escalada} onClick={() => a.gestionarAlerta(x.clave, "escalada", x.titulo)} className="cl-boton cl-boton-linea cl-boton-chico"><ArrowUpCircle size={14} strokeWidth={1.5} aria-hidden /> Escalar</button>
              <button type="button" onClick={() => nav?.ir(x.destino)} className="cl-boton cl-boton-linea cl-boton-chico"><Eye size={14} strokeWidth={1.5} aria-hidden /> Ir al detalle</button>
            </div>
          </li>
        ))}
        {!lista.length && <li className="flex items-center gap-2 text-sm"><CircleCheck size={16} strokeWidth={1.5} aria-hidden /> No hay alertas activas, la operación está en orden.</li>}
      </ul>
    </section>
  );
}

function Resumen({ a }: { a: Almacen }) {
  const nav = useNav();
  const [abierto, setAbierto] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");

  const abrirWhatsApp = (id: string, nombre: string) => {
    if (abierto === id) { setAbierto(null); return; }
    setAbierto(id);
    setTexto(`Hola ${nombre.split(" ")[0]}, ¿cómo va el avance de la obra? Por favor confirma tu estado y sube evidencia del trabajo de hoy.`);
  };

  return (
    <section className="cl-tarjeta" aria-label="Resumen operativo en vivo">
      <div className="cl-titulo"><div><h2 className="cl-h2">Resumen operativo en vivo</h2><p className="text-xs">Actualizado a las <span className="cl-cifra">{hora(a.ahora)}</span></p></div><Sello tono="verde">{a.resumen.enSitio} en sitio</Sello></div>
      {aviso && <p className="cl-aviso mx-5 mt-4" role="status">{aviso}</p>}
      <div className="overflow-x-auto">
        <table className="cl-tabla">
          <thead><tr><th>Colaborador y proyecto</th><th>Actividad actual</th><th className="cl-num">Tiempo hoy</th><th>Vehículo</th><th className="cl-num">Costo acumulado</th><th>Acciones</th></tr></thead>
          <tbody>
            {a.activos.map((e) => {
              const m = a.marcajeDe(e.id);
              const act = actividadDe(a, e);
              const v = a.vehiculoDe(e);
              const horas = m ? horasDe(m, a.ahora) : 0;
              const material = a.usosDe(e.id).filter((u) => new Date(u.ts).toDateString() === new Date(a.ahora).toDateString()).reduce((s, u) => s + u.cantidad * (COSTO_MATERIAL[u.materialId] ?? 0), 0);
              const costo = Math.round((horas * costoHora(e) + material) * 100) / 100;
              const proyecto = buscarProyecto(e.proyectoId);
              return (
                <tr key={e.id}>
                  <td className="font-semibold"><EnlaceEmpleado id={e.id}>{e.nombre}</EnlaceEmpleado><span className="cl-sub font-normal"><EnlaceProyecto id={e.proyectoId}>{proyecto.codigo}</EnlaceProyecto>, {proyecto.cliente}</span></td>
                  <td>{act.texto}{act.avance !== null && <span className="cl-sub cl-cifra">{act.avance}% completado</span>}</td>
                  <td className="cl-num cl-cifra">{m ? horasTexto(horas) : <span className="text-xs font-normal">Sin entrada</span>}</td>
                  <td className="whitespace-nowrap">{v ? <EnlaceVehiculo id={v.id}>{v.placa}</EnlaceVehiculo> : <span className="cl-sub">Sin vehículo</span>}</td>
                  <td className="cl-num cl-cifra">{m ? <>{q(costo)}<span className="cl-sub">mano de obra {q(Math.round(horas * costoHora(e) * 100) / 100)}, material {q(material)}</span></> : <span className="text-xs">Jornada por iniciar</span>}</td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      <a href={`tel:+502${soloDigitos(e.telefono)}`} className="cl-boton cl-boton-linea cl-boton-chico"><Phone size={14} strokeWidth={1.5} aria-hidden /> Llamar</a>
                      <button type="button" aria-expanded={abierto === e.id} onClick={() => abrirWhatsApp(e.id, e.nombre)} className="cl-boton cl-boton-verde cl-boton-chico"><MessageCircle size={14} strokeWidth={1.5} aria-hidden /> WhatsApp</button>
                      <button type="button" onClick={() => nav?.ir({ tab: "monitoreo", id: e.id })} className="cl-boton cl-boton-linea cl-boton-chico"><MapPin size={14} strokeWidth={1.5} aria-hidden /> Ver GPS</button>
                      {a.puede.finanzas && <button type="button" onClick={() => nav?.ir({ tab: "nomina", sub: "ingresos", id: e.id })} className="cl-boton cl-boton-linea cl-boton-chico"><Wallet size={14} strokeWidth={1.5} aria-hidden /> Nómina</button>}
                    </div>
                    {abierto === e.id && (
                      <div className="mt-3 grid gap-2">
                        <p className="cl-cifra text-xs">+502 {e.telefono}</p>
                        <Campo rotulo="Vista previa del mensaje"><textarea value={texto} onChange={(x) => setTexto(x.target.value)} /></Campo>
                        <div className="flex gap-2">
                          <button type="button" disabled={!texto.trim()} onClick={() => { a.enviarMensaje(e.id, "oficina", texto.trim()); setAviso(`Mensaje enviado a ${e.nombre} por WhatsApp.`); setAbierto(null); }} className="cl-boton cl-boton-verde cl-boton-chico"><Send size={14} strokeWidth={1.5} aria-hidden /> Simular envío</button>
                          <button type="button" onClick={() => setAbierto(null)} className="cl-boton cl-boton-linea cl-boton-chico">Cerrar</button>
                        </div>
                      </div>
                    )}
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

export default function Dashboard({ a }: { a: Almacen }) {
  const nav = useNav();
  const alertas = alertasActivas(a);
  const costoDia = a.activos.reduce((s, e) => { const m = a.marcajeDe(e.id); return s + (m ? horasDe(m, a.ahora) * costoHora(e) : 0); }, 0);
  const impacto = alertas.reduce((s, x) => s + x.impacto, 0);
  const abiertos = a.encargos.filter((x) => x.estado !== "completado").length;
  const pendientes = a.solicitudes.filter((s) => s.estado === "Pendiente").length;

  return (
    <div className="grid gap-6">
      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Personal en sitio", valor: <span className="cl-cifra">{a.resumen.enSitio} de {a.resumen.total}</span>, nota: "Con entrada marcada por GPS" },
          { etiqueta: "Alertas activas", valor: <span className="cl-cifra">{alertas.length}</span>, nota: <>Impacto estimado <span className="cl-cifra">{q(Math.round(impacto))}</span></> },
          { etiqueta: "Mano de obra de hoy", valor: <span className="cl-cifra">{q(Math.round(costoDia))}</span>, nota: "Horas trabajadas por costo por hora" },
          { etiqueta: "Encargos y solicitudes", valor: <span className="cl-cifra">{abiertos + pendientes}</span>, nota: <><span className="cl-cifra">{abiertos}</span> encargos, <span className="cl-cifra">{pendientes}</span> solicitudes</> },
        ]}
      />
      <Atajos
        tema={TEMA}
        items={[
          { texto: "Monitoreo GPS", Icono: MapPin, alTocar: () => nav?.cambiarTab("monitoreo") },
          { texto: "Expedientes y Nómina", Icono: Users, alTocar: () => nav?.cambiarTab("nomina") },
          { texto: "Flota y Bodega", Icono: Fuel, alTocar: () => nav?.cambiarTab("flota") },
          { texto: "Cotizador", Icono: Wallet, alTocar: () => nav?.cambiarTab("cotizador") },
        ]}
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="grid min-w-0 content-start gap-6 xl:col-span-7"><Alertas a={a} /></div>
        <div className="grid min-w-0 content-start gap-6 xl:col-span-5"><Solicitudes a={a} /><ClientesEsperando a={a} /></div>
      </div>
      <Resumen a={a} />
      <CumplimientoSeguridad a={a} />
      <Encargos a={a} />
    </div>
  );
}
