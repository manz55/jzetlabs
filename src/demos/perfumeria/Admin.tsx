import { useState } from "react";
import { PackagePlus, Store, Truck, FlaskConical } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos, type TemaPanel } from "../panel";
import ModalEsencia from "./ModalEsencia";
import Pedidos, { type FiltroPedido } from "./Pedidos";
import Stock from "./Stock";
import { q } from "./datos";
import type { Controles } from "./estado";

const TEMA: TemaPanel = { tinta: "#1e2d28", linea: "#e8e2d9", fondo: "#f3efea", radio: "1.25rem" };

type Modulo = "pedidos" | "stock";

export default function Admin({ b, alVerTienda }: { b: Controles; alVerTienda: () => void }) {
  const [modulo, setModulo] = useState<Modulo>("pedidos");
  const [filtro, setFiltro] = useState<FiltroPedido>("Por entregar");
  const [modal, setModal] = useState(false);
  const { resumen } = b;

  const ir = (destino: Modulo) => {
    setModulo(destino);
    mostrarModulos();
  };

  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-8 sm:px-6">
      <p className="ae-sobre">Atelier Éter, Zona 14 y Cayalá</p>
      <h1 className="ae-h2 mt-1">Administración</h1>

      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Vendido hoy", valor: q(resumen.vendidoHoy), nota: "Cobrado completo" },
          { etiqueta: "Pedidos por entregar", valor: resumen.porEntregar, nota: "Por preparar o en ruta" },
          { etiqueta: "Esencias bajas de stock", valor: resumen.bajas, nota: "Menos de 50 ml disponibles" },
          { etiqueta: "Sets armados hoy", valor: resumen.setsHoy, nota: "Cajas de 3 aromas" },
        ]}
      />
      <Atajos
        tema={TEMA}
        items={[
          { texto: "Subir nueva esencia", Icono: PackagePlus, alTocar: () => { setModal(true); } },
          { texto: `Pedidos por entregar (${resumen.porEntregar})`, Icono: Truck, alTocar: () => { setFiltro("Por entregar"); ir("pedidos"); } },
          { texto: `Reponer esencias bajas (${resumen.bajas})`, Icono: FlaskConical, alTocar: () => { b.reponerBajas(); ir("stock"); } },
          { texto: "Ver la tienda pública", Icono: Store, alTocar: alVerTienda },
        ]}
      />
      <Modulos
        tema={TEMA}
        items={[
          { id: "pedidos", nombre: "Pedidos entrantes", cuenta: resumen.porEntregar },
          { id: "stock", nombre: "Catálogo y Stock (ml)" },
        ]}
        actual={modulo}
        alCambiar={setModulo}
      />
      {modulo === "pedidos" ? <Pedidos b={b} filtro={filtro} alFiltrar={setFiltro} /> : <Stock b={b} alSubir={() => setModal(true)} />}
      <ModalEsencia b={b} abierto={modal} alCerrar={() => { setModal(false); setModulo("stock"); }} />
    </main>
  );
}
