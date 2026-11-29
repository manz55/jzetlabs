import { useState, type FormEvent } from "react";
import { CalendarRange, ChevronsUp, Send, Ship, UserPlus } from "lucide-react";
import { Modal } from "@/components/Modal";
import { HOY, PARENTESCOS, ULTIMA_FECHA_RESERVABLE, type DatosSolicitud, type Estadia, type Socio } from "./datos";
import {
  diferenciaDeFechas,
  diasEntre,
  errorDeFechas,
  numero,
  plural,
  problemaDe,
  puntosDe,
  rangoFechas,
  resortDe,
  sumarDias,
  villasParaUpgrade,
  type Club,
} from "./club";
import { Campo } from "./formulario";
import { CabezaModal } from "./piezas";
import { errorDeDocumento, errorDeEdad, errorDeNombre } from "./validaciones";

type Gestion = "fecha" | "upgrade" | "huesped" | "transporte";

const GESTIONES: { id: Gestion; texto: string; icono: typeof Ship }[] = [
  { id: "fecha", texto: "Cambiar fechas de viaje", icono: CalendarRange },
  { id: "upgrade", texto: "Solicitar upgrade de villa", icono: ChevronsUp },
  { id: "huesped", texto: "Agregar huésped adicional", icono: UserPlus },
  { id: "transporte", texto: "Coordinar transporte aeropuerto o lancha", icono: Ship },
];

const HORAS_TRASLADO = ["08:00", "11:00", "14:00", "17:00"];
const OTRA_PERSONA = "otra";

