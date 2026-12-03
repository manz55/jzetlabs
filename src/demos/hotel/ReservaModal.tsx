import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import { Modal } from "@/components/Modal";
import { cuenta, dolares, entradaTexto, quetzales, quetzalesExactos, salidaTexto, textoHuespedes, textoNoches } from "./cuentas";
import { EXTRAS, FORMAS_DE_PAGO, TIPOS, tipoDe, tipoDeCuarto, type ExtraId, type Reserva, type TipoId } from "./datos";
import { cuartosLibres, type Controles } from "./estado";
import type { Busqueda } from "./Portada";

const PASOS = ["Habitación", "Extras", "Sus datos"];

const VACIOS = { nombre: "", correo: "", telefono: "", pago: FORMAS_DE_PAGO[0] };
type Campo = "nombre" | "correo" | "telefono";

function revisar(d: typeof VACIOS) {
  const errores: Partial<Record<Campo, string>> = {};
  if (d.nombre.trim().split(/\s+/).length < 2) errores.nombre = "Escriba su nombre y apellido.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.correo.trim())) errores.correo = "Revise su correo.";
  const cifras = d.telefono.replace(/\D/g, "").length;
  if (cifras < 8 || cifras > 15) errores.telefono = "Escriba 8 dígitos, o su número con código de país.";
  return errores;
}

type Props = { controles: Controles; busqueda: Busqueda; tipoInicial: TipoId; alCerrar: () => void; alVerEstadia: () => void };

