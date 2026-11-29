import { useState, type FormEvent } from "react";
import { Check, Copy, MessageCircle, Share2, UserPlus } from "lucide-react";
import { Modal } from "@/components/Modal";
import { PARENTESCOS, type Persona, type Socio } from "./datos";
import { documentoCompleto, edadesDe, enMora, planDe, plural, rangoFechas, tipoDocumento, type Club } from "./club";
import { Campo } from "./formulario";
import { errorDeDocumento, errorDeEdad, errorDeNombre, validarCorreo, validarTelefono } from "./validaciones";
import { CabezaModal, CodigoQR, LogoCoralis } from "./piezas";
import type { PropsPortal } from "./VistaPortal";

const estadoDelCarne = (socio: Socio) => (enMora(socio) ? "Activo · Cuota pendiente" : "Activo · Al día");
const codigoDeRecepcion = (socio: Socio, persona: Persona) =>
  `CRL-${socio.contrato.split("-").at(-1)}-${String(socio.grupo.indexOf(persona) + 1).padStart(2, "0")}`;

export default function PortalCarne({ club, socio, despachar, avisar }: PropsPortal) {
  const [personaId, setPersonaId] = useState(socio.grupo[0].id);
  const [compartiendo, setCompartiendo] = useState(false);
  const persona = socio.grupo.find((p) => p.id === personaId) ?? socio.grupo[0];
  const esTitular = persona.parentesco === "Titular";
  const plan = planDe(socio);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="grid min-w-0 gap-4 lg:col-span-5">
        <article aria-label={`Carné digital de ${persona.nombre}`} className="c-carne">
          <div className="flex items-center justify-between gap-3">
            <LogoCoralis size="sm" />
            <span className="c-insignia whitespace-nowrap bg-[var(--dorado)] tracking-[0.1em] text-white">
              VIP {socio.nivel.toUpperCase()}
            </span>
          </div>
          <CodigoQR
            codigo={`${socio.contrato}-${persona.id}`}
            etiqueta={`Código QR del carné de ${persona.nombre}`}
            className="mx-auto mt-5 w-48"
          />
          <p className="mt-2 text-center text-[0.82rem] font-bold tracking-[0.18em] text-white/75">{codigoDeRecepcion(socio, persona)}</p>
          <p className="c-serif mt-4 text-[1.5rem] leading-tight">{persona.nombre}</p>
          <p className="text-[0.8rem] text-white/65">
            {esTitular ? "Titular del contrato" : `${persona.parentesco} · autorizado`} · {persona.edad} años
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/15 pt-4">
            {[
              [tipoDocumento(persona), persona.documento],
              ["No. de contrato", `#${socio.contrato}`],
              ["Nivel", socio.nivel],
              ["Estado", estadoDelCarne(socio)],
            ].map(([etiqueta, valor]) => (
              <div key={etiqueta} className="min-w-0">
                <dt className="text-[0.68rem] font-semibold text-white/55">{etiqueta}</dt>
                <dd className="break-words text-[0.86rem] font-bold">{valor}</dd>
              </div>
            ))}
          </dl>
        </article>

        {socio.grupo.length > 1 && (
          <div>
            <p className="c-suave mb-1.5 text-[0.78rem] font-bold">Ver el carné de</p>
            <div role="group" aria-label="Elegir carné" className="flex flex-wrap gap-1.5">
              {socio.grupo.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="c-pildora !py-2"
                  aria-pressed={p.id === persona.id}
                  onClick={() => setPersonaId(p.id)}
                >
                  {p.nombre.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        )}

        <button type="button" className="c-btn c-btn-turquesa !py-3 !text-[0.9rem]" onClick={() => setCompartiendo(true)}>
          <Share2 size={17} /> Compartir carné / Copiar pase para recepción
        </button>
      </div>

      <div className="grid min-w-0 gap-6 lg:col-span-7">
        <MisDatos socio={socio} despachar={despachar} avisar={avisar} />
        <GrupoFamiliar socio={socio} despachar={despachar} avisar={avisar} onVerCarne={setPersonaId} />
        <section className="c-tarjeta p-5 sm:p-6">
          <h2 className="text-[1rem] font-bold">Beneficios de su nivel {socio.nivel}</h2>
          <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {plan.beneficios.map((b) => (
              <li key={b} className="flex items-start gap-2 text-[0.84rem]">
                <Check size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
                {b}
              </li>
            ))}
          </ul>
          <p className="c-suave mt-4 border-t border-[var(--linea)] pt-3 text-[0.8rem]">
            Contrato vigente de {socio.desde} a {socio.desde + 15}.
          </p>
        </section>
      </div>

      {compartiendo && <ModalCompartir club={club} socio={socio} persona={persona} alCerrar={() => setCompartiendo(false)} />}
    </div>
  );
}

function MisDatos({ socio, despachar, avisar }: Omit<PropsPortal, "club">) {
  const [telefono, setTelefono] = useState(socio.telefono);
  const [correo, setCorreo] = useState(socio.correo);
  const errorTelefono = validarTelefono(telefono);
  const errorCorreo = validarCorreo(correo);
  const sinCambios = telefono.trim() === socio.telefono && correo.trim() === socio.correo;

  function guardar(evento: FormEvent) {
    evento.preventDefault();
    if (errorTelefono || errorCorreo) return;
    despachar({ tipo: "actualizarContacto", socioId: socio.id, contacto: { telefono: telefono.trim(), correo: correo.trim() } });
    avisar("Sus datos quedaron actualizados.");
  }

  return (
    <form noValidate onSubmit={guardar} className="c-tarjeta grid gap-4 p-5 sm:p-6">
      <div>
        <h2 className="c-serif text-[1.35rem]">Mis datos</h2>
        <p className="c-suave text-[0.8rem]">
          {socio.ciudad}, {socio.pais}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo etiqueta="Teléfono" error={errorTelefono}>
          <input className="c-campo" type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        </Campo>
        <Campo etiqueta="Correo" error={errorCorreo}>
          <input className="c-campo" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </Campo>
      </div>
      <button
        type="submit"
        className="c-btn c-btn-carbon sm:justify-self-start"
        disabled={sinCambios || Boolean(errorTelefono || errorCorreo)}
      >
        Guardar cambios
      </button>
    </form>
  );
}

function GrupoFamiliar({
  socio,
  despachar,
  avisar,
  onVerCarne,
}: Omit<PropsPortal, "club"> & { onVerCarne: (personaId: string) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [parentesco, setParentesco] = useState(PARENTESCOS[0]);
  const [edad, setEdad] = useState("");
  const [documento, setDocumento] = useState("");
  const [revisado, setRevisado] = useState(false);
  const repetido = socio.grupo.some(
    (p) => p.documento.replace(/[\s-]/g, "") === documento.replace(/[\s-]/g, "") && documento.trim() !== "",
  );
  const errores = {
    nombre: errorDeNombre(nombre),
    edad: errorDeEdad(edad),
    documento: repetido ? "Ese documento ya está en su grupo." : errorDeDocumento(documento),
  };

  function agregar(evento: FormEvent) {
    evento.preventDefault();
    setRevisado(true);
    if (Object.values(errores).some(Boolean)) return;
    despachar({
      tipo: "agregarFamiliar",
      socioId: socio.id,
      persona: { nombre: nombre.trim(), parentesco, edad: Number(edad), documento: documento.trim() },
    });
    avisar(`${nombre.trim()} ya puede viajar con su membresía.`);
    setNombre("");
    setEdad("");
    setDocumento("");
    setRevisado(false);
    setAbierto(false);
  }

  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="c-serif text-[1.35rem]">Mi grupo familiar autorizado</h2>
          <p className="c-suave text-[0.8rem]">
            {plural(socio.grupo.length, "persona")}. Quien está aquí entra al resort sin trámites extra.
          </p>
        </div>
        <button type="button" className="c-btn c-btn-turquesa" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
          <UserPlus size={15} /> Agregar familiar o invitado
        </button>
      </div>

      {abierto && (
        <form noValidate onSubmit={agregar} className="mt-4 grid gap-3 rounded-2xl bg-[var(--crema)] p-4 sm:grid-cols-2">
          <Campo etiqueta="Nombre completo" error={revisado ? errores.nombre : null}>
            <input className="c-campo" autoComplete="off" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </Campo>
          <Campo etiqueta="Parentesco">
            <select className="c-campo" value={parentesco} onChange={(e) => setParentesco(e.target.value)}>
              {PARENTESCOS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Edad" error={revisado ? errores.edad : null}>
            <input className="c-campo" inputMode="numeric" value={edad} onChange={(e) => setEdad(e.target.value)} />
          </Campo>
          <Campo etiqueta="DPI, CUI o pasaporte" error={revisado ? errores.documento : null}>
            <input className="c-campo" autoComplete="off" value={documento} onChange={(e) => setDocumento(e.target.value)} />
          </Campo>
          <button type="submit" className="c-btn c-btn-turquesa sm:col-span-2">
            Guardar en mi grupo
          </button>
        </form>
      )}

      <ul className="mt-4 divide-y divide-[var(--linea)]">
        {socio.grupo.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div className="min-w-0">
              <p className="text-[0.9rem] font-bold">{p.nombre}</p>
              <p className="c-suave text-[0.78rem]">
                {p.parentesco} · {p.edad} años · {documentoCompleto(p)}
              </p>
            </div>
            <button
              type="button"
              className="c-btn c-btn-borde"
              onClick={() => {
                onVerCarne(p.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              Ver carné
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ModalCompartir({
  club,
  socio,
  persona,
  alCerrar,
}: {
  club: Club;
  socio: Socio;
  persona: Persona;
  alCerrar: () => void;
}) {
  const [resultado, setResultado] = useState<"copiado" | "fallo" | null>(null);
  const reserva = club.estadias
    .filter((e) => e.socioId === socio.id && e.estado !== "checkout" && e.huespedes.some((p) => p.id === persona.id))
    .sort((a, b) => a.entrada.localeCompare(b.entrada))[0];
  const mensaje = [
    "CORALIS · Pase para recepción",
    `Nombre: ${persona.nombre}`,
    `${documentoCompleto(persona)} · ${persona.edad} años`,
    `Contrato: #${socio.contrato} · ${socio.nivel}`,
    `Estado: ${estadoDelCarne(socio)}`,
    ...(reserva
      ? [
          `Reserva: ${reserva.id} · ${reserva.villa}`,
          `Fechas: ${rangoFechas(reserva.entrada, reserva.salida)}`,
          `Viajan: ${reserva.huespedes.length} (${edadesDe(reserva.huespedes)})`,
        ]
      : []),
    `Código de recepción: ${codigoDeRecepcion(socio, persona)}`,
  ].join("\n");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(mensaje);
      setResultado("copiado");
    } catch {
      setResultado("fallo");
    }
  }

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Compartir carné" ancho="sm:w-[min(28rem,92vw)]">
      <div className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="Compartir carné" detalle="Así se verá al enviarlo por WhatsApp cuando llegue al resort." />
        <div className="rounded-2xl bg-[#e9e2d8] p-4">
          <p className="ml-auto w-fit max-w-full select-all whitespace-pre-line break-words rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 py-3 text-[0.84rem] leading-relaxed text-[#111b21] shadow-sm">
            {mensaje}
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" className="c-btn c-btn-carbon" onClick={copiar}>
            {resultado === "copiado" ? <Check size={15} /> : <Copy size={15} />}
            {resultado === "copiado" ? "Pase copiado" : "Copiar pase"}
          </button>
          <a
            className="c-btn c-btn-turquesa"
            href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={15} /> Abrir WhatsApp
          </a>
        </div>
        {resultado === "fallo" && (
          <p role="alert" className="text-[0.82rem] font-semibold text-[#991b1b]">
            No se pudo copiar. Mantenga presionado el mensaje para seleccionarlo.
          </p>
        )}
      </div>
    </Modal>
  );
}
