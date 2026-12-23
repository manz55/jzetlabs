import { useState } from "react";
import { FileText, MessageCircle, Settings } from "lucide-react";
import Chat from "./Chat";
import Cotizacion from "./Cotizacion";
import { listarModelos } from "./gemini";
import { useGuardado } from "./guardado";

const vistas = [
  { id: "chat", nombre: "Chat", Icono: MessageCircle },
  { id: "cotizacion", nombre: "Cotización", Icono: FileText },
  { id: "ajustes", nombre: "Ajustes", Icono: Settings },
] as const;

type Vista = (typeof vistas)[number]["id"];

export default function Asistente() {
  const [cuenta, setCuenta] = useGuardado("asistente.cuenta.v1", { clave: "", modelos: [] as string[], propias: "", sobre: "" });
  const [vista, setVista] = useState<Vista>(cuenta.clave ? "chat" : "ajustes");
  const [claveNueva, setClaveNueva] = useState("");
  const [estado, setEstado] = useState("");

  async function conectar() {
    setEstado("Probando la clave…");
    try {
      const clave = claveNueva.trim();
      const modelos = await listarModelos(clave);
      if (!modelos.length) throw new Error("La clave no tiene modelos disponibles.");
      setCuenta({ ...cuenta, clave, modelos });
      setClaveNueva("");
      setEstado("");
      setVista("chat");
    } catch (fallo) {
      setEstado(`No se pudo conectar: ${fallo instanceof Error ? fallo.message : "revisa tu internet"}`);
    }
  }

  return (
    <div className="asistente">
      <header className="barra">
        <div className="marca">
          <img src="/favicon.svg" alt="" />
          <span>Jzet Labs</span>
        </div>
        <nav>
          {vistas.map(({ id, nombre, Icono }) => (
            <button key={id} type="button" aria-current={vista === id ? "page" : undefined} onClick={() => setVista(id)}>
              <Icono size={18} strokeWidth={1.75} /> <span>{nombre}</span>
            </button>
          ))}
        </nav>
      </header>

      {vista === "chat" &&
        (cuenta.clave ? (
          <Chat clave={cuenta.clave} modelos={cuenta.modelos} propias={[cuenta.sobre && `Sobre nosotros:\n${cuenta.sobre}`, cuenta.propias].filter(Boolean).join("\n")} />
        ) : (
          <p className="vacio">Conecta tu clave gratis en Ajustes para empezar a preguntar.</p>
        ))}
      {vista === "cotizacion" && <Cotizacion />}
      {vista === "ajustes" && (
        <section className="ajustes">
          <h2>Clave gratis de Google</h2>
          <ol>
            <li>Abre <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com/apikey</a> con tu cuenta de Google.</li>
            <li>Crea una clave sin activar facturación y cópiala.</li>
            <li>Pégala aquí. Se guarda solo en este dispositivo.</li>
          </ol>
          <p>En el plan gratis Google puede usar lo que envíes para mejorar sus productos: no mandes contraseñas, documentos de identidad ni datos de clientes.</p>
          {cuenta.clave && <p className="conectada">Clave conectada</p>}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void conectar();
            }}
          >
            <input type="password" autoComplete="off" value={claveNueva} onChange={(e) => setClaveNueva(e.target.value)} placeholder="Pega tu clave" />
            <button type="submit" className="principal" disabled={!claveNueva.trim()}>Conectar</button>
          </form>
          {estado && <p role="status">{estado}</p>}
          {cuenta.clave && (
            <button type="button" onClick={() => setCuenta({ ...cuenta, clave: "", modelos: [] })}>Quitar clave</button>
          )}
          <label>
            Sobre nosotros
            <textarea rows={8} value={cuenta.sobre ?? ""} onChange={(e) => setCuenta({ ...cuenta, sobre: e.target.value })} placeholder="Quiénes somos, horarios, cómo cobramos, zonas donde trabajamos" />
          </label>
          <label>
            Cómo quieres que te responda
            <textarea rows={4} value={cuenta.propias} onChange={(e) => setCuenta({ ...cuenta, propias: e.target.value })} />
          </label>
        </section>
      )}
    </div>
  );
}