export default function ReservaModal({ controles, busqueda, tipoInicial, alCerrar, alVerEstadia }: Props) {
  const { entrada, salida, huespedes } = busqueda;
  const [paso, setPaso] = useState(0);
  const [tipo, setTipo] = useState(tipoInicial);
  const [extras, setExtras] = useState<ExtraId[]>([]);
  const [datos, setDatos] = useState(VACIOS);
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [aviso, setAviso] = useState("");
  const [hecha, setHecha] = useState<Reserva | null>(null);
  const [copiado, setCopiado] = useState(false);
  const inicio = useRef<HTMLDivElement>(null);
  const c = cuenta(tipoDe(tipo), entrada, salida, huespedes, extras);

  useEffect(() => {
    inicio.current?.closest(".modal-caja")?.scrollTo({ top: 0 });
  }, [paso, hecha]);

  const alternar = (id: ExtraId) => setExtras((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (paso < 2) {
      setPaso(paso + 1);
      return;
    }
    const faltan = revisar(datos);
    setErrores(faltan);
    const primero = Object.keys(faltan)[0];
    if (primero) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${primero}"]`)?.focus();
      return;
    }
    const reserva = controles.reservar({ tipo, entrada, salida, huespedes, extras, ...datos, nombre: datos.nombre.trim() });
    if (!reserva) {
      setAviso("Alguien acaba de tomar la última habitación de ese tipo. Elija otra.");
      setPaso(0);
      return;
    }
    setHecha(reserva);
  };

  const copiar = (codigo: string) => {
    navigator.clipboard?.writeText(codigo).then(() => setCopiado(true), () => setCopiado(false));
  };

  const campo = (nombre: Campo, etiqueta: string, tipoCampo: string, completar: string) => (
    <label className="ca-campo">
      {etiqueta}
      <input
        name={nombre}
        type={tipoCampo}
        autoComplete={completar}
        value={datos[nombre]}
        aria-invalid={Boolean(errores[nombre])}
        onChange={(e) => setDatos({ ...datos, [nombre]: e.target.value })}
      />
      {errores[nombre] && <span className="ca-alerta text-[0.85rem]">{errores[nombre]}</span>}
    </label>
  );

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Reserva directa" ancho="sm:w-[min(42rem,94vw)]">
      <div ref={inicio} className="p-6 sm:p-8">
        {hecha ? (
          <div className="text-center">
            <CheckCircle2 size={44} aria-hidden className="ca-bien mx-auto" />
            <h2 className="ca-h2-chico mt-4">Su reserva quedó registrada</h2>
            <p className="ca-suave mt-2">Recepción la confirma en breve. Guarde este código para entrar a Mi Estadía.</p>
            <p className="ca-codigo mt-5 tabular-nums">{hecha.codigo}</p>
            <button type="button" className="ca-enlace mx-auto mt-2 gap-2" onClick={() => copiar(hecha.codigo)}>
              <Copy size={16} aria-hidden /> {copiado ? "Código copiado" : "Copiar código"}
            </button>
            <dl className="ca-resumen mt-5 text-left tabular-nums">
              <div>
                <dt>Habitación</dt>
                <dd>
                  {tipoDeCuarto(hecha.cuarto).nombre}, número {hecha.cuarto}
                </dd>
              </div>
              <div>
                <dt>Entrada</dt>
                <dd>{entradaTexto(hecha.entrada)}</dd>
              </div>
              <div>
                <dt>Salida</dt>
                <dd>{salidaTexto(hecha.salida)}</dd>
              </div>
              <div>
                <dt>Total con impuestos</dt>
                <dd>
                  {quetzalesExactos(c.total)} o {dolares(c.total)}
                </dd>
              </div>
              <div>
                <dt>Pago</dt>
                <dd>{hecha.pago}</dd>
              </div>
            </dl>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" className="ca-boton ca-boton-grande" onClick={alVerEstadia}>
                Ir a Mi Estadía
              </button>
              <button type="button" className="ca-boton ca-boton-linea ca-boton-grande" onClick={alCerrar}>
                Seguir en la portada
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate>
            <h2 className="ca-h2-chico pr-10">Reserva directa</h2>
            <p className="ca-suave mt-1 text-[0.9rem] tabular-nums">
              {textoNoches(c.noches)}, {textoHuespedes(huespedes)}. Entrada {entradaTexto(entrada)}.
            </p>
            <ol className="ca-pasos mt-5">
              {PASOS.map((p, i) => (
                <li key={p} aria-current={i === paso ? "step" : undefined} data-hecho={i < paso}>
                  <span className="tabular-nums">{i + 1}</span> {p}
                </li>
              ))}
            </ol>
            {aviso && (
              <p role="alert" className="ca-alerta mt-4 font-semibold">
                {aviso}
              </p>
            )}

            {paso === 0 && (
              <fieldset className="mt-5 grid gap-3">
                <legend className="sr-only">Elija su habitación</legend>
                {TIPOS.filter((t) => t.personas >= huespedes).map((t) => {
                  const libres = cuartosLibres(controles.hotel, t.id, entrada, salida).length;
                  return (
                    <label key={t.id} className="ca-opcion">
                      <input type="radio" name="tipo" checked={tipo === t.id} disabled={libres === 0} onChange={() => setTipo(t.id)} />
                      <img src={t.foto} alt="" width={96} height={72} className="hidden h-[4.5rem] w-24 shrink-0 rounded-lg object-cover sm:block" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{t.nombre}</span>
                        <span className="ca-suave block text-[0.85rem] tabular-nums">{libres === 0 ? "Agotada" : `${libres} ${libres === 1 ? "disponible" : "disponibles"}`}</span>
                      </span>
                      <span className="text-right tabular-nums">
                        <span className="block font-bold">{quetzales(t.tarifa)}</span>
                        <span className="ca-suave block text-[0.85rem]">{dolares(t.tarifa)}</span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
            )}

            {paso === 1 && (
              <fieldset className="mt-5 grid gap-3">
                <legend className="sr-only">Extras opcionales</legend>
                {EXTRAS.map((x) => (
                  <label key={x.id} className="ca-opcion">
                    <input type="checkbox" checked={extras.includes(x.id)} onChange={() => alternar(x.id)} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{x.nombre}</span>
                      <span className="ca-suave block text-[0.85rem]">{x.detalle}</span>
                    </span>
                    <span className="max-w-[7.5rem] text-right tabular-nums">
                      <span className="block font-bold">{quetzales(x.precio)}</span>
                      <span className="ca-suave block text-[0.8rem]">{x.unidad}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            )}

            {paso === 2 && (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {campo("nombre", "Nombre y apellido", "text", "name")}
                {campo("telefono", "Teléfono", "tel", "tel")}
                {campo("correo", "Correo", "email", "email")}
                <label className="ca-campo">
                  Forma de pago
                  <select value={datos.pago} onChange={(e) => setDatos({ ...datos, pago: e.target.value })}>
                    {FORMAS_DE_PAGO.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            <dl className="ca-resumen mt-6 tabular-nums">
              <div>
                <dt>
                  {tipoDe(tipo).nombre}, {textoNoches(c.noches)}
                </dt>
                <dd>{quetzalesExactos(c.hospedaje)}</dd>
              </div>
              {c.extras.map((x) => (
                <div key={x.id}>
                  <dt>{x.nombre}</dt>
                  <dd>{quetzalesExactos(x.importe)}</dd>
                </div>
              ))}
              <div>
                <dt>IVA 12% e INGUAT 10% sobre hospedaje</dt>
                <dd>{quetzalesExactos(c.iva + c.inguat)}</dd>
              </div>
              <div className="ca-total">
                <dt>Total</dt>
                <dd>
                  {quetzalesExactos(c.total)}
                  <span className="ca-suave block text-[0.85rem] font-medium">{dolares(c.total)}</span>
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              {paso > 0 ? (
                <button type="button" className="ca-boton ca-boton-linea ca-boton-grande" onClick={() => setPaso(paso - 1)}>
                  Regresar
                </button>
              ) : (
                <span />
              )}
              <button key={paso === 2 ? "confirmar" : "continuar"} type="submit" className="ca-boton ca-boton-grande" disabled={cuartosLibres(controles.hotel, tipo, entrada, salida).length === 0}>
                {paso === 2 ? "Confirmar reserva" : "Continuar"}
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
