import { useState, type FormEvent } from "react";
import { MapPin, MessageCircle, Star } from "lucide-react";
import { CierreJzet } from "@/demos/comun";
import Calendario from "./Calendario";
import { CELEBRACIONES, DIRECCION, FACEBOOK, INSTAGRAM, MAPS, NOMBRE_ESTADO, TELEFONO, TIPOS, WHATSAPP, fechaLarga, foto, type Jardin } from "./datos";

export default function Portada({ jardin }: { jardin: Jardin }) {
  const [fecha, setFecha] = useState("");
  const [enlace, setEnlace] = useState("");
  const libres = Object.keys(jardin.fechas).filter((f) => jardin.fechas[f] === "libre").sort();

  function elegir(f: string) {
    setFecha(f);
    setEnlace("");
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const campo = (n: string) => String(d.get(n) ?? "").trim();
    const s = { nombre: campo("nombre"), telefono: campo("telefono"), tipo: campo("tipo"), invitados: Number(campo("invitados")), nota: campo("nota"), fecha };
    jardin.solicitar(s);
    const mensaje = `Hola, soy ${s.nombre}. Quiero cotizar: ${s.tipo} para ${s.invitados} invitados, el ${fechaLarga(fecha)}.${s.nota ? ` ${s.nota}` : ""}`;
    setEnlace(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`);
  }

  return (
    <>
      <header className="tl-hero">
        <img src={foto("1772127822525-7eda37383b9f", 1800, 1100)} alt="Recepción al aire libre con mesas montadas" />
        <div>
          <h1>Su celebración en un jardín de San Lucas</h1>
          <p>Bodas, quince años, graduaciones, convivios y cumpleaños en el km 32.5 carretera a la Antigua.</p>
          <div className="tl-acciones">
            <a className="tl-boton" href="#fechas">Ver fechas disponibles</a>
            <a className="tl-boton tl-boton-claro" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> WhatsApp</a>
          </div>
        </div>
      </header>

      <section className="tl-seccion tl-presentacion">
        <h2>Jardín Tierra Linda</h2>
        <p>Un jardín para eventos en aldea Zorzoya 1, rodeado de naturaleza y con el clima fresco de San Lucas. Quienes celebran aquí destacan el montaje, la atención de los meseros y el parqueo amplio con personal que ayuda a estacionar.</p>
      </section>

      <section id="celebraciones" className="tl-seccion">
        <h2>Qué se celebra aquí</h2>
        <div className="tl-celebraciones">
          {CELEBRACIONES.map((c) => (
            <article key={c.nombre}>
              <img src={foto(c.foto, 640, 760)} alt={c.alt} loading="lazy" />
              <h3>{c.nombre}</h3>
              <p>{c.texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="fechas" className="tl-seccion tl-fechas">
        <div className="min-w-0">
          <h2>Fechas y cotización</h2>
          <p>Elija un día en el calendario y mande su solicitud con todos los datos.</p>
          <div className="tl-proximas">
            {libres.map((f) => (
              <span key={f}>{new Date(`${f}T12:00:00`).toLocaleDateString("es-GT", { day: "numeric", month: "short" })}</span>
            ))}
          </div>
          <Calendario estadoDe={jardin.estadoDe} elegida={fecha} alElegir={elegir} bloquear={["reservada"]} />
        </div>
        <form onSubmit={enviar} onChange={() => setEnlace("")} className="tl-formulario">
          <p className="tl-elegida" aria-live="polite">
            {fecha ? <><b>{fechaLarga(fecha)}</b><span>{NOMBRE_ESTADO[jardin.estadoDe(fecha)]}</span></> : <b>Elija una fecha en el calendario</b>}
          </p>
          <label>Tipo de evento<select name="tipo">{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Invitados<input name="invitados" type="number" min="1" required inputMode="numeric" /></label>
          <label>Su nombre<input name="nombre" required autoComplete="name" /></label>
          <label>Su WhatsApp<input name="telefono" type="tel" required pattern="[0-9 ]{8,9}" autoComplete="tel" /></label>
          <label className="tl-ancho">Algo más que debamos saber<textarea name="nota" rows={3} /></label>
          {enlace ? (
            <a className="tl-boton tl-ancho" href={enlace} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} /> Enviar por WhatsApp</a>
          ) : (
            <button className="tl-boton tl-ancho" disabled={!fecha}>Preparar mi solicitud</button>
          )}
        </form>
      </section>

      <section id="resenas" className="tl-seccion">
        <h2>Lo que dicen en Google</h2>
        <p className="tl-nota"><Star size={20} fill="currentColor" /> <b>4.5</b> de 5 en 131 reseñas</p>
        <div className="tl-resenas">
          <blockquote><p>“Elegimos este hermoso jardín para celebrar nuestra boda y no pudimos haber tomado una mejor decisión.”</p><cite>Maryorith De Leon</cite></blockquote>
          <blockquote><p>“Un lugar muy agradable, especial, acogedor, el servicio es muy atento.”</p><cite>Angel Marquez</cite></blockquote>
        </div>
        <a className="tl-enlace" href={MAPS} target="_blank" rel="noopener noreferrer">Leer todas las reseñas en Google</a>
      </section>

      <section id="ubicacion" className="tl-seccion tl-ubicacion">
        <div>
          <h2>Cómo llegar</h2>
          <p>{DIRECCION}.</p>
          <p>WhatsApp {TELEFONO}</p>
          <a className="tl-boton" href={MAPS} target="_blank" rel="noopener noreferrer"><MapPin size={17} /> Abrir en Google Maps</a>
        </div>
        <iframe title="Mapa de Tierra Linda" loading="lazy" src="https://maps.google.com/maps?q=14.5868788,-90.6545881&z=15&output=embed" />
      </section>

      <footer className="tl-pie">
        <p><b>Tierra Linda, Jardín para eventos</b></p>
        <p><a href={FACEBOOK} target="_blank" rel="noopener noreferrer">Facebook</a><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a></p>
        <details><summary>Aviso de privacidad</summary><p>El nombre, el teléfono y los datos del evento se usan únicamente para responder la cotización. No se venden ni se comparten con terceros.</p></details>
        <details><summary>Términos</summary><p>Enviar una solicitud no aparta la fecha. La reserva queda confirmada cuando el jardín lo indique por escrito.</p></details>
      </footer>
      <CierreJzet demo="Tierra Linda" />
    </>
  );
}
