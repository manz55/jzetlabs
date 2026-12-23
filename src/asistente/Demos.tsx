import { useState } from "react";
import { Copy, ExternalLink, MessageCircle } from "lucide-react";
import { RUBROS } from "@/components/inicio/rubros";
import { SITIO } from "./conocimiento";

const enlaces = [
  { rubro: "Mi sitio", demos: [{ nombre: "Página de Jzet Labs", href: "/", resuelve: "Quiénes somos y lo que hacemos." }, { nombre: "Precios", href: "/precios", resuelve: "Planes y funciones adicionales." }] },
  ...RUBROS.map((r) => ({ rubro: r.nombre, demos: r.demos })),
];

export default function Demos() {
  const [copiado, setCopiado] = useState("");

  return (
    <section className="panel">
      <h2>Demos</h2>
      {enlaces.map(({ rubro, demos }) => (
        <div key={rubro} className="tarjeta">
          <h3>{rubro}</h3>
          {demos.map(({ nombre, href, resuelve }) => {
            const url = SITIO + href;
            return (
              <div key={href} className="demo">
                <strong>{nombre}</strong>
                <p className="nota">{resuelve}</p>
                <div>
                  <a href={url} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Ver</a>
                  <button type="button" onClick={() => void navigator.clipboard.writeText(url).then(() => setCopiado(href))}>
                    <Copy size={16} /> {copiado === href ? "Copiado" : "Copiar enlace"}
                  </button>
                  <a href={`https://wa.me/?text=${encodeURIComponent(`Le comparto este ejemplo: ${url}`)}`} target="_blank" rel="noreferrer">
                    <MessageCircle size={16} /> WhatsApp
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}
