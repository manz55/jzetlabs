import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { momento } from "./cuentas";
import { ALMOHADAS, HORAS_LLEGADA, type Documento, type Reserva } from "./datos";
import type { Controles } from "./estado";

function revisarDocumento(documento: Documento, numero: string) {
  const limpio = numero.replace(/[\s-]/g, "");
  if (documento === "DPI") return /^\d{13}$/.test(limpio) ? "" : "El DPI lleva 13 dígitos.";
  return /^[A-Za-z0-9]{6,12}$/.test(limpio) ? "" : "Escriba entre 6 y 12 letras o números.";
}

export default function PreCheckin({ controles, reserva }: { controles: Controles; reserva: Reserva }) {
  const enviado = reserva.preCheckin;
  const [editando, setEditando] = useState(false);
  const [datos, setDatos] = useState(() => ({
    llegada: enviado?.llegada ?? HORAS_LLEGADA[1],
    documento: enviado?.documento ?? ("DPI" as Documento),
    numero: enviado?.numero ?? "",
    almohada: enviado?.almohada ?? ALMOHADAS[0],
    alergias: enviado?.alergias ?? "",
  }));
  const [error, setError] = useState("");

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const falla = revisarDocumento(datos.documento, datos.numero);
    setError(falla);
    if (falla) return;
    controles.enviarPreCheckin(reserva.codigo, { ...datos, numero: datos.numero.trim(), alergias: datos.alergias.trim() });
    setEditando(false);
  };

  if (enviado && !editando)
    return (
      <section className="ca-ficha p-6" aria-label="Pre check-in digital">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={26} aria-hidden className="ca-bien shrink-0" />
          <div>
            <h2 className="ca-h2-chico">Pre check-in enviado</h2>
            <p className="ca-suave text-[0.9rem] tabular-nums">Recibido a las {momento(enviado.enviado)}</p>
          </div>
        </div>
        <dl className="ca-resumen mt-4 tabular-nums">
          <div>
            <dt>Hora estimada de llegada</dt>
            <dd>{enviado.llegada}</dd>
          </div>
          <div>
            <dt>{enviado.documento}</dt>
            <dd>{enviado.numero}</dd>
          </div>
          <div>
            <dt>Almohada</dt>
            <dd>{enviado.almohada}</dd>
          </div>
          <div>
            <dt>Alergias o notas</dt>
            <dd>{enviado.alergias || "Ninguna"}</dd>
          </div>
        </dl>
        <button type="button" className="ca-boton ca-boton-linea mt-5" onClick={() => setEditando(true)}>
          Corregir datos
        </button>
      </section>
    );

  return (
    <form className="ca-ficha p-6" onSubmit={enviar} noValidate aria-label="Pre check-in digital">
      <h2 className="ca-h2-chico">Pre check-in digital</h2>
      <p className="ca-suave mt-1">Déjelo listo y al llegar solo recoge su llave.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="ca-campo">
          Hora estimada de llegada
          <select className="tabular-nums" value={datos.llegada} onChange={(e) => setDatos({ ...datos, llegada: e.target.value })}>
            {HORAS_LLEGADA.map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
        </label>
        <label className="ca-campo">
          Documento
          <select value={datos.documento} onChange={(e) => setDatos({ ...datos, documento: e.target.value as Documento })}>
            <option>DPI</option>
            <option>Pasaporte</option>
          </select>
        </label>
        <label className="ca-campo sm:col-span-2">
          Número de {datos.documento}
          <input
            className="tabular-nums"
            inputMode={datos.documento === "DPI" ? "numeric" : "text"}
            value={datos.numero}
            aria-invalid={Boolean(error)}
            onChange={(e) => setDatos({ ...datos, numero: e.target.value })}
          />
          {error && <span className="ca-alerta text-[0.85rem] tabular-nums">{error}</span>}
        </label>
      </div>
      <fieldset className="mt-4">
        <legend className="text-[0.85rem] font-semibold">Preferencia de almohada</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {ALMOHADAS.map((a) => (
            <button key={a} type="button" className="ca-pildora" aria-pressed={datos.almohada === a} onClick={() => setDatos({ ...datos, almohada: a })}>
              {a}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="ca-campo mt-4">
        Alergias o algo que debamos saber
        <textarea rows={2} value={datos.alergias} onChange={(e) => setDatos({ ...datos, alergias: e.target.value })} />
      </label>
      <button type="submit" className="ca-boton ca-boton-grande mt-5 w-full sm:w-auto">
        Enviar pre check-in
      </button>
    </form>
  );
}
