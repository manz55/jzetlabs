import { useState, type ReactNode } from "react";
import { ArrowRightLeft, BadgeDollarSign, BedDouble, CalendarCheck, DoorOpen, Inbox, UserRoundX } from "lucide-react";
import { HOY, type TipoSolicitud } from "./datos";
import { conexionesInterSede, enMora, llegaEstaSemana, numero, ocupacion, plural, type Accion, type Club } from "./club";
import PanelDirectorio, { type FiltroDirectorio } from "./PanelDirectorio";
import { CobrosPendientes, Disponibilidad } from "./PanelLateral";
import PanelManifiesto, { FichaHuespedes, type FiltroEstadia, type FiltroSede } from "./PanelManifiesto";
import PanelSolicitudes, { type FiltroSolicitudes } from "./PanelSolicitudes";
import PanelTransito from "./PanelTransito";
import PaseDigital from "./PaseDigital";

type Pestana = "manifiesto" | "solicitudes" | "socios";
type Ventana = { tipo: "ficha" | "pase"; estadiaId: string };

export default function VistaPanel({
  club,
  despachar,
  avisar,
}: {
  club: Club;
  despachar: (accion: Accion) => void;
  avisar: (mensaje: string) => void;
}) {
  const [pestana, setPestana] = useState<Pestana>("manifiesto");
  const [sede, setSede] = useState<FiltroSede>("todas");
  const [filtroEstadia, setFiltroEstadia] = useState<FiltroEstadia>("todas");
  const [filtroSolicitudes, setFiltroSolicitudes] = useState<FiltroSolicitudes>("todas");
  const [filtroDirectorio, setFiltroDirectorio] = useState<FiltroDirectorio>("todos");
  const [ventana, setVentana] = useState<Ventana | null>(null);
  const cerrar = () => setVentana(null);

  const semana = ocupacion(club);
  const llegadas = club.estadias.filter(llegaEstaSemana).length;
  const llegadasHoy = club.estadias.filter((e) => e.estado === "confirmada" && e.entrada === HOY).length;
  const enResort = club.estadias.filter((e) => e.estado === "checkin").reduce((total, e) => total + e.huespedes.length, 0);
  const pendientes = club.solicitudes.filter((s) => s.estado === "pendiente");
  const cuantas = (...tipos: TipoSolicitud[]) => pendientes.filter((s) => tipos.includes(s.tipo)).length;
  const cobrosDelAnio = club.cobros.filter((c) => c.fecha.startsWith("2026"));
  const cobradoQ = cobrosDelAnio.reduce((total, c) => total + c.q, 0);
  const cobradoUSD = cobrosDelAnio.reduce((total, c) => total + c.usd, 0);
  const morosos = club.socios.filter(enMora).length;
  const conexiones = conexionesInterSede(club).length;

  const pestanas: { id: Pestana; texto: string; total: number }[] = [
    { id: "manifiesto", texto: "Manifiesto de Huéspedes", total: club.estadias.length },
    { id: "solicitudes", texto: "Solicitudes de Socios", total: pendientes.length },
    { id: "socios", texto: "Directorio de Socios", total: club.socios.length },
  ];

  function irABandeja(destino: Pestana) {
    setPestana(destino);
    document.getElementById("bandeja")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function revisarSolicitudes(filtro: FiltroSolicitudes) {
    setFiltroSolicitudes(filtro);
    irABandeja("solicitudes");
  }

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="c-suave text-[0.8rem] font-semibold">Sábado 28 de noviembre de 2026</p>
          <h1 className="c-serif text-[1.8rem] leading-tight sm:text-[2.2rem]">Panel Club y Reservas</h1>
        </div>
        <div className="grid w-full gap-2 sm:flex sm:w-auto sm:flex-wrap">
          <button
            type="button"
            className="c-btn c-btn-borde"
            onClick={() => document.getElementById("transito")?.scrollIntoView({ block: "start", behavior: "smooth" })}
          >
            <ArrowRightLeft size={15} className="text-[var(--dorado)]" /> Tránsitos entre sedes ({conexiones})
          </button>
          <button
            type="button"
            className="c-btn c-btn-borde"
            onClick={() => {
              setSede("todas");
              setFiltroEstadia("hoy");
              irABandeja("manifiesto");
            }}
          >
            <DoorOpen size={15} className="text-[var(--turquesa)]" /> Llegadas de hoy ({llegadasHoy})
          </button>
          <button type="button" className="c-btn c-btn-borde" onClick={() => revisarSolicitudes("todas")}>
            <Inbox size={15} className="text-[var(--dorado)]" /> Revisar solicitudes ({pendientes.length})
          </button>
          <button
            type="button"
            className="c-btn c-btn-borde"
            onClick={() => {
              setFiltroDirectorio("pendiente");
              irABandeja("socios");
            }}
          >
            <UserRoundX size={15} className="text-[#991b1b]" /> Contratos en mora ({morosos})
          </button>
        </div>
      </header>

      <PanelTransito
        club={club}
        despachar={despachar}
        avisar={avisar}
        onFicha={(estadiaId) => setVentana({ tipo: "ficha", estadiaId })}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Indicador
          icono={<BedDouble size={17} />}
          titulo="Ocupación semanal"
          valor={`${semana.porcentaje}%`}
          detalle={`${semana.ocupadas}/${semana.total} villas · ${plural(enResort, "huésped", "huéspedes")} hoy en resort`}
        />
        <Indicador icono={<CalendarCheck size={17} />} titulo="Check-ins próximos 7 días" valor={String(llegadas)} detalle={`${llegadasHoy} llegan hoy`} />
        <Indicador
          icono={<Inbox size={17} />}
          titulo="Solicitudes de socios por aprobar"
          valor={String(pendientes.length)}
          detalle={`Reservas ${cuantas("fecha", "upgrade", "huesped", "transporte", "pase")} · Puntos ${cuantas("recarga")} · Pagos ${cuantas("pago", "efectivo")}`}
        />
        <Indicador
          icono={<BadgeDollarSign size={17} />}
          titulo="Cuotas de mantenimiento cobradas"
          valor={`Q${numero(cobradoQ)}`}
          detalle={`$${numero(cobradoUSD)} USD · ${cobrosDelAnio.length} cobros en 2026`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        <section id="bandeja" className="c-tarjeta min-w-0 scroll-mt-28 overflow-hidden xl:col-span-9">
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
            {pestana === "manifiesto" && (
              <PanelManifiesto
                club={club}
                despachar={despachar}
                avisar={avisar}
                sede={sede}
                onSede={setSede}
                filtro={filtroEstadia}
                onFiltro={setFiltroEstadia}
                onFicha={(estadiaId) => setVentana({ tipo: "ficha", estadiaId })}
              />
            )}
            {pestana === "solicitudes" && (
              <PanelSolicitudes
                club={club}
                despachar={despachar}
                avisar={avisar}
                filtro={filtroSolicitudes}
                onFiltro={setFiltroSolicitudes}
              />
            )}
            {pestana === "socios" && (
              <PanelDirectorio club={club} despachar={despachar} avisar={avisar} filtro={filtroDirectorio} onFiltro={setFiltroDirectorio} />
            )}
          </div>
        </section>

        <aside className="grid min-w-0 gap-6 md:grid-cols-2 md:items-start xl:col-span-3 xl:grid-cols-1">
          <CobrosPendientes club={club} despachar={despachar} avisar={avisar} onRevisarBoleta={() => revisarSolicitudes("pagos")} />
          <Disponibilidad club={club} despachar={despachar} avisar={avisar} />
        </aside>
      </div>

      {ventana?.tipo === "ficha" && (
        <FichaHuespedes
          club={club}
          estadiaId={ventana.estadiaId}
          onPase={() => setVentana({ tipo: "pase", estadiaId: ventana.estadiaId })}
          alCerrar={cerrar}
        />
      )}
      {ventana?.tipo === "pase" && <PaseDigital club={club} estadiaId={ventana.estadiaId} alCerrar={cerrar} />}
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
