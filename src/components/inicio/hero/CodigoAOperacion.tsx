import { useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import codigoServicio from "../codigo/agendarServicio.ts?raw";
import codigoPedido from "../codigo/armarPedidoWhatsApp.ts?raw";
import codigoPlanilla from "../codigo/calcularPlanilla.ts?raw";
import { Selector } from "../Selector";
import { Editor } from "./Editor";
import { TarjetaPedido } from "./TarjetaPedido";
import { TarjetaPlanilla } from "./TarjetaPlanilla";
import { TarjetaServicio } from "./TarjetaServicio";

type Id = "captacion" | "planilla" | "pedidos";

const EJEMPLOS: { id: Id; nombre: string; archivo: string; codigo: string; Tarjeta: ComponentType }[] = [
  { id: "captacion", nombre: "1. Captación Web", archivo: "agendarServicio.ts", codigo: codigoServicio.trimEnd(), Tarjeta: TarjetaServicio },
  { id: "planilla", nombre: "2. Control de Planilla", archivo: "calcularPlanilla.ts", codigo: codigoPlanilla.trimEnd(), Tarjeta: TarjetaPlanilla },
  { id: "pedidos", nombre: "3. Pedidos WhatsApp", archivo: "armarPedidoWhatsApp.ts", codigo: codigoPedido.trimEnd(), Tarjeta: TarjetaPedido },
];

const LINEAS = Math.max(...EJEMPLOS.map(({ codigo }) => codigo.split("\n").length));

export function CodigoAOperacion() {
  const [activo, setActivo] = useState<Id>("planilla");
  const { archivo, codigo, Tarjeta } = EJEMPLOS.find((ejemplo) => ejemplo.id === activo) ?? EJEMPLOS[0];

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[1.05rem] font-extrabold">De código a operación real</h2>
        <p className="text-[0.78rem] text-slate-500">Este código calcula la tarjeta de abajo.</p>
      </div>
      <Selector opciones={EJEMPLOS} activa={activo} alElegir={setActivo} grupo="pestana-codigo" etiqueta="Ejemplos" panelId="ejemplo" />
      <div id="ejemplo" role="tabpanel" aria-labelledby={`pestana-${activo}`} className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid md:grid-cols-2 lg:block xl:grid">
        <Editor key={activo} archivo={archivo} codigo={codigo} lineas={LINEAS} />
        <div className="flex min-h-[25rem] flex-col">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={activo} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
              <Tarjeta />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
