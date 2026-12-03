import { useState } from "react";
import { BellRing, PackagePlus, Plus, RotateCcw, ShoppingBag, Tag } from "lucide-react";
import AdminApartados, { type FiltroApartado } from "./AdminApartados";
import AdminConsignaciones from "./AdminConsignaciones";
import AdminInventario from "./AdminInventario";
import AdminModales, { type ModalAdmin } from "./AdminModales";
import { q } from "./datos";
import type { Controles } from "./estado";

const MODULOS = [
  { id: "apartados", nombre: "Apartados y Showroom" },
  { id: "inventario", nombre: "Inventario y Piezas Únicas" },
  { id: "consignaciones", nombre: "Liquidación de Consignaciones" },
] as const;

type Modulo = (typeof MODULOS)[number]["id"];

export default function Admin({ b }: { b: Controles }) {
  const [modulo, setModulo] = useState<Modulo>("apartados");
  const [modal, setModal] = useState<ModalAdmin | null>(null);
  const [filtro, setFiltro] = useState<FiltroApartado>("Activos");
  const { resumen } = b;

  const abrir = (destino: Modulo) => {
    setModulo(destino);
    requestAnimationFrame(() => document.getElementById("modulos")?.scrollIntoView({ behavior: "smooth" }));
  };

  const atajos = [
    { texto: "Registrar pieza única", Icono: PackagePlus, mas: true, alTocar: () => setModal("pieza") },
    { texto: "Nuevo apartado en tienda", Icono: ShoppingBag, mas: true, alTocar: () => setModal("apartado") },
    { texto: "Ingresar prenda en consignación", Icono: Tag, mas: true, alTocar: () => setModal("consignacion") },
    { texto: `Ver apartados por vencer (${resumen.porVencer})`, Icono: BellRing, mas: false, alTocar: () => { setFiltro("Por vencer"); abrir("apartados"); } },
  ];

  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ms-sobre">Paseo Cayalá y Zona 10</p>
          <h1 className="ms-h2 mt-1">Administración</h1>
        </div>
        <button type="button" onClick={() => { b.restablecer(); setFiltro("Activos"); }} className="ms-boton ms-boton-chico ms-boton-linea">
          <RotateCcw size={15} strokeWidth={1.5} aria-hidden /> Restablecer
        </button>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Ventas liquidadas del día", q(resumen.ventasHoy), "Cobrado completo"],
          ["Apartados activos por cobrar", q(resumen.porCobrar), resumen.activos === 1 ? "1 pieza reservada" : `${resumen.activos} piezas reservadas`],
          ["Piezas en consignación en piso", resumen.enPiso, "En vitrina"],
          ["Citas de showroom hoy", resumen.citasHoy, "Ambas sedes"],
        ].map(([nombre, valor, nota]) => (
          <div key={nombre} className="ms-tarjeta p-5">
            <dt className="text-sm font-semibold">{nombre}</dt>
            <dd className="ms-kpi">{valor}</dd>
            <dd className="text-xs">{nota}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {atajos.map(({ texto, Icono, mas, alTocar }) => (
          <button key={texto} type="button" onClick={alTocar} className="ms-atajo">
            <Icono size={19} strokeWidth={1.5} aria-hidden />
            <span className="min-w-0 flex-1">{texto}</span>
            {mas && <Plus size={16} aria-hidden />}
          </button>
        ))}
      </div>

      <nav id="modulos" className="ms-pestanas mt-8 scroll-mt-4" aria-label="Módulos">
        {MODULOS.map((m) => (
          <button key={m.id} type="button" aria-current={modulo === m.id ? "page" : undefined} onClick={() => setModulo(m.id)}>{m.nombre}</button>
        ))}
      </nav>

      <div className="mt-6">
        {modulo === "apartados" && <AdminApartados b={b} filtro={filtro} alFiltrar={setFiltro} />}
        {modulo === "inventario" && <AdminInventario b={b} />}
        {modulo === "consignaciones" && <AdminConsignaciones b={b} />}
      </div>

      <AdminModales
        modal={modal}
        b={b}
        alCerrar={() => setModal(null)}
        alGuardar={(tipo) => {
          setModal(null);
          if (tipo === "apartado") setFiltro("Activos");
          abrir(tipo === "pieza" ? "inventario" : tipo === "apartado" ? "apartados" : "consignaciones");
        }}
      />
    </main>
  );
}
