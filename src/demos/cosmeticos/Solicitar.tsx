import { useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { Modal } from "@/components/Modal";
import { FRANJAS, diaCorto, experiencia, producto, proximasFechas, quetzales, tonoDe, type ExperienciaId, type Franja } from "./datos";
import { SOFIA, type Controles } from "./estado";

export type Interes = { tipo: "apartado"; productoId: string; tonoId: string } | { tipo: "cita"; experienciaId: ExperienciaId };

type Props = { interes: Interes | null; ambar: Controles; alCerrar: () => void; alVerPerfil: () => void };

export default function Solicitar({ interes, ...resto }: Props) {
  return (
    <Modal abierto={interes !== null} alCerrar={resto.alCerrar} titulo={interes?.tipo === "cita" ? "Solicitar fecha en estudio" : "Solicitar asesoría y apartar tono"}>
      {interes && <Formulario interes={interes} {...resto} />}
    </Modal>
  );
}

function Formulario({ interes, ambar, alCerrar, alVerPerfil }: Props & { interes: Interes }) {
  const [nombre, setNombre] = useState(SOFIA.nombre);
  const [whatsapp, setWhatsapp] = useState(SOFIA.whatsapp);
  const [nota, setNota] = useState("");
  const [cupon, setCupon] = useState(() => ambar.vigentes.find((p) => ambar.activados.includes(p.codigo))?.codigo ?? "");
  const fechas = proximasFechas();
  const [dia, setDia] = useState(fechas[0]);
  const [franja, setFranja] = useState<Franja>(FRANJAS[0]);
  const [error, setError] = useState("");
  const [codigo, setCodigo] = useState("");
  const cupones = ambar.vigentes.filter((p) => ambar.activados.includes(p.codigo));

  const titulo = interes.tipo === "cita" ? experiencia(interes.experienciaId).nombre : producto(interes.productoId).nombre;
  const precio = interes.tipo === "cita" ? experiencia(interes.experienciaId).precio : producto(interes.productoId).precio;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (nombre.trim().length < 3) return setError("Escribe tu nombre completo.");
    if (whatsapp.replace(/\D/g, "").length !== 8) return setError("Tu WhatsApp debe tener 8 dígitos.");
    const comun = { nombre: nombre.trim(), whatsapp, nota: nota.trim(), cupon };
    setCodigo(
      ambar.solicitar(
        interes.tipo === "cita"
          ? { ...comun, tipo: "cita", experienciaId: interes.experienciaId, fecha: dia, franja }
          : { ...comun, tipo: "apartado", productoId: interes.productoId, tonoId: interes.tonoId },
      ),
    );
  };

  if (codigo)
    return (
      <div className="px-6 py-10 text-center sm:px-10">
        <CircleCheck size={40} strokeWidth={1.25} className="mx-auto text-[#C26D53]" aria-hidden />
        <h2 className="am-h2 mt-4">Solicitud enviada</h2>
        <p className="mt-3">El estudio la revisa y te confirma por WhatsApp al {whatsapp}.</p>
        <p className="am-codigo mt-6">{codigo}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={alVerPerfil} className="am-boton">
            Ver en Mi Perfil VIP
          </button>
          <button type="button" onClick={alCerrar} className="am-boton am-boton-linea">
            Seguir mirando
          </button>
        </div>
      </div>
    );

  return (
    <form onSubmit={enviar} noValidate className="grid gap-4 px-6 py-8 sm:px-9">
      <div className="pr-10">
        <p className="am-sobre">{interes.tipo === "cita" ? "Solicitar fecha en estudio" : "Solicitar asesoría y apartar tono"}</p>
        <h2 className="am-h3 mt-1">{titulo}</h2>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-[0.92rem]">
          {interes.tipo === "apartado" && (
            <>
              <span className="size-4 rounded-full ring-1 ring-black/10" style={{ background: tonoDe(interes.productoId, interes.tonoId).hex }} />
              {tonoDe(interes.productoId, interes.tonoId).nombre},
            </>
          )}
          <b className="text-[#1C1917]">{quetzales(precio)}</b>
        </p>
      </div>
      {interes.tipo === "cita" && (
        <>
          <div>
            <p className="am-rotulo">Fecha que prefieres</p>
            <div className="am-pildoras mt-2" role="group" aria-label="Fecha">
              {fechas.map((f) => (
                <button key={f} type="button" aria-pressed={dia === f} onClick={() => setDia(f)}>
                  {diaCorto(f)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="am-rotulo">Momento del día</p>
            <div className="am-pildoras mt-2" role="group" aria-label="Momento del día">
              {FRANJAS.map((f) => (
                <button key={f} type="button" aria-pressed={franja === f} onClick={() => setFranja(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="am-campo">
          Nombre
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" />
        </label>
        <label className="am-campo">
          WhatsApp
          <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/[^\d ]/g, ""))} inputMode="tel" maxLength={9} />
        </label>
      </div>
      <label className="am-campo">
        Cuéntanos algo para asesorarte
        <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={2} placeholder={interes.tipo === "cita" ? "Tipo de evento, hora, vestido" : "Qué base usas hoy y cómo te queda"} />
      </label>
      {cupones.length > 0 && (
        <div>
          <p className="am-rotulo">Cupón activado</p>
          <div className="am-pildoras mt-2" role="group" aria-label="Cupón">
            {[...cupones.map((c) => c.codigo), ""].map((c) => (
              <button key={c || "ninguno"} type="button" aria-pressed={cupon === c} onClick={() => setCupon(c)}>
                {c || "Sin cupón"}
              </button>
            ))}
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="am-stock am-stock-bajo">
          {error}
        </p>
      )}
      <button type="submit" className="am-boton am-boton-grande">
        Enviar solicitud
      </button>
      <p className="text-center text-[0.82rem]">No se cobra nada todavía. Pagas cuando el estudio confirma.</p>
    </form>
  );
}
