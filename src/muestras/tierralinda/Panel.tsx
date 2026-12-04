import { useState, type FormEvent } from "react";
import { CalendarCheck, Check, Copy, Inbox, Plus } from "lucide-react";
import { Atajos, Kpis } from "@/demos/panel";
import Calendario from "./Calendario";
import { ESTADOS, HOY, NOMBRE_ESTADO, OCUPADAS, fechaCorta, fechaLarga, mesInicial, momento, prefijoMes, soloMes, textoPublicacion, type EstadoFecha, type Jardin } from "./datos";

const TEMA = { tinta: "#1B2620", linea: "#ECE7DE", fondo: "#FFFFFF", radio: "0.9rem" };

const irA = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));

export default function Panel({ jardin }: { jardin: Jardin }) {
  const libres = jardin.con("libre");
  const [mes, setMes] = useState(() => mesInicial(libres));
  const [fecha, setFecha] = useState("");
  const [bloqueando, setBloqueando] = useState(false);
  const [filtro, setFiltro] = useState<"pendientes" | "todas">("pendientes");
  const [copiado, setCopiado] = useState("");
  const publicacion = textoPublicacion(libres);
  const delMes = (f: string) => f.startsWith(prefijoMes(mes));
  const proximo = jardin.con("reservada")[0];
  const bandeja = filtro === "pendientes" ? jardin.pendientes : jardin.solicitudes;

  function copiar() {
    navigator.clipboard.writeText(publicacion).then(() => setCopiado(publicacion), () => setCopiado(""));
  }

  function bloquear(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const dia = String(datos.get("dia"));
    jardin.marcar(dia, datos.get("estado") as EstadoFecha);
    jardin.anotar(dia, String(datos.get("nota")).trim());
    setFecha(dia);
    setMes(mesInicial([dia]));
    setBloqueando(false);
    irA("control");
  }

  return (
    <main className="tl-seccion tl-panel">
      <h1>Panel del Dueño</h1>
      <p className="tl-direccion">Calendario, solicitudes y publicación de fechas de Tierra Linda.</p>

      <Kpis tema={TEMA} items={[
        { etiqueta: `Fechas libres en ${soloMes(mes)}`, valor: libres.filter(delMes).length, nota: `En todo el calendario: ${libres.length}` },
        { etiqueta: "Apartadas y reservadas", valor: jardin.con(...OCUPADAS).length, nota: `Apartadas: ${jardin.con("apartada").length}, reservadas: ${jardin.con("reservada").length}` },
        { etiqueta: "Solicitudes por responder", valor: jardin.pendientes.length, nota: "Enviadas desde la página" },
        { etiqueta: "Próximo evento confirmado", valor: proximo ? fechaCorta(proximo) : "Sin fecha", nota: proximo ? jardin.notas[proximo] || "Reservada" : "Aparece al marcar una fecha como reservada" },
      ]} />

      <Atajos tema={TEMA} items={[
        { texto: copiado === publicacion ? "Lista copiada" : "Copiar lista de fechas libres para Facebook", Icono: copiado === publicacion ? Check : Copy, alTocar: () => { copiar(); irA("publicacion"); } },
        { texto: "Bloquear fecha manual", Icono: Plus, alTocar: () => { setBloqueando(true); irA("bloqueo"); } },
        { texto: "Ver solicitudes sin responder", Icono: Inbox, alTocar: () => { setFiltro("pendientes"); irA("bandeja"); } },
      ]} />

      {bloqueando && (
        <form id="bloqueo" className="tl-caja tl-bloqueo" onSubmit={bloquear}>
          <label className="tl-campo"><span>Fecha</span><input type="date" name="dia" min={HOY} required /></label>
          <label className="tl-campo"><span>Estado</span><select name="estado" defaultValue="reservada">{OCUPADAS.map((e) => <option key={e} value={e}>{NOMBRE_ESTADO[e]}</option>)}</select></label>
          <label className="tl-campo"><span>Nota (opcional)</span><input name="nota" placeholder="Boda familia López" /></label>
          <div className="tl-acciones">
            <button className="tl-boton" type="submit">Bloquear fecha</button>
            <button className="tl-boton tl-boton-borde" type="button" onClick={() => setBloqueando(false)}>Cancelar</button>
          </div>
        </form>
      )}

      <div className="mt-8 grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="grid min-w-0 gap-6 xl:col-span-7">
          <section id="control" className="tl-caja">
            <h2><CalendarCheck size={20} strokeWidth={1.5} /> Control rápido del calendario</h2>
            <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
              <Calendario mes={mes} alCambiarMes={setMes} estadoDe={jardin.estadoDe} elegida={fecha} alElegir={setFecha} />
              <div className="min-w-0">
                {fecha ? (
                  <>
                    <h3>{fechaLarga(fecha)}</h3>
                    <div className="tl-opciones tl-estados" role="group" aria-label="Estado de la fecha">
                      {ESTADOS.map((e) => (
                        <button key={e} type="button" data-estado={e} aria-pressed={jardin.estadoDe(fecha) === e} onClick={() => jardin.marcar(fecha, e)}>{NOMBRE_ESTADO[e]}</button>
                      ))}
                    </div>
                    <label className="tl-campo">
                      <span>Nota del evento (opcional)</span>
                      <input value={jardin.notas[fecha] ?? ""} onChange={(e) => jardin.anotar(fecha, e.target.value)} placeholder="Quién, qué celebra, anticipo" />
                    </label>
                  </>
                ) : (
                  <p className="tl-direccion">Toque un día para cambiar su estado. El cambio se ve al instante en la página.</p>
                )}
                {jardin.con(...OCUPADAS).length > 0 && (
                  <ul className="tl-agenda">
                    {jardin.con(...OCUPADAS).map((f) => (
                      <li key={f}>
                        <button type="button" onClick={() => { setFecha(f); setMes(mesInicial([f])); }}>
                          <b>{fechaCorta(f)}</b>
                          <span>{NOMBRE_ESTADO[jardin.estadoDe(f)]}{jardin.notas[f] ? `, ${jardin.notas[f]}` : ""}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          <section id="publicacion" className="tl-caja">
            <h2><Copy size={20} strokeWidth={1.5} /> Lista para Facebook</h2>
            <pre>{publicacion}</pre>
            <button type="button" className="tl-boton" onClick={copiar}>
              {copiado === publicacion ? <Check size={17} /> : <Copy size={17} strokeWidth={1.5} />}
              {copiado === publicacion ? "Texto copiado" : "Copiar texto para Facebook"}
            </button>
            <p className="tl-ayuda" role="status">{copiado === publicacion ? "Ya puede pegarlo en su publicación." : "Se actualiza sola con las fechas que siguen libres."}</p>
          </section>
        </div>

        <section id="bandeja" className="tl-caja min-w-0 xl:col-span-5">
          <h2><Inbox size={20} strokeWidth={1.5} /> Solicitudes recibidas</h2>
          <div className="tl-opciones" role="group" aria-label="Filtrar solicitudes">
            <button type="button" aria-pressed={filtro === "pendientes"} onClick={() => setFiltro("pendientes")}>Sin responder ({jardin.pendientes.length})</button>
            <button type="button" aria-pressed={filtro === "todas"} onClick={() => setFiltro("todas")}>Todas ({jardin.solicitudes.length})</button>
          </div>
          {bandeja.length === 0 ? (
            <p className="tl-direccion">{filtro === "pendientes" ? "No hay solicitudes por responder." : "Todavía no hay solicitudes."} Cuando alguien cotice desde la página, aparece aquí.</p>
          ) : (
            <ul className="tl-solicitudes">
              {bandeja.map((s) => {
                const ocupada = OCUPADAS.includes(jardin.estadoDe(s.fecha));
                return (
                  <li key={s.id}>
                    <h3>{s.nombre}</h3>
                    <p>{s.tipo}, {s.invitados} invitados, {s.horario.toLowerCase()}</p>
                    <p><b>{fechaLarga(s.fecha)}</b></p>
                    <small>Recibida {momento(s.id)}. Fecha {NOMBRE_ESTADO[jardin.estadoDe(s.fecha)].toLowerCase()}.</small>
                    <div className="tl-acciones">
                      <button type="button" className="tl-boton" disabled={ocupada} onClick={() => jardin.apartar(s)}>Apartar fecha</button>
                      <button type="button" className="tl-boton tl-boton-borde" disabled={s.atendida} onClick={() => jardin.atender(s.id)}>{s.atendida ? "Atendida" : "Marcar atendida"}</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
