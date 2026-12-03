import { BellRing, CalendarDays, Ruler, ShoppingBag, Tag } from "lucide-react";
import { MisApartados, MisCitas, MisConsignaciones, MisMedidas } from "./PerfilPestanas";
import type { Dialogo } from "./Dialogos";
import { q } from "./datos";
import { CLIENTA, estaActivo, saldoApartado, type Controles } from "./estado";

const PESTANAS = [
  { id: "apartados", nombre: "Mis apartados", Icono: ShoppingBag },
  { id: "consignacion", nombre: "Mis piezas en consignación", Icono: Tag },
  { id: "citas", nombre: "Citas en showroom", Icono: CalendarDays },
  { id: "medidas", nombre: "Mis medidas y preferencias", Icono: Ruler },
] as const;

export type Pestana = (typeof PESTANAS)[number]["id"];

export default function Perfil({ b, pestana, alCambiar, alAbrir, alVerColeccion }: { b: Controles; pestana: Pestana; alCambiar: (p: Pestana) => void; alAbrir: (d: Dialogo) => void; alVerColeccion: () => void }) {
  const activos = b.misApartados.filter(estaActivo);

  return (
    <main className="mx-auto min-h-[80vh] max-w-6xl px-4 py-8 sm:px-6">
      <div className="ms-resumen">
        <div className="min-w-0">
          <p className="ms-sobre">Clienta desde {CLIENTA.desde}</p>
          <h1 className="ms-h2 mt-1">{CLIENTA.nombre}</h1>
          <p className="mt-1 text-sm">{CLIENTA.zona}</p>
          {b.medidas.alertas && <p className="mt-2 flex items-center gap-2 text-sm"><BellRing size={15} strokeWidth={1.5} aria-hidden /> Alertas de talla activas</p>}
        </div>
        <dl>
          <dt>Saldo a favor por consignación</dt>
          <dd>{q(b.saldoAFavor)}</dd>
        </dl>
        <dl>
          <dt>Piezas apartadas activas</dt>
          <dd>{activos.length}</dd>
          <p className="text-sm">Por liquidar {q(activos.reduce((s, a) => s + saldoApartado(a), 0))}</p>
        </dl>
      </div>

      <nav className="ms-pestanas mt-8" aria-label="Secciones de mi perfil">
        {PESTANAS.map(({ id, nombre, Icono }) => (
          <button key={id} type="button" aria-current={pestana === id ? "page" : undefined} onClick={() => alCambiar(id)}>
            <Icono size={16} strokeWidth={1.5} aria-hidden /> {nombre}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {pestana === "apartados" && <MisApartados b={b} alVerColeccion={alVerColeccion} />}
        {pestana === "consignacion" && <MisConsignaciones b={b} alVerColeccion={alVerColeccion} />}
        {pestana === "citas" && <MisCitas b={b} alAbrir={alAbrir} />}
        {pestana === "medidas" && <MisMedidas b={b} alAbrir={alAbrir} />}
      </div>
    </main>
  );
}
