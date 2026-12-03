import { useState } from "react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { ArrowRightLeft, DoorOpen, Inbox, UserRoundX } from "lucide-react";
import { HOY, type TipoSolicitud } from "./datos";
import { conexionesInterSede, enMora, llegaEstaSemana, numero, ocupacion, plural, type Accion, type Club } from "./club";
import PanelDirectorio, { type FiltroDirectorio } from "./PanelDirectorio";
import { CobrosPendientes, Disponibilidad } from "./PanelLateral";
import PanelManifiesto, { FichaHuespedes, type FiltroEstadia, type FiltroSede } from "./PanelManifiesto";
import PanelSolicitudes, { type FiltroSolicitudes } from "./PanelSolicitudes";
import PanelTransito from "./PanelTransito";
import PaseDigital from "./PaseDigital";

type Pestana = "manifiesto" | "solicitudes" | "socios" | "transito" | "cobros";
const TEMA = { tinta: "#14313a", linea: "#e6e0d4", radio: "1rem" };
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

  function irABandeja(destino: Pestana) {
    setPestana(destino);
    mostrarModulos();
  }

  function revisarSolicitudes(filtro: FiltroSolicitudes) {
    setFiltroSolicitudes(filtro);
    irABandeja("solicitudes");
  }

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <header>
        <p className="c-suave text-[0.8rem] font-semibold">Sábado 28 de noviembre de 2026</p>
        <h1 className="c-serif text-[1.8rem] leading-tight sm:text-[2.2rem]">Panel Club y Reservas</h1>
      </header>

      <div>
        <Kpis
          tema={TEMA}
          items={[
            { etiqueta: "Ocupación semanal", valor: `${semana.porcentaje}%`, nota: `${semana.ocupadas}/${semana.total} villas, ${plural(enResort, "huésped", "huéspedes")} hoy en resort` },
            { etiqueta: "Check-ins próximos 7 días", valor: llegadas, nota: `${llegadasHoy} llegan hoy` },
            { etiqueta: "Solicitudes por aprobar", valor: pendientes.length, nota: `Reservas ${cuantas("fecha", "upgrade", "huesped", "transporte", "pase")}, Puntos ${cuantas("recarga")}, Pagos ${cuantas("pago", "efectivo")}` },
            { etiqueta: "Mantenimiento cobrado", valor: `Q${numero(cobradoQ)}`, nota: `$${numero(cobradoUSD)} USD, ${cobrosDelAnio.length} cobros en 2026` },
          ]}
        />
        <Atajos
          tema={TEMA}
          items={[
            { texto: `Tránsitos entre sedes (${conexiones})`, Icono: ArrowRightLeft, alTocar: () => irABandeja("transito") },
            { texto: `Llegadas de hoy (${llegadasHoy})`, Icono: DoorOpen, alTocar: () => { setSede("todas"); setFiltroEstadia("hoy"); irABandeja("manifiesto"); } },
            { texto: `Revisar solicitudes (${pendientes.length})`, Icono: Inbox, alTocar: () => revisarSolicitudes("todas") },
            { texto: `Contratos en mora (${morosos})`, Icono: UserRoundX, alTocar: () => { setFiltroDirectorio("pendiente"); irABandeja("socios"); } },
          ]}
        />
        <Modulos
          tema={TEMA}
          actual={pestana}
          alCambiar={setPestana}
          items={[
            { id: "manifiesto", nombre: "Manifiesto de huéspedes", cuenta: club.estadias.length },
            { id: "solicitudes", nombre: "Solicitudes de socios", cuenta: pendientes.length },
            { id: "socios", nombre: "Directorio de socios" },
            { id: "transito", nombre: "Tránsito entre sedes", cuenta: conexiones },
            { id: "cobros", nombre: "Cobros y disponibilidad" },
          ]}
        />

        {pestana === "transito" && <PanelTransito club={club} despachar={despachar} avisar={avisar} onFicha={(estadiaId) => setVentana({ tipo: "ficha", estadiaId })} />}
        {pestana === "cobros" && (
          <div className="grid gap-6 md:grid-cols-2 md:items-start">
            <CobrosPendientes club={club} despachar={despachar} avisar={avisar} onRevisarBoleta={() => revisarSolicitudes("pagos")} />
            <Disponibilidad club={club} despachar={despachar} avisar={avisar} />
          </div>
        )}
        {(pestana === "manifiesto" || pestana === "solicitudes" || pestana === "socios") && (
          <section className="c-tarjeta min-w-0 overflow-hidden">
            {pestana === "manifiesto" && (
              <PanelManifiesto club={club} despachar={despachar} avisar={avisar} sede={sede} onSede={setSede} filtro={filtroEstadia} onFiltro={setFiltroEstadia} onFicha={(estadiaId) => setVentana({ tipo: "ficha", estadiaId })} />
            )}
            {pestana === "solicitudes" && <PanelSolicitudes club={club} despachar={despachar} avisar={avisar} filtro={filtroSolicitudes} onFiltro={setFiltroSolicitudes} />}
            {pestana === "socios" && <PanelDirectorio club={club} despachar={despachar} avisar={avisar} filtro={filtroDirectorio} onFiltro={setFiltroDirectorio} />}
          </section>
        )}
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
