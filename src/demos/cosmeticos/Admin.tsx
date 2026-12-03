import { useState } from "react";
import { BadgePercent, CalendarPlus, Inbox, PackagePlus, Plus, RotateCcw } from "lucide-react";
import { quetzales } from "./datos";
import AdminAgenda from "./AdminAgenda";
import AdminInventario from "./AdminInventario";
import { IngresoStock, NuevaCita } from "./AdminModales";
import AdminPromos from "./AdminPromos";
import type { Controles } from "./estado";

const MODULOS = [
  { id: "agenda", nombre: "Agenda y Solicitudes" },
  { id: "inventario", nombre: "Inventario por Tono" },
  { id: "promos", nombre: "Promociones y Cupones" },
] as const;

type Modulo = (typeof MODULOS)[number]["id"];

export default function Admin({ ambar }: { ambar: Controles }) {
  const [modulo, setModulo] = useState<Modulo>("agenda");
  const [modal, setModal] = useState<"cita" | "stock" | null>(null);
  const [enfoque, setEnfoque] = useState(0);
  const { resumen } = ambar;

  const abrir = (destino: Modulo) => {
    setModulo(destino);
    setEnfoque((n) => n + 1);
    requestAnimationFrame(() => document.getElementById("modulos")?.scrollIntoView({ behavior: "smooth" }));
  };

  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="am-sobre">Salón Zona 10</p>
          <h1 className="am-h2 mt-1">Administración</h1>
        </div>
        <button type="button" onClick={ambar.restablecer} className="am-boton am-boton-chico am-boton-linea">
          <RotateCcw size={15} strokeWidth={1.5} aria-hidden /> Restablecer
        </button>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Citas de salón hoy", resumen.citasHoy],
          ["Apartados por confirmar", resumen.apartadosPorConfirmar],
          ["Ventas del día", quetzales(resumen.ventasHoy)],
          ["Productos con stock bajo", resumen.stockBajo],
        ].map(([nombre, valor]) => (
          <div key={nombre} className="am-tarjeta p-5">
            <dt className="text-[0.82rem] font-semibold">{nombre}</dt>
            <dd className="mt-1 text-[2rem] font-extrabold leading-tight text-[#1C1917]">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { texto: "Nueva cita en salón", Icono: CalendarPlus, alTocar: () => setModal("cita"), mas: true },
          { texto: "Crear cupón o promo", Icono: BadgePercent, alTocar: () => abrir("promos"), mas: true },
          { texto: "Registrar ingreso de stock", Icono: PackagePlus, alTocar: () => setModal("stock"), mas: true },
          { texto: `Ver solicitudes pendientes (${resumen.porAtender})`, Icono: Inbox, alTocar: () => abrir("agenda"), mas: false },
        ].map(({ texto, Icono, alTocar, mas }) => (
          <button key={texto} type="button" onClick={alTocar} className="am-atajo">
            <Icono size={19} strokeWidth={1.5} aria-hidden />
            <span className="min-w-0 flex-1">{texto}</span>
            {mas && <Plus size={16} aria-hidden />}
          </button>
        ))}
      </div>

      <nav id="modulos" className="am-modulos mt-8 scroll-mt-4" aria-label="Módulos">
        {MODULOS.map((m) => (
          <button key={m.id} type="button" aria-current={modulo === m.id ? "page" : undefined} onClick={() => { setEnfoque(0); setModulo(m.id); }}>
            {m.nombre}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {modulo === "agenda" && <AdminAgenda key={enfoque} ambar={ambar} />}
        {modulo === "inventario" && <AdminInventario ambar={ambar} />}
        {modulo === "promos" && <AdminPromos key={enfoque} ambar={ambar} enfocar={enfoque > 0} />}
      </div>

      <NuevaCita abierto={modal === "cita"} ambar={ambar} alCerrar={() => setModal(null)} alCrear={() => abrir("agenda")} />
      <IngresoStock abierto={modal === "stock"} ambar={ambar} alCerrar={() => setModal(null)} alIngresar={() => setModulo("inventario")} />
    </main>
  );
}
