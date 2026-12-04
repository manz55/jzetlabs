import { useState } from "react";
import { Check, MapPin, Navigation, Star, Users } from "lucide-react";
import Cotizador from "./Cotizador";
import { AMENIDADES, CELEBRACIONES, DIRECCION, FACEBOOK, FOTO_PORTADA, INSTAGRAM, MAPA_INCRUSTADO, MAPS, RESENAS, TELEFONO, TIPOS, WAZE, foto, type Jardin } from "./datos";

export default function Portada({ jardin }: { jardin: Jardin }) {
  const [tipo, setTipo] = useState(TIPOS[0]);

  return (
    <>
      <header className="tl-hero">
        <img src={foto(FOTO_PORTADA, 1900, 1200)} alt="Mesas montadas en un jardín iluminado al atardecer" />
        <div>
          <p className="tl-lugar"><MapPin size={16} strokeWidth={1.5} /> San Lucas Sacatepéquez, a pocos minutos de la Ciudad de Guatemala</p>
          <h1>Su celebración en un jardín de San Lucas</h1>
          <p className="tl-bajada">Bodas, quince años, graduaciones y convivios al aire libre, con cotizaciones para grupos de 50 a más de 200 invitados.</p>
          <div className="tl-acciones">
            <a className="tl-boton" href="#fechas">Revisar fechas disponibles</a>
            <a className="tl-boton tl-boton-claro" href="#celebraciones">Ver celebraciones</a>
          </div>
        </div>
      </header>

      <section id="celebraciones" className="tl-seccion">
        <header className="tl-encabezado">
          <h2>Un jardín para cada celebración</h2>
          <p>Naturaleza, el clima fresco de San Lucas y personal que ayuda desde el parqueo hasta la última mesa.</p>
        </header>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CELEBRACIONES.map((c) => (
            <article key={c.nombre} className="tl-tarjeta">
              <img src={foto(c.foto, 720, 560)} alt={c.alt} loading="lazy" />
              <div>
                <h3>{c.nombre}</h3>
                <p>{c.texto}</p>
                <p className="tl-capacidad"><Users size={16} strokeWidth={1.5} /> De 50 a 200+ invitados</p>
                <ul>
                  {AMENIDADES.map((a) => <li key={a}><Check size={15} strokeWidth={1.75} /> {a}</li>)}
                </ul>
                <a className="tl-boton tl-boton-borde" href="#fechas" onClick={() => setTipo(c.tipo)}>Cotizar mi evento</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="resenas" className="tl-banda">
        <div className="tl-seccion">
          <header className="tl-encabezado">
            <h2>Familias que ya celebraron aquí</h2>
            <p className="tl-nota"><Star size={18} fill="currentColor" strokeWidth={0} /> <b>4.5</b> de 5 en 131 reseñas de Google</p>
          </header>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {RESENAS.map((r) => (
              <blockquote key={r.autor}>
                <p>“{r.texto}”</p>
                <cite>{r.autor}</cite>
              </blockquote>
            ))}
          </div>
          <a className="tl-enlace" href={MAPS} target="_blank" rel="noopener noreferrer">Leer todas las reseñas en Google</a>
        </div>
      </section>

      <Cotizador jardin={jardin} tipo={tipo} alCambiarTipo={setTipo} />

      <section id="ubicacion" className="tl-seccion grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <h2>Cómo llegar</h2>
          <p className="tl-direccion">{DIRECCION}.</p>
          <p className="tl-direccion">Saliendo de la capital, tome la Interamericana hacia San Lucas y siga por la carretera a la Antigua hasta el kilómetro 32.5.</p>
          <p className="tl-direccion">WhatsApp {TELEFONO}</p>
          <div className="tl-acciones">
            <a className="tl-boton" href={WAZE} target="_blank" rel="noopener noreferrer"><Navigation size={17} strokeWidth={1.5} /> Abrir en Waze</a>
            <a className="tl-boton tl-boton-borde" href={MAPS} target="_blank" rel="noopener noreferrer"><MapPin size={17} strokeWidth={1.5} /> Google Maps</a>
          </div>
        </div>
        <iframe className="tl-mapa lg:col-span-7" title="Mapa de Tierra Linda en San Lucas Sacatepéquez" loading="lazy" src={MAPA_INCRUSTADO} />
      </section>

      <footer className="tl-pie">
        <p className="tl-marca">Tierra Linda</p>
        <p>Jardín para eventos en San Lucas Sacatepéquez</p>
        <p><a href={FACEBOOK} target="_blank" rel="noopener noreferrer">Facebook</a><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a></p>
        <details><summary>Aviso de privacidad</summary><p>El nombre y los datos del evento se usan únicamente para responder la cotización. No se venden ni se comparten con terceros.</p></details>
        <details><summary>Términos</summary><p>Enviar una solicitud no aparta la fecha. La reserva queda confirmada cuando el jardín lo indique por escrito.</p></details>
      </footer>
    </>
  );
}
