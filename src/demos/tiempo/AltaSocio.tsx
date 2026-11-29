import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/Modal";
import {
  BANCOS_CUOTAS,
  MARCAS_CUOTAS,
  MAXIMO_BENEFICIARIOS_ALTA,
  MEMBRESIAS,
  PAISES,
  PAISES_RESIDENCIA,
  PARENTESCOS,
  PLAZOS_CUOTAS,
  PUNTOS_BIENVENIDA,
  type Inscripcion,
  type MarcaCuotas,
  type Nivel,
  type Socio,
} from "./datos";
import { describirInscripcion, numero, planDeNivel, titularDe, type DatosAlta } from "./club";
import { Campo } from "./formulario";
import { errorDeDocumento, errorDeEdad, errorDeNombre, validarCorreo, validarTelefono } from "./validaciones";
import { CabezaModal, Pildoras } from "./piezas";

const PASOS = ["Membresía y pago", "Sus datos", "Confirmación"];
const SEGUNDOS_ANTES_DE_ENTRAR = 6;

type FichaPersona = { nombre: string; documento: string; edad: string };
type FichaBeneficiario = FichaPersona & { clave: number; parentesco: string };

const FICHA_VACIA: FichaPersona = { nombre: "", documento: "", edad: "" };

export default function AltaSocio({
  nivelInicial,
  crearSocio,
  alEntrar,
  alCerrar,
}: {
  nivelInicial: Nivel;
  crearSocio: (datos: DatosAlta) => Socio;
  alEntrar: (socioId: string) => void;
  alCerrar: () => void;
}) {
  const [paso, setPaso] = useState(1);
  const [nivel, setNivel] = useState<Nivel>(nivelInicial);
  const [modalidad, setModalidad] = useState<Inscripcion["modalidad"]>("cuotas");
  const [moneda, setMoneda] = useState<"USD" | "GTQ">("GTQ");
  const [marca, setMarca] = useState<MarcaCuotas>("VisaCuotas");
  const [banco, setBanco] = useState(BANCOS_CUOTAS[0]);
  const [meses, setMeses] = useState(PLAZOS_CUOTAS.at(-1)!);
  const [titular, setTitular] = useState(FICHA_VACIA);
  const [contacto, setContacto] = useState({ telefono: "", correo: "", ciudad: "", pais: PAISES[0] as string });
  const [beneficiarios, setBeneficiarios] = useState<FichaBeneficiario[]>([]);
  const [acepta, setAcepta] = useState(false);
  const [revisado, setRevisado] = useState(false);
  const [socio, setSocio] = useState<Socio | null>(null);
  const siguienteClave = useRef(1);
  const inicio = useRef<HTMLDivElement>(null);

  const inscripcion: Inscripcion =
    modalidad === "contado" ? { modalidad, moneda } : { modalidad, marca, banco, meses };
  const resumen = describirInscripcion(nivel, inscripcion);

  const errores = {
    nombre: errorDeNombre(titular.nombre),
    documento: errorDeDocumento(titular.documento),
    edad: errorDeEdad(titular.edad, 18),
    telefono: validarTelefono(contacto.telefono),
    correo: validarCorreo(contacto.correo),
    ciudad: contacto.ciudad.trim().length < 3 ? "Escriba su ciudad o municipio." : null,
  };
  const erroresDe = (b: FichaBeneficiario) => ({
    nombre: errorDeNombre(b.nombre),
    documento: errorDeDocumento(b.documento),
    edad: errorDeEdad(b.edad),
  });
  const completo =
    acepta && Object.values(errores).every((e) => !e) && beneficiarios.every((b) => Object.values(erroresDe(b)).every((e) => !e));
  const visible = (error: string | null) => (revisado ? error : null);

  useEffect(() => {
    inicio.current?.scrollIntoView({ block: "start" });
  }, [paso]);

  function activar(evento: FormEvent) {
    evento.preventDefault();
    setRevisado(true);
    if (!completo) return;
    const persona = (f: FichaPersona) => ({ nombre: f.nombre.trim(), documento: f.documento.trim(), edad: Number(f.edad) });
    setSocio(
      crearSocio({
        nivel,
        inscripcion,
        titular: persona(titular),
        beneficiarios: beneficiarios.map((b) => ({ ...persona(b), parentesco: b.parentesco })),
        telefono: contacto.telefono.trim(),
        correo: contacto.correo.trim(),
        ciudad: contacto.ciudad.trim(),
        pais: contacto.pais,
      }),
    );
    setPaso(3);
  }

  const editarBeneficiario = (clave: number, cambio: Partial<FichaBeneficiario>) =>
    setBeneficiarios((lista) => lista.map((b) => (b.clave === clave ? { ...b, ...cambio } : b)));

  return (
    <Modal
      abierto
      alCerrar={socio ? () => alEntrar(socio.id) : alCerrar}
      titulo="Hacerme socio en línea"
      ancho="sm:w-[min(40rem,94vw)]"
    >
      <div ref={inicio} className="grid gap-5 p-5 pt-6 sm:p-6">
        <CabezaModal titulo="Hacerme socio" detalle="Inscripción en línea, sin visitar una sala de ventas." />
        <ol className="grid grid-cols-3 gap-2">
          {PASOS.map((nombre, i) => (
            <li
              key={nombre}
              aria-current={paso === i + 1 ? "step" : undefined}
              className={`border-t-4 pt-2 text-[0.72rem] font-bold leading-snug ${
                paso >= i + 1 ? "border-[var(--turquesa)]" : "c-suave border-[var(--crema)]"
              }`}
            >
              {i + 1}. {nombre}
            </li>
          ))}
        </ol>

        {paso === 1 && (
          <>
            <fieldset className="grid gap-2 sm:grid-cols-3">
              <legend className="mb-2 text-[0.9rem] font-bold">Nivel de membresía</legend>
              {MEMBRESIAS.map((m) => (
                <label key={m.nombre} className="c-opcion">
                  <input type="radio" name="nivel" checked={nivel === m.nombre} onChange={() => setNivel(m.nombre)} />
                  <span className="c-serif text-[1.15rem] font-bold">{m.nombre}</span>
                  <span className="c-suave text-[0.74rem] font-semibold">{numero(m.pts)} pts al año</span>
                  <span className="mt-1 text-[0.9rem] font-extrabold">${numero(m.usd)} USD</span>
                  <span className="c-suave text-[0.74rem]">Q{numero(m.q)}</span>
                </label>
              ))}
            </fieldset>

            <fieldset className="grid gap-3">
              <legend className="mb-2 text-[0.9rem] font-bold">Modalidad de pago</legend>
              <Pildoras
                etiqueta="Modalidad de pago"
                activa={modalidad}
                onElegir={setModalidad}
                opciones={[
                  { id: "cuotas", texto: "Cuotas sin intereses" },
                  { id: "contado", texto: "Contado" },
                ]}
              />
              {modalidad === "contado" ? (
                <Pildoras
                  etiqueta="Moneda"
                  activa={moneda}
                  onElegir={setMoneda}
                  opciones={[
                    { id: "GTQ", texto: "Pagar en quetzales (Q)" },
                    { id: "USD", texto: "Pagar en dólares (USD)" },
                  ]}
                />
              ) : (
                <div className="grid gap-3 rounded-2xl bg-[var(--crema)] p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Campo etiqueta="Tarjeta">
                      <select className="c-campo" value={marca} onChange={(e) => setMarca(e.target.value as MarcaCuotas)}>
                        {MARCAS_CUOTAS.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </Campo>
                    <Campo etiqueta="Banco emisor">
                      <select className="c-campo" value={banco} onChange={(e) => setBanco(e.target.value)}>
                        {BANCOS_CUOTAS.map((b) => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </Campo>
                  </div>
                  <div>
                    <p className="c-suave mb-1.5 text-[0.76rem] font-bold">Número de meses</p>
                    <Pildoras
                      etiqueta="Número de meses"
                      activa={meses}
                      onElegir={setMeses}
                      opciones={PLAZOS_CUOTAS.map((p) => ({ id: p, texto: `${p} meses` }))}
                    />
                  </div>
                </div>
              )}
            </fieldset>

            <Resumen nivel={nivel} titulo={resumen.titulo} detalle={resumen.detalle} />
            <button type="button" className="c-btn c-btn-turquesa !py-3" onClick={() => setPaso(2)}>
              Continuar con mis datos <ArrowRight size={15} />
            </button>
          </>
        )}

        {paso === 2 && (
          <form noValidate onSubmit={activar} className="grid gap-5">
            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-[0.9rem] font-bold">Datos del titular</legend>
              <Campo etiqueta="Nombre completo" error={visible(errores.nombre)} className="sm:col-span-2">
                <input
                  className="c-campo"
                  autoComplete="name"
                  value={titular.nombre}
                  onChange={(e) => setTitular({ ...titular, nombre: e.target.value })}
                />
              </Campo>
              <Campo etiqueta="DPI o pasaporte" error={visible(errores.documento)}>
                <input
                  className="c-campo"
                  autoComplete="off"
                  value={titular.documento}
                  onChange={(e) => setTitular({ ...titular, documento: e.target.value })}
                />
              </Campo>
              <Campo etiqueta="Edad" error={visible(errores.edad)}>
                <input
                  className="c-campo"
                  inputMode="numeric"
                  value={titular.edad}
                  onChange={(e) => setTitular({ ...titular, edad: e.target.value })}
                />
              </Campo>
              <Campo etiqueta="Teléfono" error={visible(errores.telefono)}>
                <input
                  className="c-campo"
                  type="tel"
                  autoComplete="tel"
                  value={contacto.telefono}
                  onChange={(e) => setContacto({ ...contacto, telefono: e.target.value })}
                />
              </Campo>
              <Campo etiqueta="Correo" error={visible(errores.correo)}>
                <input
                  className="c-campo"
                  type="email"
                  autoComplete="email"
                  value={contacto.correo}
                  onChange={(e) => setContacto({ ...contacto, correo: e.target.value })}
                />
              </Campo>
              <Campo etiqueta="Ciudad o municipio" error={visible(errores.ciudad)}>
                <input
                  className="c-campo"
                  value={contacto.ciudad}
                  onChange={(e) => setContacto({ ...contacto, ciudad: e.target.value })}
                />
              </Campo>
              <Campo etiqueta="País">
                <select className="c-campo" value={contacto.pais} onChange={(e) => setContacto({ ...contacto, pais: e.target.value })}>
                  {PAISES_RESIDENCIA.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </Campo>
            </fieldset>

            <div className="grid gap-3 border-t border-[var(--linea)] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[0.9rem] font-bold">Beneficiarios familiares</p>
                  <p className="c-suave text-[0.76rem]">Opcional, hasta {MAXIMO_BENEFICIARIOS_ALTA}. También puede agregarlos después.</p>
                </div>
                <button
                  type="button"
                  className="c-btn c-btn-borde"
                  disabled={beneficiarios.length >= MAXIMO_BENEFICIARIOS_ALTA}
                  onClick={() => {
                    const clave = siguienteClave.current++;
                    setBeneficiarios((lista) => {
                      const hayConyuge = lista.some((b) => b.parentesco === PARENTESCOS[0]);
                      return [...lista, { ...FICHA_VACIA, clave, parentesco: PARENTESCOS[hayConyuge ? 1 : 0] }];
                    });
                  }}
                >
                  <Plus size={15} /> Agregar beneficiario
                </button>
              </div>
              {beneficiarios.map((b, i) => {
                const fallos = erroresDe(b);
                return (
                  <fieldset key={b.clave} className="grid gap-3 rounded-2xl bg-[var(--crema)] p-4 sm:grid-cols-2">
                    <legend className="sr-only">Beneficiario {i + 1}</legend>
                    <div className="flex items-center justify-between sm:col-span-2">
                      <p className="text-[0.82rem] font-bold">Beneficiario {i + 1}</p>
                      <button
                        type="button"
                        className="inline-flex cursor-pointer items-center gap-1 py-1 text-[0.76rem] font-bold text-[#991b1b]"
                        onClick={() => setBeneficiarios((lista) => lista.filter((x) => x.clave !== b.clave))}
                      >
                        <Trash2 size={13} /> Quitar
                      </button>
                    </div>
                    <Campo etiqueta="Nombre completo" error={visible(fallos.nombre)}>
                      <input className="c-campo" value={b.nombre} onChange={(e) => editarBeneficiario(b.clave, { nombre: e.target.value })} />
                    </Campo>
                    <Campo etiqueta="Parentesco">
                      <select
                        className="c-campo"
                        value={b.parentesco}
                        onChange={(e) => editarBeneficiario(b.clave, { parentesco: e.target.value })}
                      >
                        {PARENTESCOS.map((p) => (
                          <option key={p}>{p}</option>
                        ))}
                      </select>
                    </Campo>
                    <Campo etiqueta="DPI, CUI o pasaporte" error={visible(fallos.documento)}>
                      <input
                        className="c-campo"
                        value={b.documento}
                        onChange={(e) => editarBeneficiario(b.clave, { documento: e.target.value })}
                      />
                    </Campo>
                    <Campo etiqueta="Edad" error={visible(fallos.edad)}>
                      <input
                        className="c-campo"
                        inputMode="numeric"
                        value={b.edad}
                        onChange={(e) => editarBeneficiario(b.clave, { edad: e.target.value })}
                      />
                    </Campo>
                  </fieldset>
                );
              })}
            </div>

            <Resumen nivel={nivel} titulo={resumen.titulo} detalle={resumen.detalle} />
            <label className="flex items-start gap-2.5 text-[0.84rem] font-semibold">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--turquesa)]"
                checked={acepta}
                onChange={(e) => setAcepta(e.target.checked)}
              />
              Acepto el contrato de membresía de 15 años y el reglamento de uso de los resorts.
            </label>
            {revisado && !completo && (
              <p role="alert" className="rounded-xl bg-[#fef2f2] p-3 text-[0.82rem] font-bold text-[#991b1b]">
                {acepta ? "Revise los campos marcados." : "Complete los campos marcados y acepte el contrato."}
              </p>
            )}
            <div className="grid gap-2 sm:grid-cols-[auto_1fr]">
              <button type="button" className="c-btn c-btn-borde" onClick={() => setPaso(1)}>
                Volver
              </button>
              <button type="submit" className="c-btn c-btn-turquesa !py-3">
                Activar mi membresía <Check size={15} />
              </button>
            </div>
          </form>
        )}

        {paso === 3 && socio && <Confirmacion socio={socio} alEntrar={() => alEntrar(socio.id)} />}
      </div>
    </Modal>
  );
}

function Resumen({ nivel, titulo, detalle }: { nivel: Nivel; titulo: string; detalle: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[var(--carbon)] p-4 text-white">
      <div>
        <p className="text-[0.8rem] font-bold">Membresía {nivel}</p>
        <p className="text-[0.74rem] text-white/65">
          {numero(planDeNivel(nivel).pts)} pts + {numero(PUNTOS_BIENVENIDA)} de bienvenida
        </p>
      </div>
      <div className="sm:text-right">
        <p className="text-[1.15rem] font-extrabold">{titulo}</p>
        <p className="text-[0.74rem] text-white/65">{detalle}</p>
      </div>
    </div>
  );
}

function Confirmacion({ socio, alEntrar }: { socio: Socio; alEntrar: () => void }) {
  const [segundos, setSegundos] = useState(SEGUNDOS_ANTES_DE_ENTRAR);
  const resumen = describirInscripcion(socio.nivel, socio.inscripcion!);
  const entrar = useRef(alEntrar);

  useEffect(() => {
    entrar.current = alEntrar;
  });

  useEffect(() => {
    if (segundos === 0) {
      entrar.current();
      return;
    }
    const espera = setTimeout(() => setSegundos(segundos - 1), 1000);
    return () => clearTimeout(espera);
  }, [segundos]);

  return (
    <div role="status" className="grid justify-items-center gap-3 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-[#dcfce7] text-[#166534]">
        <Check size={28} />
      </span>
      <h3 className="c-serif text-[1.6rem] leading-tight">Bienvenido a Coralis</h3>
      <p className="c-suave text-[0.88rem]">Su contrato quedó activo a nombre de {titularDe(socio).nombre}.</p>
      <p className="text-[2rem] font-extrabold leading-tight">#{socio.contrato}</p>
      <dl className="grid w-full gap-2 rounded-2xl bg-[var(--crema)] p-4 text-left text-[0.84rem]">
        {[
          ["Nivel", socio.nivel],
          ["Puntos en su billetera", numero(socio.movimientos.reduce((t, m) => t + m.puntos, 0))],
          ["Personas autorizadas", String(socio.grupo.length)],
          ["Inscripción", `${resumen.titulo} · ${resumen.detalle}`],
        ].map(([etiqueta, valor]) => (
          <div key={etiqueta} className="flex justify-between gap-4">
            <dt className="c-suave shrink-0">{etiqueta}</dt>
            <dd className="text-right font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="c-suave text-[0.8rem]">
        El enlace de cobro seguro se envía a {socio.correo}. Entrando a su portal en {segundos} s.
      </p>
      <button type="button" className="c-btn c-btn-turquesa w-full !py-3" onClick={alEntrar}>
        Ir a mi portal ahora <ArrowRight size={15} />
      </button>
    </div>
  );
}
