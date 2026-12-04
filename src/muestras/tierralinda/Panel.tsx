import { useState } from "react";
import { CalendarDays, Copy, Inbox, MessageCircle } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "@/demos/panel";
import Calendario from "./Calendario";
import { NOMBRE_ESTADO, fechaLarga, textoPublicacion, type EstadoFecha, type Jardin } from "./datos";

const TEMA = { tinta: "#223028", linea: "#cdd3c6", fondo: "#fbfcf9", radio: "0.5rem" };
type Vista = "solicitudes" | "calendario";

export default function Panel({ jardin }: { jardin: Jardin }) {
  const [vista, setVista] = useState<Vista>("solicitudes");
  const [fecha, setFecha] = useState("");
  const [copiado, setCopiado] = useState(false);
  const con = (e: EstadoFecha) => Object.keys(jardin.fechas).filter((f) => jardin.fechas[f] === e).sort();
  const libres = con("libre");
  const pendientes = jardin.solicitudes.filter((s) => !s.atendida);

  function abrir(v: Vista) {
    setVista(v);
    mostrarModulos();
  }

  function copiar() {
    navigator.clipboard.writeText(textoPublicacion(libres)).then(() => setCopiado(true), () => setCopiado(false));
    abrir("calendario");
  }

  return (
    <main className="tl-seccion tl-panel">
      <h1>Panel de Tierra Linda</h1>
      <Kpis tema={TEMA} items={[
        { etiqueta: "Solicitudes sin responder", valor: pendientes.length, nota: "Llegadas desde la página" },
        { etiqueta: "Fechas libres", valor: libres.length, nota: "De enero a abril de 2027" },
        { etiqueta: "Fechas apartadas", valor: con("apartada").length, nota: "Esperan confirmación" },
        { etiqueta: "Fechas reservadas", valor: con("reservada").length, nota: "Cerradas al público" },
      ]} />
      <Atajos tema={TEMA} items={[
        { texto: "Ver solicitudes", Icono: Inbox, alTocar: () => abrir("solicitudes") },
        { texto: "Marcar una fecha", Icono: CalendarDays, alTocar: () => abrir("calendario") },
        { texto: copiado ? "Publicación copiada" : "Copiar fechas para Facebook", Icono: Copy, alTocar: copiar },
      ]} />
      <Modulos tema={TEMA} actual={vista} alCambiar={setVista} items={[{ id: "solicitudes", nombre: "Solicitudes", cuenta: pendientes.length }, { id: "calendario", nombre: "Calendario" }]} />

      {vista === "solicitudes" && (jardin.solicitudes.length === 0 ? (
        <p className="tl-vacio">Todavía no hay solicitudes. Cuando alguien cotice desde la página, aparece aquí con su fecha y número de invitados.</p>
      ) : (
        <ul className="tl-solicitudes">
          {jardin.solicitudes.map((s) => (
            <li key={s.id}>
              <div className="min-w-0">
                <h3>{s.nombre}</h3>
                <p>{s.tipo}, {s.invitados} invitados, {fechaLarga(s.fecha)}</p>
                {s.nota && <p>{s.nota}</p>}
                <p className="tl-estado">{s.atendida ? "Respondida" : "Sin responder"}. Fecha: {NOMBRE_ESTADO[jardin.estadoDe(s.fecha)]}</p>
              </div>
              <div className="tl-acciones">
                <a className="tl-boton" target="_blank" rel="noopener noreferrer" onClick={() => jardin.atender(s.id)} href={`https://wa.me/502${s.telefono.replace(/\D/g, "")}?text=${encodeURIComponent(`Buenas, ${s.nombre}. Le escribimos de Tierra Linda por su ${s.tipo.toLowerCase()} el ${fechaLarga(s.fecha)}.`)}`}><MessageCircle size={16} /> Responder</a>
                <button type="button" className="tl-boton tl-boton-claro" disabled={["apartada", "reservada"].includes(jardin.estadoDe(s.fecha))} onClick={() => jardin.marcar(s.fecha, "apartada")}>Apartar fecha</button>
              </div>
            </li>
          ))}
        </ul>
      ))}

      {vista === "calendario" && (
        <div className="tl-gestion">
          <Calendario estadoDe={jardin.estadoDe} elegida={fecha} alElegir={setFecha} />
          <div className="min-w-0">
            <h3>{fecha ? fechaLarga(fecha) : "Toque un día para cambiar su estado"}</h3>
            {fecha && (
              <div className="tl-estados">
                {(Object.keys(NOMBRE_ESTADO) as EstadoFecha[]).map((e) => (
                  <button key={e} type="button" aria-pressed={jardin.estadoDe(fecha) === e} onClick={() => { jardin.marcar(fecha, e); setCopiado(false); }}>{NOMBRE_ESTADO[e]}</button>
                ))}
              </div>
            )}
            <h3>Publicación lista para pegar</h3>
            <pre>{textoPublicacion(libres)}</pre>
          </div>
        </div>
      )}
    </main>
  );
}
