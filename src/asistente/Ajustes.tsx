import { useState } from "react";
import { listarModelos } from "./gemini";

export type Cuenta = { clave: string; modelos: string[]; propias: string; sobre?: string; nombre?: string };
export type Tema = "auto" | "claro" | "oscuro";

const temas: { id: Tema; nombre: string }[] = [
  { id: "auto", nombre: "Como el iPad" },
  { id: "claro", nombre: "Claro" },
  { id: "oscuro", nombre: "Oscuro" },
];

type Props = {
  cuenta: Cuenta;
  tema: Tema;
  alGuardar: (cuenta: Cuenta) => void;
  alElegirTema: (tema: Tema) => void;
  alConectar: () => void;
};

export default function Ajustes({ cuenta, tema, alGuardar, alElegirTema, alConectar }: Props) {
  const [claveNueva, setClaveNueva] = useState("");
  const [estado, setEstado] = useState("");

  async function conectar() {
    setEstado("Probando la clave…");
    try {
      const clave = claveNueva.trim();
      const modelos = await listarModelos(clave);
      if (!modelos.length) throw new Error("La clave no tiene modelos disponibles.");
      alGuardar({ ...cuenta, clave, modelos });
      setClaveNueva("");
      setEstado("");
      alConectar();
    } catch (fallo) {
      setEstado(`No se pudo conectar: ${fallo instanceof Error ? fallo.message : "revisa tu internet"}`);
    }
  }

  return (
    <section className="panel">
      <h2>Ajustes</h2>
      <div className="tarjeta">
        <h3>Mis preferencias</h3>
        <label>
          ¿Cómo te llamo?
          <input value={cuenta.nombre ?? ""} onChange={(e) => alGuardar({ ...cuenta, nombre: e.target.value })} />
        </label>
        <label>
          Sobre nosotros
          <textarea rows={8} value={cuenta.sobre ?? ""} onChange={(e) => alGuardar({ ...cuenta, sobre: e.target.value })} placeholder="Quiénes somos, horarios, cómo cobramos, zonas donde trabajamos" />
        </label>
        <label>
          Cómo quieres que te responda
          <textarea rows={5} value={cuenta.propias} onChange={(e) => alGuardar({ ...cuenta, propias: e.target.value })} />
        </label>
        <div className="temas" role="group" aria-label="Apariencia">
          {temas.map((t) => (
            <button key={t.id} type="button" aria-pressed={tema === t.id} onClick={() => alElegirTema(t.id)}>{t.nombre}</button>
          ))}
        </div>
      </div>

      <div className="tarjeta">
        <h3>Clave gratis de Google</h3>
        {cuenta.clave ? (
          <p className="conectada">Clave conectada</p>
        ) : (
          <ol>
            <li>Abre <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com/apikey</a> con tu cuenta de Google.</li>
            <li>Crea una clave sin activar facturación y cópiala.</li>
            <li>Pégala aquí. Se guarda solo en este dispositivo.</li>
          </ol>
        )}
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
        {cuenta.clave && <button type="button" onClick={() => confirm("¿Quitar la clave de este iPad?") && alGuardar({ ...cuenta, clave: "", modelos: [] })}>Quitar clave</button>}
        <p className="nota">En el plan gratis Google puede usar lo que envíes para mejorar sus productos: no mandes contraseñas, documentos de identidad ni datos de clientes.</p>
      </div>
    </section>
  );
}
