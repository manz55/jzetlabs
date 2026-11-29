import { useState, type ReactNode } from "react";
import { BadgeDollarSign, BedDouble, CalendarCheck, DoorOpen, Inbox, UserRoundX } from "lucide-react";
import { HOY } from "./datos";
import { enMora, llegaEstaSemana, numero, ocupacion, type Accion, type Club } from "./club";
import {
  Directorio,
  Reservas,
  Solicitudes,
  type FiltroDirectorio,
  type FiltroReservas,
  type FiltroSolicitudes,
} from "./PanelBandejas";
import { CobrosPendientes, Disponibilidad } from "./PanelLateral";
import PaseDigital from "./PaseDigital";

type Pestana = "reservas" | "solicitudes" | "socios";

export default function VistaPanel({
  club,
  despachar,
  avisar,
}: {
  club: Club;
  despachar: (accion: Accion) => void;
  avisar: (mensaje: string) => void;
}) {
  const [pestana, setPestana] = useState<Pestana>("reservas");
  const [filtroReservas, setFiltroReservas] = useState<FiltroReservas>("todas");
  const [filtroSolicitudes, setFiltroSolicitudes] = useState<FiltroSolicitudes>("todas");
  const [filtroDirectorio, setFiltroDirectorio] = useState<FiltroDirectorio>("todos");
  const [pase, setPase] = useState<string | null>(null);

  const semana = ocupacion(club);
  const llegadas = club.estadias.filter(llegaEstaSemana).length;
  const llegadasHoy = club.estadias.filter((e) => e.estado === "confirmada" && e.entrada === HOY).length;
  const pendientes = club.solicitudes.filter((s) => s.estado === "pendiente");
  const porTipo = (tipo: string) => pendientes.filter((s) => s.tipo === tipo).length;
  const cobrosDelAnio = club.cobros.filter((c) => c.fecha.startsWith("2026"));
  const cobradoQ = cobrosDelAnio.reduce((total, c) => total + c.q, 0);
  const cobradoUSD = cobrosDelAnio.reduce((total, c) => total + c.usd, 0);
  const morosos = club.socios.filter(enMora).length;

  const pestanas: { id: Pestana; texto: string; total: number }[] = [
    { id: "reservas", texto: "Reservas y Recepción", total: club.estadias.filter((e) => e.estado !== "checkout").length },
    { id: "solicitudes", texto: "Solicitudes de Socios", total: pendientes.length },
    { id: "socios", texto: "Directorio de Socios", total: club.socios.length },
  ];

  function revisarSolicitudes(filtro: FiltroSolicitudes) {
    setFiltroSolicitudes(filtro);
    setPestana("solicitudes");
    document.getElementById("bandeja")?.scrollIntoView({ block: "nearest" });
  }

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="c-suave text-[0.8rem] font-semibold">Sábado 28 de noviembre de 2026</p>
          <h1 className="c-serif text-[1.8rem] leading-tight sm:text-[2.2rem]">Panel Club y Reservas</h1>
        </div>
        <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
          <button type="button" className="c-btn c-btn-borde" onClick={() => revisarSolicitudes("todas")}>
            <Inbox size={15} className="text-[var(--dorado)]" /> Revisar solicitudes ({pendientes.length})
          </button>
          <button
            type="button"
            className="c-btn c-btn-borde"
            onClick={() => {
              setFiltroReservas("hoy");
              setPestana("reservas");
            }}
          >
            <DoorOpen size={15} className="text-[var(--turquesa)]" /> Llegadas de hoy ({llegadasHoy})
          </button>
          <button
            type="button"
            className="c-btn c-btn-borde"
            onClick={() => {
              setFiltroDirectorio("pendiente");
              setPestana("socios");
            }}
          >
            <UserRoundX size={15} className="text-[#991b1b]" /> Contratos en mora ({morosos})
          </button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Indicador
          icono={<BedDouble size={17} />}
          titulo="Ocupación semanal"
          valor={`${semana.porcentaje}%`}
          detalle={`${semana.ocupadas}/${semana.total} villas · ${semana.libres} libres`}
        />
        <Indicador icono={<CalendarCheck size={17} />} titulo="Check-ins próximos 7 días" valor={String(llegadas)} detalle={`${llegadasHoy} llegan hoy`} />
        <Indicador
          icono={<Inbox size={17} />}
          titulo="Solicitudes de socios por aprobar"
          valor={String(pendientes.length)}
          detalle={`Pases ${porTipo("pase")} · Cambios ${porTipo("cambio")} · Pagos ${porTipo("pago")}`}
        />
        <Indicador
          icono={<BadgeDollarSign size={17} />}
          titulo="Cuotas de mantenimiento cobradas"
          valor={`Q${numero(cobradoQ)}`}
          detalle={`$${numero(cobradoUSD)} USD · ${cobrosDelAnio.length} cobros en 2026`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        <section id="bandeja" className="c-tarjeta min-w-0 scroll-mt-28 overflow-hidden xl:col-span-8">
          <div role="tablist" aria-label="Operación del club" className="grid border-b border-[var(--linea)] sm:grid-cols-3">
            {pestanas.map((p) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={pestana === p.id}
                onClick={() => setPestana(p.id)}
                className={`flex cursor-pointer items-center justify-center gap-2 border-b-2 px-3 py-3 text-[0.84rem] font-bold transition ${
                  pestana === p.id ? "border-[var(--turquesa)] text-[var(--carbon)]" : "c-suave border-transparent hover:bg-[var(--crema)]"
                }`}
              >
                {p.texto}
                <span className={`c-insignia ${p.id === "solicitudes" && p.total > 0 ? "c-ambar" : "c-gris"}`}>{p.total}</span>
              </button>
            ))}
          </div>
          <div role="tabpanel">
            {pestana === "reservas" && (
              <Reservas
                club={club}
                despachar={despachar}
                avisar={avisar}
                filtro={filtroReservas}
                onFiltro={setFiltroReservas}
                onPase={setPase}
              />
            )}
            {pestana === "solicitudes" && (
              <Solicitudes club={club} despachar={despachar} avisar={avisar} filtro={filtroSolicitudes} onFiltro={setFiltroSolicitudes} />
            )}
            {pestana === "socios" && (
              <Directorio club={club} despachar={despachar} avisar={avisar} filtro={filtroDirectorio} onFiltro={setFiltroDirectorio} />
            )}
          </div>
        </section>

        <aside className="grid min-w-0 gap-6 md:grid-cols-2 md:items-start xl:sticky xl:top-20 xl:col-span-4 xl:grid-cols-1">
          <Disponibilidad club={club} despachar={despachar} avisar={avisar} />
          <CobrosPendientes club={club} despachar={despachar} avisar={avisar} onRevisarBoleta={() => revisarSolicitudes("pago")} />
        </aside>
      </div>

      {pase && <PaseDigital club={club} estadiaId={pase} alCerrar={() => setPase(null)} />}
    </main>
  );
}

function Indicador({ icono, titulo, valor, detalle }: { icono: ReactNode; titulo: string; valor: string; detalle: string }) {
  return (
    <div className="c-tarjeta min-w-0 p-4 sm:p-5">
      <p className="c-suave flex items-start gap-2 text-[0.76rem] font-bold leading-snug">
        <span className="shrink-0 text-[var(--turquesa)]">{icono}</span>
        {titulo}
      </p>
      <p className="mt-2 text-[1.7rem] font-extrabold leading-tight sm:text-[2rem]">{valor}</p>
      <p className="c-suave text-[0.74rem] font-semibold">{detalle}</p>
    </div>
  );
}
