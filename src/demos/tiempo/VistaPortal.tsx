import { CalendarSearch, Gift, IdCard, Luggage, Plus } from "lucide-react";
import { type Busqueda, type ResortId, type Socio } from "./datos";
import { enMora, numero, puntosDe, titularDe, type Accion, type Club } from "./club";
import PortalCanje from "./PortalCanje";
import PortalCarne from "./PortalCarne";
import PortalExplorar from "./PortalExplorar";
import PortalViajes from "./PortalViajes";

export type PestanaPortal = "carne" | "explorar" | "canje" | "viajes";

export type PropsPortal = {
  club: Club;
  socio: Socio;
  despachar: (accion: Accion) => void;
  avisar: (mensaje: string) => void;
  onRecargar: () => void;
};

const PESTANAS: { id: PestanaPortal; texto: string; icono: typeof IdCard }[] = [
  { id: "carne", texto: "Mi Carné y Familia", icono: IdCard },
  { id: "explorar", texto: "Explorar Fechas y Destinos", icono: CalendarSearch },
  { id: "canje", texto: "Canje y Alianzas", icono: Gift },
  { id: "viajes", texto: "Mis Viajes y Pagos", icono: Luggage },
];

export default function VistaPortal({
  pestana,
  onPestana,
  busqueda,
  onBusqueda,
  onElegirSocio,
  onReservar,
  ...props
}: PropsPortal & {
  pestana: PestanaPortal;
  onPestana: (p: PestanaPortal) => void;
  busqueda: Busqueda;
  onBusqueda: (b: Busqueda) => void;
  onElegirSocio: (id: string) => void;
  onReservar: (resortId: ResortId) => void;
}) {
  const { club, socio } = props;
  const mora = enMora(socio);
  const nombre = titularDe(socio).nombre.split(" ")[0];

  return (
    <main className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="c-serif text-[1.9rem] leading-tight sm:text-[2.4rem]">Hola, {nombre}</h1>
          <p className="c-suave text-[0.86rem] font-semibold">
            {socio.familia} · Contrato #{socio.contrato} · Nivel {socio.nivel}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={`c-insignia ${mora ? "c-rojo" : "c-verde"}`}>{mora ? "Cuota pendiente" : "Activo · Al día"}</span>
            {socio.restringido && <span className="c-insignia c-rojo">Reservas restringidas</span>}
            <span className="c-insignia c-ambar">{numero(puntosDe(club, socio).disponibles)} puntos disponibles</span>
            <button type="button" className="c-insignia cursor-pointer bg-[var(--dorado)] text-white" onClick={props.onRecargar}>
              <Plus size={12} /> Comprar puntos
            </button>
          </div>
        </div>
        <label className="c-etiqueta w-full sm:w-72">
          Sesión iniciada como
          <select className="c-campo" value={socio.id} onChange={(e) => onElegirSocio(e.target.value)}>
            {club.socios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.familia} · #{s.contrato}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div role="tablist" aria-label="Secciones del portal" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {PESTANAS.map(({ id, texto, icono: Icono }) => (
          <button
            key={id}
            id={`pestana-${id}`}
            type="button"
            role="tab"
            aria-selected={pestana === id}
            aria-controls="panel-portal"
            onClick={() => onPestana(id)}
            className="c-pestana"
          >
            <Icono size={22} className="shrink-0" />
            {texto}
          </button>
        ))}
      </div>

      <div id="panel-portal" role="tabpanel" aria-labelledby={`pestana-${pestana}`} key={socio.id} className="min-w-0">
        {pestana === "carne" && <PortalCarne {...props} />}
        {pestana === "explorar" && (
          <PortalExplorar {...props} busqueda={busqueda} onBusqueda={onBusqueda} onReservar={onReservar} />
        )}
        {pestana === "canje" && <PortalCanje {...props} />}
        {pestana === "viajes" && <PortalViajes {...props} onExplorar={() => onPestana("explorar")} />}
      </div>
    </main>
  );
}