export default function ModalGestion({
  club,
  socio,
  estadia,
  alEnviar,
  alRecargar,
  alCerrar,
}: {
  club: Club;
  socio: Socio;
  estadia: Estadia;
  alEnviar: (datos: DatosSolicitud) => void;
  alRecargar: () => void;
  alCerrar: () => void;
}) {
  const resort = resortDe(estadia.resortId);
  const noches = diasEntre(estadia.entrada, estadia.salida);
  const opciones = villasParaUpgrade(club, estadia);
  const disponiblesParaViajar = socio.grupo.filter((p) => !estadia.huespedes.some((h) => h.id === p.id));
  const { disponibles } = puntosDe(club, socio);

  const [gestion, setGestion] = useState<Gestion>("fecha");
  const [entrada, setEntrada] = useState(() => sumarDias(estadia.entrada, 7));
  const [salida, setSalida] = useState(() => sumarDias(estadia.salida, 7));
  const [villa, setVilla] = useState(opciones[0]?.villa.nombre ?? "");
  const [quien, setQuien] = useState(disponiblesParaViajar[0]?.id ?? OTRA_PERSONA);
  const [nuevo, setNuevo] = useState({ nombre: "", parentesco: PARENTESCOS.at(-1)!, edad: "", documento: "" });
  const [servicio, setServicio] = useState(resort.traslados[0]);
  const [hora, setHora] = useState(HORAS_TRASLADO[2]);

  const pendiente = club.solicitudes.some(
    (s) => s.tipo === gestion && "estadiaId" in s && s.estadiaId === estadia.id && s.estado === "pendiente",
  );
  const miembro = disponiblesParaViajar.find((p) => p.id === quien);
  const nuevoCompleto = !errorDeNombre(nuevo.nombre) && !errorDeEdad(nuevo.edad) && !errorDeDocumento(nuevo.documento);

  function datos(): DatosSolicitud | null {
    const estadiaId = estadia.id;
    switch (gestion) {
      case "fecha":
        return errorDeFechas(entrada, salida) ? null : { tipo: "fecha", estadiaId, entrada, salida };
      case "upgrade":
        return villa ? { tipo: "upgrade", estadiaId, villa } : null;
      case "huesped": {
        if (miembro) return { tipo: "huesped", estadiaId, persona: miembro };
        if (!nuevoCompleto) return null;
        const persona = {
          id: `${estadiaId}-extra-${estadia.huespedes.length + 1}`,
          nombre: nuevo.nombre.trim(),
          parentesco: nuevo.parentesco,
          edad: Number(nuevo.edad),
          documento: nuevo.documento.trim(),
        };
        return { tipo: "huesped", estadiaId, persona };
      }
      case "transporte":
        return { tipo: "transporte", estadiaId, servicio, hora };
    }
  }

  const solicitud = datos();
  const problema = pendiente
    ? "Ya tiene una solicitud de este tipo en revisión."
    : gestion === "fecha"
      ? (errorDeFechas(entrada, salida) ?? (solicitud && problemaDe(club, socio.id, solicitud)))
      : gestion === "upgrade" && opciones.length === 0
        ? "No hay una villa superior libre en este resort para sus fechas."
        : solicitud && problemaDe(club, socio.id, solicitud);
  const diferencia = errorDeFechas(entrada, salida) ? 0 : diferenciaDeFechas(estadia, entrada, salida);
  const costoElegido = opciones.find((o) => o.villa.nombre === villa)?.costo ?? 0;
  const faltanPuntos =
    (gestion === "fecha" && diferencia > disponibles) || (gestion === "upgrade" && costoElegido > disponibles);

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (solicitud && !problema) alEnviar(solicitud);
  }

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Gestionar mi reserva" ancho="sm:w-[min(36rem,94vw)]">
      <form noValidate onSubmit={enviar} className="grid gap-4 p-5 pt-6 sm:p-6">
        <CabezaModal
          titulo="Gestionar mi reserva"
          detalle={`${estadia.villa} · ${resort.nombre} · ${rangoFechas(estadia.entrada, estadia.salida)}`}
        />
        <div role="group" aria-label="Tipo de gestión" className="grid grid-cols-2 gap-2">
          {GESTIONES.map(({ id, texto, icono: Icono }) => (
            <button key={id} type="button" className="c-gestion" aria-pressed={gestion === id} onClick={() => setGestion(id)}>
              <Icono size={20} className="shrink-0" />
              {texto}
            </button>
          ))}
        </div>

        {gestion === "fecha" && (
          <>
            <p className="rounded-xl bg-[var(--crema)] p-3 text-[0.82rem] font-semibold">
              Fechas actuales: {rangoFechas(estadia.entrada, estadia.salida)} ({plural(noches, "noche")})
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Campo etiqueta="Nueva entrada">
                <input
                  type="date"
                  className="c-campo"
                  min={sumarDias(HOY, 1)}
                  max={ULTIMA_FECHA_RESERVABLE}
                  value={entrada}
                  onChange={(e) => {
                    const nueva = e.target.value;
                    setEntrada(nueva);
                    if (nueva && salida <= nueva) setSalida(sumarDias(nueva, noches));
                  }}
                />
              </Campo>
              <Campo etiqueta="Nueva salida">
                <input
                  type="date"
                  className="c-campo"
                  min={entrada ? sumarDias(entrada, 1) : sumarDias(HOY, 2)}
                  max={ULTIMA_FECHA_RESERVABLE}
                  value={salida}
                  onChange={(e) => setSalida(e.target.value)}
                />
              </Campo>
            </div>
            {!problema && (
              <p className="text-[0.84rem] font-bold">
                {diferencia > 0
                  ? `Diferencia de tarifa: ${numero(diferencia)} pts que se descuentan al aprobarse.`
                  : diferencia < 0
                    ? `Se devuelven ${numero(-diferencia)} pts a su billetera al aprobarse.`
                    : "Sin diferencia de puntos."}
              </p>
            )}
          </>
        )}

        {gestion === "upgrade" && opciones.length > 0 && (
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-[0.82rem] font-bold">Villas disponibles para sus fechas</legend>
            {opciones.map(({ villa: opcion, costo }) => (
              <label key={opcion.nombre} className="c-viajero">
                <input type="radio" name="villa" checked={villa === opcion.nombre} onChange={() => setVilla(opcion.nombre)} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9rem] font-bold">{opcion.nombre}</span>
                  <span className="c-suave block text-[0.74rem]">
                    {opcion.premium ? "Villa premium" : "Villa más amplia"} · hasta {opcion.huespedes} huéspedes
                  </span>
                </span>
                <b className="shrink-0 text-[0.86rem]">+{numero(costo)} pts</b>
              </label>
            ))}
          </fieldset>
        )}

        {gestion === "huesped" && (
          <>
            <Campo etiqueta="¿Quién se suma al viaje?">
              <select className="c-campo" value={miembro ? quien : OTRA_PERSONA} onChange={(e) => setQuien(e.target.value)}>
                {disponiblesParaViajar.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} · {p.parentesco} · {p.edad} años
                  </option>
                ))}
                <option value={OTRA_PERSONA}>Otra persona</option>
              </select>
            </Campo>
            {!miembro && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Campo etiqueta="Nombre completo">
                  <input className="c-campo" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
                </Campo>
                <Campo etiqueta="Parentesco">
                  <select className="c-campo" value={nuevo.parentesco} onChange={(e) => setNuevo({ ...nuevo, parentesco: e.target.value })}>
                    {PARENTESCOS.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </Campo>
                <Campo etiqueta="Edad">
                  <input
                    className="c-campo"
                    inputMode="numeric"
                    value={nuevo.edad}
                    onChange={(e) => setNuevo({ ...nuevo, edad: e.target.value })}
                  />
                </Campo>
                <Campo etiqueta="DPI, CUI o pasaporte">
                  <input className="c-campo" value={nuevo.documento} onChange={(e) => setNuevo({ ...nuevo, documento: e.target.value })} />
                </Campo>
              </div>
            )}
          </>
        )}

        {gestion === "transporte" && (
          <>
            {estadia.traslado && (
              <p className="rounded-xl bg-[var(--crema)] p-3 text-[0.82rem] font-semibold">Transporte actual: {estadia.traslado}</p>
            )}
            <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
              <Campo etiqueta="Servicio">
                <select className="c-campo" value={servicio} onChange={(e) => setServicio(e.target.value)}>
                  {resort.traslados.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Campo>
              <Campo etiqueta="Hora">
                <select className="c-campo" value={hora} onChange={(e) => setHora(e.target.value)}>
                  {HORAS_TRASLADO.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </select>
              </Campo>
            </div>
          </>
        )}

        {problema && (
          <p role="status" className="rounded-xl bg-[#fef2f2] p-3 text-[0.84rem] font-bold text-[#991b1b]">
            {problema}
          </p>
        )}
        {faltanPuntos && (
          <button type="button" className="c-btn c-btn-borde" onClick={alRecargar}>
            Comprar más puntos
          </button>
        )}
        <p className="c-suave text-[0.8rem]">Su reserva queda igual hasta que el Club apruebe la solicitud.</p>
        <button type="submit" className="c-btn c-btn-turquesa !py-3" disabled={!solicitud || Boolean(problema)}>
          <Send size={15} /> Enviar solicitud al Club
        </button>
      </form>
    </Modal>
  );
}
