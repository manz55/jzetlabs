import { useState } from "react";
import { Smartphone, Truck, Users, Wallet } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos, type TemaPanel } from "../panel";
import Bonos from "./Bonos";
import Flota from "./Flota";
import Marcajes from "./Marcajes";
import { q } from "./datos";
import type { Controles, Vehiculo } from "./estado";

const TEMA: TemaPanel = { tinta: "#0f172a", linea: "#e2e8f0", fondo: "#ffffff", radio: "0.75rem" };

type Modulo = "marcajes" | "flota" | "bonos";

export default function Dashboard({ b, alApp, avisar }: { b: Controles; alApp: () => void; avisar: (texto: string) => void }) {
  const [modulo, setModulo] = useState<Modulo>("marcajes");
  const { resumen } = b;

  const ir = (destino: Modulo) => {
    setModulo(destino);
    mostrarModulos();
  };
  const servicio = (v: Vehiculo) => {
    b.registrarServicio(v.id);
    avisar(`Servicio registrado: ${v.nombre} ${v.placa}. El contador de mantenimiento volvió a cero.`);
  };

  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-6 sm:px-6">
      <p className="co-sobre">Operaciones de campo y flota, Ciudad de Guatemala</p>
      <h1 className="co-h1 mt-1">Dashboard General</h1>
      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Personal en sitio", valor: `${resumen.presentes} / ${resumen.total}`, nota: `${resumen.puntualidad}% puntualidad · Validación GPS activa` },
          { etiqueta: "Alertas de mantenimiento", valor: `${resumen.alertasFlota} ${resumen.alertasFlota === 1 ? "vehículo" : "vehículos"}`, nota: "Próximos a servicio por km" },
          { etiqueta: "Evidencias recibidas hoy", valor: `${resumen.evidencias} reportes`, nota: "Con foto y sello de hora" },
          { etiqueta: "Proyección cierre de mes", valor: q(resumen.proyeccion), nota: "Nómina + bonos estimados" },
        ]}
      />
      <Atajos
        tema={TEMA}
        items={[
          { texto: `Marcajes en vivo (${resumen.presentes}/${resumen.total})`, Icono: Users, alTocar: () => ir("marcajes") },
          { texto: `Vehículos por servicio (${resumen.alertasFlota})`, Icono: Truck, alTocar: () => ir("flota") },
          { texto: "Bonos y proyecciones", Icono: Wallet, alTocar: () => ir("bonos") },
          { texto: "Abrir la app del colaborador", Icono: Smartphone, alTocar: alApp },
        ]}
      />
      <Modulos
        tema={TEMA}
        items={[
          { id: "marcajes", nombre: "Ubicación y marcajes" },
          { id: "flota", nombre: "Vehículos y mantenimiento", cuenta: resumen.alertasFlota },
          { id: "bonos", nombre: "Bonos, descuentos y proyecciones" },
        ]}
        actual={modulo}
        alCambiar={setModulo}
      />
      {modulo === "marcajes" && <Marcajes b={b} />}
      {modulo === "flota" && <Flota b={b} alServicio={servicio} />}
      {modulo === "bonos" && <Bonos b={b} />}
    </main>
  );
}
