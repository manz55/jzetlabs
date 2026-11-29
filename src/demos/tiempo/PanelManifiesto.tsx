import { BadgeCheck, QrCode, Users } from "lucide-react";
import { Modal } from "@/components/Modal";
import { HOY, RESORTS, type Estadia, type EstadoEstadia, type ResortId } from "./datos";
import {
  composicion,
  destinoConectado,
  documentoCompleto,
  edadesDe,
  enMoneda,
  estadosPermitidos,
  llegaEstaSemana,
  pagoPendienteDe,
  plural,
  resortDe,
  socioDe,
  tiempoRestante,
  ventanaDe,
  type Accion,
  type Club,
} from "./club";
import { CabezaModal, InsigniaEstadia, Pildoras } from "./piezas";

export type FiltroSede = "todas" | ResortId;
export type FiltroEstadia = "todas" | "hoy" | "semana" | "resort" | "transito" | "invitados" | "salidas";

const CUMPLE: Record<FiltroEstadia, (e: Estadia) => boolean> = {
  todas: () => true,
  hoy: (e) => e.estado === "confirmada" && e.entrada === HOY,
  semana: llegaEstaSemana,
  resort: (e) => e.estado === "checkin",
  transito: (e) => e.estado === "transito",
  invitados: (e) => Boolean(e.esInvitado),
  salidas: (e) => e.estado === "checkout",
};

const FILTROS: [FiltroEstadia, string][] = [
  ["todas", "Todas"],
  ["hoy", "Llegan hoy"],
  ["semana", "Próximos 7 días"],
  ["resort", "En resort"],
  ["transito", "En tránsito"],
  ["invitados", "Invitados"],
  ["salidas", "Check-out"],
];

const ORDEN: Record<EstadoEstadia, number> = { transito: 0, checkin: 1, confirmada: 2, checkout: 3 };

const OPCIONES_ESTADO: [EstadoEstadia, string][] = [
  ["confirmada", "Confirmada"],
  ["checkin", "En resort (Check-in)"],
  ["transito", "En tránsito inter-sede"],
  ["checkout", "Check-out"],
];

