import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Selector, type Opcion } from "../Selector";
import { PasoCaja } from "./PasoCaja";
import { PasoCliente } from "./PasoCliente";
import { PasoPedidos } from "./PasoPedidos";
import { CATALOGO, CLIENTES_NUEVOS, METODOS, PEDIDOS_INICIALES, type ArticuloId, type Hora } from "./negocio";

type Paso = "cliente" | "pedidos" | "caja";

const PASOS: Opcion<Paso>[] = [
  { id: "cliente", nombre: "1. Su cliente pide o agenda solo" },
  { id: "pedidos", nombre: "2. Usted lo recibe ordenado" },
  { id: "caja", nombre: "3. Su caja cuadra al instante" },
];

export function Simulador() {
  const [paso, setPaso] = useState<Paso>("cliente");
  const [pedidos, setPedidos] = useState(PEDIDOS_INICIALES);

  function pedir(articulo: ArticuloId, hora: Hora) {
    const elegido = CATALOGO.find((item) => item.id === articulo) ?? CATALOGO[0];
    setPedidos((actuales) => {
      const nuevos = actuales.length - PEDIDOS_INICIALES.length;
      return [
        {
          id: actuales.length + 1,
          cliente: CLIENTES_NUEVOS[nuevos % CLIENTES_NUEVOS.length],
          detalle: elegido.nombre,
          hora,
          monto: elegido.monto,
          pago: METODOS[(nuevos + 2) % METODOS.length],
          confirmado: false,
        },
        ...actuales,
      ];
    });
    setPaso("pedidos");
  }

  const confirmar = (id: number) => setPedidos((actuales) => actuales.map((pedido) => (pedido.id === id ? { ...pedido, confirmado: true } : pedido)));

  return (
    <div className="min-w-0">
      <h2 className="sr-only">Simulador de su negocio</h2>
      <Selector opciones={PASOS} activa={paso} alElegir={setPaso} grupo="paso-simulador" etiqueta="Pasos del simulador" panelId="simulador" apilable />
      <div id="simulador" role="tabpanel" aria-labelledby={`pestana-${paso}`} className="mt-3 flex min-h-[31rem] items-start justify-center rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={paso} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="w-full min-w-0">
            {paso === "cliente" && <PasoCliente alPedir={pedir} />}
            {paso === "pedidos" && <PasoPedidos pedidos={pedidos} alConfirmar={confirmar} alSeguir={() => setPaso("caja")} />}
            {paso === "caja" && <PasoCaja pedidos={pedidos} alRepetir={() => setPaso("cliente")} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
