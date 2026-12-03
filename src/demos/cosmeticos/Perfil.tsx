import { BadgePercent, CalendarDays, Coins, ShoppingBag, UserRound } from "lucide-react";
import { cifra } from "./datos";
import { NIVEL, cuandoCita, resumenSolicitud, type Controles } from "./estado";
import PerfilBeneficios from "./PerfilBeneficios";
import PerfilCitas from "./PerfilCitas";
import PerfilCompras from "./PerfilCompras";
import PerfilInfo from "./PerfilInfo";
import PerfilPuntos from "./PerfilPuntos";
import type { Interes } from "./Solicitar";

const PESTANAS = [
  { id: "info", nombre: "Mi información", Icono: UserRound },
  { id: "beneficios", nombre: "Promociones y cupones", Icono: BadgePercent },
  { id: "puntos", nombre: "Puntos por compras", Icono: Coins },
  { id: "citas", nombre: "Historial de citas", Icono: CalendarDays },
  { id: "compras", nombre: "Historial de compras", Icono: ShoppingBag },
] as const;

export type Pestana = (typeof PESTANAS)[number]["id"];

type Props = { ambar: Controles; pestana: Pestana; alCambiar: (p: Pestana) => void; alVerTienda: () => void; alSolicitar: (i: Interes) => void };

export default function Perfil({ ambar, pestana, alCambiar, alVerTienda, alSolicitar }: Props) {
  const cita = ambar.proximaCita;
  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-8 sm:px-6">
      <section className="am-resumen">
        <div className="min-w-0">
          <p className="text-[0.82rem] font-bold">Clienta {NIVEL}</p>
          <h1 className="am-h2 mt-1">{ambar.datos.nombre || "Mi perfil"}</h1>
        </div>
        <div>
          <p className="text-[0.82rem] font-bold">Puntos acumulados</p>
          <p className="mt-1 text-[1.9rem] font-extrabold leading-tight text-[#1C1917]">{cifra(ambar.puntos)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[0.82rem] font-bold">Próxima cita confirmada</p>
          <p className="mt-1 text-[1.15rem] font-extrabold leading-tight text-[#1C1917]">{cita ? cuandoCita(cita) : "Sin cita confirmada"}</p>
          <p className="text-[0.82rem]">{cita ? `${resumenSolicitud(cita)}, con ${cita.especialista}` : "Pide tu fecha desde la tienda"}</p>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[15.5rem_minmax(0,1fr)]">
        <nav className="am-lateral" aria-label="Secciones de mi perfil">
          {PESTANAS.map(({ id, nombre, Icono }) => (
            <button key={id} type="button" aria-current={pestana === id ? "page" : undefined} onClick={() => alCambiar(id)}>
              <Icono size={17} strokeWidth={1.5} aria-hidden />
              {nombre}
            </button>
          ))}
        </nav>
        <div className="min-w-0">
          {pestana === "info" && <PerfilInfo ambar={ambar} alSolicitar={alSolicitar} />}
          {pestana === "beneficios" && <PerfilBeneficios ambar={ambar} />}
          {pestana === "puntos" && <PerfilPuntos ambar={ambar} />}
          {pestana === "citas" && <PerfilCitas ambar={ambar} alVerTienda={alVerTienda} />}
          {pestana === "compras" && <PerfilCompras ambar={ambar} />}
        </div>
      </div>
    </main>
  );
}
