import { useState } from "react";
import { MessageCircle } from "lucide-react";
import Calendario from "./Calendario";
import { HORARIOS, INVITADOS, NOMBRE_ESTADO, OCUPADAS, TIPOS, enlaceWhatsApp, fechaLarga, mensajeCotizacion, mesInicial, type Jardin } from "./datos";

type Props = { jardin: Jardin; tipo: string; alCambiarTipo: (tipo: string) => void };

function Opciones({ titulo, opciones, valor, alElegir }: { titulo: string; opciones: string[]; valor: string; alElegir: (v: string) => void }) {
  return (
    <fieldset className="tl-campo">
      <legend>{titulo}</legend>
      <div className="tl-opciones">
        {opciones.map((o) => (
          <button key={o} type="button" aria-pressed={valor === o} onClick={() => alElegir(o)}>{o}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Cotizador({ jardin, tipo, alCambiarTipo }: Props) {
  const [mes, setMes] = useState(() => mesInicial(jardin.con("libre")));
  const [fecha, setFecha] = useState("");
  const [invitados, setInvitados] = useState(INVITADOS[1]);
  const [horario, setHorario] = useState(HORARIOS[0]);
  const [nombre, setNombre] = useState("");
  const [registrada, setRegistrada] = useState("");
  const disponible = fecha !== "" && !OCUPADAS.includes(jardin.estadoDe(fecha));
  const cotizacion = { nombre: nombre.trim(), tipo, invitados, horario, fecha: disponible ? fecha : "" };
  const mensaje = mensajeCotizacion(cotizacion);
  const completa = disponible && cotizacion.nombre !== "";

  return (
    <section id="fechas" className="tl-seccion">
      <header className="tl-encabezado">
        <h2>Fechas disponibles y cotización</h2>
        <p>Toque un día libre o por consultar y arme su solicitud en menos de un minuto.</p>
      </header>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className="min-w-0">
          <Calendario mes={mes} alCambiarMes={setMes} estadoDe={jardin.estadoDe} elegida={cotizacion.fecha} alElegir={setFecha} bloquear={OCUPADAS} />
          {jardin.con("libre").length > 0 && (
            <div className="tl-proximas">
              <p>Próximas fechas libres</p>
              <div>
                {jardin.con("libre").slice(0, 6).map((f) => (
                  <button key={f} type="button" aria-pressed={cotizacion.fecha === f} onClick={() => { setFecha(f); setMes(mesInicial([f])); }}>
                    {new Date(`${f}T12:00:00`).toLocaleDateString("es-GT", { day: "numeric", month: "short" })}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="tl-cotizador">
          <div className="tl-elegida" aria-live="polite">
            <span>Fecha seleccionada</span>
            <b>{disponible ? fechaLarga(fecha) : "Elija un día en el calendario"}</b>
            {disponible && <em>{NOMBRE_ESTADO[jardin.estadoDe(fecha)]}</em>}
          </div>
          <label className="tl-campo">
            <span>Tipo de evento</span>
            <select value={tipo} onChange={(e) => alCambiarTipo(e.target.value)}>
              {TIPOS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <Opciones titulo="Invitados (aproximado)" opciones={INVITADOS} valor={invitados} alElegir={setInvitados} />
          <Opciones titulo="Horario" opciones={HORARIOS} valor={horario} alElegir={setHorario} />
          <label className="tl-campo">
            <span>Su nombre</span>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" placeholder="Nombre y apellido" />
          </label>
          <div className="tl-vista-mensaje">
            <span>Así sale su mensaje</span>
            <p>{mensaje}</p>
          </div>
          {completa ? (
            <a className="tl-boton" href={enlaceWhatsApp(mensaje)} target="_blank" rel="noopener noreferrer" onClick={() => { jardin.solicitar(cotizacion); setRegistrada(mensaje); }}>
              <MessageCircle size={18} strokeWidth={1.5} /> Enviar solicitud por WhatsApp
            </a>
          ) : (
            <button className="tl-boton" type="button" disabled>
              <MessageCircle size={18} strokeWidth={1.5} /> Enviar solicitud por WhatsApp
            </button>
          )}
          <p className="tl-ayuda" role="status">
            {registrada === mensaje ? "Solicitud enviada. Complete el envío en WhatsApp." : completa ? "La fecha queda confirmada cuando el jardín le responda." : "Falta elegir la fecha y escribir su nombre."}
          </p>
        </div>
      </div>
    </section>
  );
}