export default function PanelManifiesto({
  club,
  despachar,
  avisar,
  sede,
  onSede,
  filtro,
  onFiltro,
  onFicha,
}: {
  club: Club;
  despachar: (accion: Accion) => void;
  avisar: (mensaje: string) => void;
  sede: FiltroSede;
  onSede: (s: FiltroSede) => void;
  filtro: FiltroEstadia;
  onFiltro: (f: FiltroEstadia) => void;
  onFicha: (estadiaId: string) => void;
}) {
  const deLaSede = club.estadias.filter((e) => sede === "todas" || e.resortId === sede);
  const visibles = deLaSede
    .filter(CUMPLE[filtro])
    .sort((a, b) => ORDEN[a.estado] - ORDEN[b.estado] || a.entrada.localeCompare(b.entrada));
  const huespedes = visibles.reduce((total, e) => total + e.huespedes.length, 0);

  return (
    <>
      <div className="grid gap-3 border-b border-[var(--linea)] px-4 py-3 sm:px-5">
        <Pildoras
          etiqueta="Filtrar por sede"
          activa={sede}
          onElegir={onSede}
          opciones={[
            { id: "todas" as FiltroSede, texto: "Todas las sedes" },
            ...RESORTS.map((r) => ({ id: r.id as FiltroSede, texto: `${r.nombreCorto} ${r.codigo}` })),
          ]}
        />
        <div className="border-t border-[var(--linea)] pt-3">
          <Pildoras
            etiqueta="Filtrar por estado"
            activa={filtro}
            onElegir={onFiltro}
            opciones={FILTROS.map(([id, texto]) => ({ id, texto: `${texto} (${deLaSede.filter(CUMPLE[id]).length})` }))}
          />
        </div>
      </div>
      <p role="status" className="c-suave border-b border-[var(--linea)] bg-[var(--arena)] px-4 py-2 text-[0.78rem] font-bold sm:px-5">
        {plural(visibles.length, "reserva")} · {plural(huespedes, "huésped", "huéspedes")}
      </p>
      {visibles.length === 0 ? (
        <p className="c-suave p-8 text-center text-[0.88rem]">No hay reservas con estos filtros.</p>
      ) : (
        <ul className="divide-y divide-[var(--linea)]">
          {visibles.map((e) => (
            <Fila
              key={e.id}
              club={club}
              estadia={e}
              onFicha={() => onFicha(e.id)}
              onEstado={(estado) => {
                despachar({ tipo: "cambiarEstado", estadiaId: e.id, estado });
                const destino = destinoConectado(club, e);
                const mensajes: Record<EstadoEstadia, string> = {
                  confirmada: "Reserva devuelta a Confirmada.",
                  checkin: `Check-in registrado en ${e.villa}.`,
                  transito: `${e.villa} registró salida. Aviso enviado a ${destino ? resortDe(destino.resortId).nombreCorto : "la sede destino"}.`,
                  checkout: `Check-out registrado. ${e.villa} quedó libre.`,
                };
                avisar(mensajes[estado]);
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function Fila({
  club,
  estadia,
  onEstado,
  onFicha,
}: {
  club: Club;
  estadia: Estadia;
  onEstado: (estado: EstadoEstadia) => void;
  onFicha: () => void;
}) {
  const socio = socioDe(club, estadia.socioId);
  const resort = resortDe(estadia.resortId);
  const responsable = estadia.huespedes[0];
  const permitidos = estadosPermitidos(club, estadia);
  const ventana = ventanaDe(estadia);
  const porPagar = pagoPendienteDe(club, estadia.id);

  return (
    <li className="grid gap-4 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_14rem]">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-1.5">
          <span className="c-suave text-[0.72rem] font-bold">{estadia.id}</span>
          {estadia.esInvitado && <span className="c-insignia c-ambar">Invitado</span>}
          <InsigniaEstadia estado={estadia.estado} />
        </p>
        <p className="mt-1 text-[0.95rem] font-bold">{responsable.nombre}</p>
        <p className="c-suave text-[0.76rem] font-semibold">
          {socio.familia} · #{socio.contrato}
        </p>
        <p className="mt-2 flex items-start gap-1.5 text-[0.8rem] font-bold">
          <Users size={14} className="mt-0.5 shrink-0 text-[var(--turquesa)]" />
          {composicion(estadia.huespedes)}
        </p>
        <p className="c-suave text-[0.76rem]">Edades: {edadesDe(estadia.huespedes)}</p>
        <p className="mt-1 flex items-start gap-1.5 text-[0.76rem] font-semibold">
          <BadgeCheck size={14} className="mt-0.5 shrink-0 text-[#166534]" />
          {documentoCompleto(responsable)} · verificado
        </p>
      </div>
      <div className="min-w-0">
        <p className="text-[0.84rem] font-bold">{estadia.villa}</p>
        <p className="c-suave text-[0.74rem]">
          {resort.nombreCorto}, {resort.pais}
        </p>
        <dl className="mt-2 grid gap-1 text-[0.78rem]">
          <div className="flex gap-2">
            <dt className="c-suave w-16 shrink-0">Check-in</dt>
            <dd className="font-semibold">{ventana.llegada}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="c-suave w-16 shrink-0">Regreso</dt>
            <dd className="font-semibold">{ventana.regreso}</dd>
          </div>
        </dl>
        <p className="mt-2 text-[0.8rem] font-extrabold text-[var(--turquesa)]">{tiempoRestante(club, estadia)}</p>
        {estadia.traslado && <p className="c-suave text-[0.72rem]">{estadia.traslado}</p>}
        {porPagar && <span className="c-insignia c-ambar mt-1">Cobrar en sala {enMoneda(porPagar, porPagar.moneda)}</span>}
      </div>
      <div className="grid content-start gap-2 md:col-span-2 md:grid-cols-2 xl:col-span-1 xl:grid-cols-1">
        <select
          className="c-campo !text-[0.8rem]"
          aria-label={`Estado de la reserva ${estadia.id}`}
          value={estadia.estado}
          disabled={permitidos.length === 1}
          onChange={(e) => onEstado(e.target.value as EstadoEstadia)}
        >
          {OPCIONES_ESTADO.map(([estado, texto]) => (
            <option key={estado} value={estado} disabled={!permitidos.includes(estado)}>
              {texto}
            </option>
          ))}
        </select>
        <button type="button" className="c-btn c-btn-borde" onClick={onFicha}>
          Ver ficha completa de huéspedes
        </button>
      </div>
    </li>
  );
}

export function FichaHuespedes({
  club,
  estadiaId,
  onPase,
  alCerrar,
}: {
  club: Club;
  estadiaId: string;
  onPase: () => void;
  alCerrar: () => void;
}) {
  const estadia = club.estadias.find((e) => e.id === estadiaId)!;
  const socio = socioDe(club, estadia.socioId);
  const resort = resortDe(estadia.resortId);
  const ventana = ventanaDe(estadia);

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Ficha completa de huéspedes" ancho="sm:w-[min(36rem,94vw)]">
      <div className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="Ficha completa de huéspedes" detalle={`${estadia.id} · ${estadia.villa} · ${resort.nombre}`} />
        <div className="rounded-2xl bg-[var(--crema)] p-4 text-[0.82rem]">
          <p className="font-bold">
            {socio.familia} · #{socio.contrato} · {socio.nivel}
          </p>
          <p className="c-suave">
            {socio.telefono} · {socio.correo}
          </p>
          <p className="mt-2 font-semibold">
            Check-in {ventana.llegada} · Regreso {ventana.regreso}
          </p>
          <p className="font-bold text-[var(--turquesa)]">{tiempoRestante(club, estadia)}</p>
        </div>
        <p className="text-[0.86rem] font-bold">{composicion(estadia.huespedes)}</p>
        <ol className="divide-y divide-[var(--linea)] rounded-2xl border border-[var(--linea)]">
          {estadia.huespedes.map((p, i) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[0.88rem] font-bold">
                  {i + 1}. {p.nombre}
                </p>
                <p className="c-suave text-[0.76rem]">
                  {estadia.esInvitado ? "Invitado autorizado" : p.parentesco} · {p.edad} años ·{" "}
                  {p.edad >= 18 ? "Adulto" : "Menor"}
                </p>
              </div>
              <p className="flex items-center gap-1.5 text-[0.8rem] font-bold">
                <BadgeCheck size={15} className="text-[#166534]" />
                {documentoCompleto(p)}
              </p>
            </li>
          ))}
        </ol>
        <button type="button" className="c-btn c-btn-carbon" onClick={onPase}>
          <QrCode size={15} /> Abrir pase de acceso
        </button>
      </div>
    </Modal>
  );
}
