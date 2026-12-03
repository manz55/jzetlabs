import { useState, type FormEvent } from "react";
import { Package } from "lucide-react";
import { Contador } from "../comun";
import { cuposLibres, diaMes, diaSemana, diasHabiles, fechaTaller, horaFecha, horaOcupada, horasLibres, kitsDisponibles, quetzales, type Oficina, type Orden, type Pago } from "./agenda";
import Comprobante from "./Comprobante";
import { DEPARTAMENTOS, HORAS, OFERTAS, oferta, type Modalidad, type OfertaId } from "./datos";
import type { Pedido } from "./estado";

type Props = {
  oficina: Oficina;
  elegida: OfertaId;
  alElegir: (id: OfertaId) => void;
  alOrdenar: (p: Pedido) => Orden | null;
  alVerOficina: () => void;
};

const PAGOS: [Pago, string][] = [
  ["Transferencia BI", "Transferencia, Banco Industrial"],
  ["Transferencia BAC", "Transferencia, BAC"],
  ["VisaCuotas 3", "VisaCuotas, 3 cuotas"],
  ["VisaCuotas 6", "VisaCuotas, 6 cuotas"],
];

const VACIO = { nombre: "", empresa: "", whatsapp: "", nit: "", direccion: "" };

export default function Tienda({ oficina, elegida, alElegir, alOrdenar, alVerOficina }: Props) {
  const actual = oferta(elegida);
  const comprando = actual.tipo === "kit";
  const dias = diasHabiles(oficina.sembrada, 12);
  const taller = fechaTaller(oficina);
  const kits = kitsDisponibles(oficina);
  const cupos = cuposLibres(oficina);

  const [datos, setDatos] = useState(VACIO);
  const [dia, setDia] = useState("");
  const [horaElegida, setHora] = useState("");
  const [modalidad, setModalidad] = useState<Modalidad>("Presencial en zona 10");
  const [consumidorFinal, setConsumidorFinal] = useState(true);
  const [departamento, setDepartamento] = useState(DEPARTAMENTOS[0]);
  const [pago, setPago] = useState<Pago>("Transferencia BI");
  const [unidades, setUnidades] = useState(1);
  const [error, setError] = useState("");
  const [emitido, setEmitido] = useState<string | null>(null);

  const comprobante = oficina.ordenes.find((o) => o.codigo === emitido);
  const fecha = actual.tipo === "taller" ? taller.fecha : comprando ? null : dias.includes(dia) && horasLibres(oficina, dia).length ? dia : (dias.find((d) => horasLibres(oficina, d).length) ?? null);
  const hora = actual.tipo === "taller" ? taller.hora : fecha && horasLibres(oficina, fecha).includes(horaElegida) ? horaElegida : null;
  const cantidad = comprando ? Math.min(unidades, Math.max(1, kits)) : 1;
  const agotado = (comprando && !kits) || (actual.tipo === "taller" && !cupos) || (actual.tipo === "sesion" && !fecha);
  const importe = actual.precio * cantidad;
  const cuotas = pago.startsWith("VisaCuotas") ? Number(pago.slice(-1)) : 0;

  const campo = (clave: keyof typeof VACIO) => ({
    value: datos[clave],
    onChange: (e: { target: { value: string } }) => {
      setDatos((d) => ({ ...d, [clave]: e.target.value }));
      setError("");
    },
  });

  if (comprobante)
    return (
      <Comprobante
        orden={comprobante}
        alVerOficina={alVerOficina}
        alSeguir={() => {
          setEmitido(null);
          setDatos(VACIO);
          setHora("");
          setUnidades(1);
          setConsumidorFinal(true);
        }}
      />
    );

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const digitos = datos.whatsapp.replace(/\D/g, "").replace(/^502(?=\d{8}$)/, "");
    const nit = datos.nit.trim().toUpperCase();
    if (!comprando && !hora) return setError("Elija un horario.");
    if (datos.nombre.trim().split(/\s+/).length < 2) return setError("Escriba su nombre y apellido.");
    if (!datos.empresa.trim()) return setError("Escriba el nombre de su empresa.");
    if (digitos.length !== 8) return setError("El WhatsApp debe tener 8 dígitos.");
    if (!consumidorFinal && !/^\d{5,12}-?[\dK]$/.test(nit)) return setError("Revise el NIT o elija consumidor final.");
    if (comprando && datos.direccion.trim().length < 8) return setError("Escriba la dirección de entrega.");
    const orden = alOrdenar({
      ofertaId: elegida,
      cantidad,
      fecha,
      hora,
      modalidad: actual.tipo === "sesion" ? modalidad : null,
      envio: comprando ? `${datos.direccion.trim()}, ${departamento}` : null,
      nombre: datos.nombre.trim(),
      empresa: datos.empresa.trim(),
      whatsapp: `${digitos.slice(0, 4)} ${digitos.slice(4)}`,
      nit: consumidorFinal ? "CF" : nit,
      pago,
    });
    if (!orden) return setError("Acaba de ocuparse. Revise la disponibilidad.");
    setError("");
    setEmitido(orden.codigo);
    window.scrollTo(0, 0);
  };

  return (
    <div className="cv-tienda">
      <header className="cv-tienda-cabecera">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-6 py-9">
          <div>
            <h1 className="cv-h2">Agenda y tienda</h1>
            <p className="mt-2">Reserve con Camila Villagrán o pida su kit a domicilio.</p>
          </div>
          <div className="cv-alternar" role="group" aria-label="Qué desea hacer">
            <button type="button" aria-pressed={!comprando} onClick={() => { if (comprando) alElegir("diagnostico"); setError(""); }}>Reservar sesión o cupo</button>
            <button type="button" aria-pressed={comprando} onClick={() => { alElegir("kit"); setError(""); }}>Comprar Kit Ejecutivo</button>
          </div>
        </div>
      </header>

      <form className="mx-auto grid max-w-6xl gap-6 px-6 py-8 xl:grid-cols-12" onSubmit={enviar} noValidate>
        <div className="grid min-w-0 content-start gap-6 xl:col-span-8">
          {comprando ? (
            <section className="cv-tarjeta cv-producto">
              <div className="cv-tapa" aria-hidden>
                <span>Dirigir sin apagar fuegos</span>
                <small>Camila Villagrán</small>
              </div>
              <div className="min-w-0">
                <h2>{actual.nombre}</h2>
                <p>{actual.paraQuien}</p>
                <p className={kits < 5 ? "cv-stock cv-stock-bajo" : "cv-stock"}><Package size={16} aria-hidden /> {kits ? `${kits} ${kits === 1 ? "kit disponible" : "kits disponibles"}` : "Agotado"}</p>
                {kits > 0 && (
                  <div className="mt-4 flex items-center gap-3">
                    <span className="text-sm font-semibold">Cantidad</span>
                    <Contador valor={cantidad} alCambiar={(v) => setUnidades(Math.max(1, Math.min(v, kits, 5)))} />
                  </div>
                )}
              </div>
            </section>
          ) : (
            <>
              <fieldset className="cv-tarjeta">
                <legend>Elija su espacio</legend>
                <div className="grid gap-3 md:grid-cols-3">
                  {OFERTAS.filter((o) => o.tipo !== "kit").map((o) => (
                    <button key={o.id} type="button" className="cv-opcion" aria-pressed={o.id === elegida} onClick={() => { alElegir(o.id); setError(""); }}>
                      <span>{o.corto}</span>
                      <small>{quetzales(o.precio)}</small>
                      <small>{o.tipo === "taller" ? (cupos ? `${cupos} cupos libres` : "Agotado") : o.formato}</small>
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="cv-tarjeta">
                <legend>{actual.tipo === "taller" ? "Fecha del taller" : "Fecha, horario y modalidad"}</legend>
                {actual.tipo === "taller" ? (
                  <p>{cupos ? `${diaSemana(taller.fecha)} ${horaFecha(taller.hora, taller.fecha)}, presencial en Hotel Westin Camino Real, zona 10.` : "Agotado"}</p>
                ) : fecha ? (
                  <>
                    <div className="cv-dias">
                      {dias.map((d) => (
                        <button key={d} type="button" className="cv-opcion cv-centro" aria-pressed={d === fecha} disabled={!horasLibres(oficina, d).length} onClick={() => { setDia(d); setHora(""); }}>
                          <small>{diaSemana(d)}</small>
                          <span>{diaMes(d)}</span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {HORAS.map((h) => {
                        const ocupada = horaOcupada(oficina, fecha, h);
                        return (
                          <button key={h} type="button" className="cv-opcion cv-centro cv-hora" aria-pressed={h === hora} disabled={ocupada} onClick={() => { setHora(h); setError(""); }}>
                            <span>{h}</span>
                            {ocupada && <small>Ocupado</small>}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {(["Presencial en zona 10", "Videollamada"] as Modalidad[]).map((m) => (
                        <button key={m} type="button" className="cv-opcion cv-centro" aria-pressed={m === modalidad} onClick={() => setModalidad(m)}><span>{m}</span></button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p>No quedan horarios en las próximas dos semanas.</p>
                )}
              </fieldset>
            </>
          )}

          <fieldset className="cv-tarjeta">
            <legend>{comprando ? "Datos de entrega y factura" : "Sus datos y factura"}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="cv-campo">Nombre y apellido<input {...campo("nombre")} autoComplete="name" /></label>
              <label className="cv-campo">Empresa<input {...campo("empresa")} autoComplete="organization" /></label>
              <label className="cv-campo">WhatsApp<input {...campo("whatsapp")} inputMode="tel" autoComplete="tel" placeholder="5555 5555" /></label>
              <label className="cv-campo">Factura
                <select value={consumidorFinal ? "CF" : "NIT"} onChange={(e) => { setConsumidorFinal(e.target.value === "CF"); setError(""); }}>
                  <option value="CF">Consumidor final (CF)</option>
                  <option value="NIT">Con NIT</option>
                </select>
              </label>
              {!consumidorFinal && <label className="cv-campo">NIT<input {...campo("nit")} /></label>}
              {comprando && (
                <>
                  <label className="cv-campo">Departamento
                    <select value={departamento} onChange={(e) => setDepartamento(e.target.value)}>
                      {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </label>
                  <label className="cv-campo sm:col-span-2">Dirección de entrega<input {...campo("direccion")} autoComplete="street-address" placeholder="Calle, número, zona y municipio" /></label>
                </>
              )}
              <label className="cv-campo">Método de pago
                <select value={pago} onChange={(e) => setPago(e.target.value as Pago)}>
                  {PAGOS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                </select>
              </label>
            </div>
          </fieldset>
        </div>

        <aside className="min-w-0 xl:col-span-4">
          <div className="cv-resumen">
            <h2>Su resumen</h2>
            <p>{actual.nombre}</p>
            <p className="cv-menor">{comprando ? `${cantidad} ${cantidad === 1 ? "unidad" : "unidades"}, envío a ${departamento}` : hora && fecha ? horaFecha(hora, fecha) : "Falta elegir horario"}</p>
            <strong className="cv-cifra">{quetzales(importe)}</strong>
            <p className="cv-menor">{cuotas ? `${cuotas} cuotas de ${quetzales(Math.round((importe / cuotas) * 100) / 100)} con link de Visanet por WhatsApp.` : "Los datos de la cuenta le llegan por WhatsApp."}</p>
            {error && <p className="cv-error" role="alert">{error}</p>}
            <button type="submit" className="cv-boton cv-boton-grande w-full" disabled={agotado}>{agotado ? "Agotado" : comprando ? "Confirmar pedido" : "Confirmar reserva"}</button>
          </div>
        </aside>
      </form>
    </div>
  );
}
