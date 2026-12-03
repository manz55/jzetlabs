import { useEffect, useState } from "react";
import { Banknote, DoorOpen, Send, UserPlus } from "lucide-react";
import { planDe, qz, type Club } from "./datos";
import { Cobro } from "./Cobro";
import { Directorio, type Filtro } from "./Directorio";
import { Ficha } from "./Ficha";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { MOTIVOS, Talanquera } from "./Talanquera";
import { CobroRapido, Masivo, Mostrador } from "./VentanasAtajo";

export type { Filtro };

const TEMA = { tinta: "#0f172a", linea: "#e2e8f0", radio: ".75rem" };

type Abierta = { tipo: "cobro" | "ficha"; id: number } | { tipo: "rapido" | "mostrador" | "masivo" } | null;

export function Panel({ club, filtro, alFiltrar, alVer }: { club: Club; filtro: Filtro; alFiltrar: (f: Filtro) => void; alVer: (id: number) => void }) {
  const [ventana, setVentana] = useState<Abierta>(null);
  const [modulo, setModulo] = useState<"socios" | "acceso">("socios");
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [abrio, setAbrio] = useState<{ motivo: string; vez: number } | null>(null);

  useEffect(() => {
    if (!abrio) return;
    const t = window.setTimeout(() => setAbrio(null), 4000);
    return () => window.clearTimeout(t);
  }, [abrio]);

  function abrir() {
    club.abrirManual(motivo);
    setAbrio((a) => ({ motivo, vez: (a?.vez ?? 0) + 1 }));
    setModulo("acceso");
    mostrarModulos();
  }

  const { socios } = club;
  const deben = socios.filter((s) => s.dias <= 0);
  const conTolerancia = deben.filter((s) => s.tolerancia).length;
  const porCobrar = deben.reduce((t, s) => t + planDe(s.plan).precio, 0);

  const atajos = [
    { texto: "Abrir talanquera ahora", Icono: DoorOpen, alTocar: abrir },
    { texto: "Cobro rápido", Icono: Banknote, alTocar: () => setVentana({ tipo: "rapido" }) },
    { texto: "Nuevo socio o visita del día", Icono: UserPlus, alTocar: () => setVentana({ tipo: "mostrador" }) },
    { texto: "Recordar a los vencidos", Icono: Send, alTocar: () => setVentana({ tipo: "masivo" }) },
  ];

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return;
      const cual = ["Digit1", "Digit2", "Digit3", "Digit4"].indexOf(e.code);
      if (cual < 0 || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      atajos[cual].alTocar();
    };
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  });

  const hoy = new Date().toLocaleDateString("es-GT", { weekday: "long", day: "numeric", month: "long" });
  const delSocio = ventana && "id" in ventana ? socios.find((s) => s.id === ventana.id) : undefined;
  const cerrar = () => setVentana(null);

  return (
    <div className="bg-[#F8FAFC] pb-8 pt-4">
      <div className="mx-auto w-full max-w-[90rem] px-4 sm:px-6">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="text-[1.5rem] font-extrabold leading-tight tracking-tight">Panel Recepción</h1>
          <p className="text-[0.88rem] text-slate-600 first-letter:uppercase">{hoy}</p>
        </div>

        <Kpis
          tema={TEMA}
          items={[
            { etiqueta: "Socios activos", valor: socios.length - deben.length, nota: "con mensualidad vigente" },
            { etiqueta: "Entradas hoy", valor: club.lecturas.filter((l) => l.resultado !== "rechazo").length, nota: "en las dos sedes" },
            { etiqueta: "Por cobrar o vencidos", valor: qz(porCobrar), nota: `${deben.length === 1 ? "1 socio debe" : `${deben.length} socios deben`}${conTolerancia ? `, ${conTolerancia} con tolerancia` : ""}` },
            { etiqueta: "Ingresos del mes", valor: qz(club.ingresos), nota: "cobrado este mes" },
          ]}
        />
        <Atajos tema={TEMA} items={atajos} />
        <Modulos
          tema={TEMA}
          actual={modulo}
          alCambiar={setModulo}
          items={[
            { id: "socios", nombre: "Socios y cobros", cuenta: deben.length },
            { id: "acceso", nombre: "Talanquera y bitácora" },
          ]}
        />

        {modulo === "socios" ? (
          <Directorio club={club} filtro={filtro} alFiltrar={alFiltrar} alCobrar={(id) => setVentana({ tipo: "cobro", id })} alFicha={(id) => setVentana({ tipo: "ficha", id })} alVer={alVer} />
        ) : (
          <div className="grid max-w-xl grid-cols-[minmax(0,1fr)]">
            <Talanquera club={club} motivo={motivo} alMotivo={setMotivo} alAbrir={abrir} />
          </div>
        )}
      </div>

      <div role="status" className="pointer-events-none fixed inset-x-3 bottom-3 z-30 mx-auto max-w-sm">
        {abrio && (
          <p key={abrio.vez} className="flex items-center gap-3 rounded-xl bg-[#15803D] px-4 py-3 text-white shadow-2xl">
            <DoorOpen size={24} aria-hidden className="shrink-0" />
            <span className="min-w-0 text-[0.9rem]">
              <b className="block text-[1rem]">Talanquera abierta</b>
              {abrio.motivo}
            </span>
          </p>
        )}
      </div>

      {ventana?.tipo === "rapido" && <CobroRapido club={club} alElegir={(id) => setVentana({ tipo: "cobro", id })} alCerrar={cerrar} />}
      {ventana?.tipo === "mostrador" && <Mostrador club={club} alCerrar={cerrar} alVerFicha={(id) => setVentana({ tipo: "ficha", id })} />}
      {ventana?.tipo === "masivo" && <Masivo club={club} alCerrar={cerrar} />}
      {ventana?.tipo === "cobro" && delSocio && <Cobro key={delSocio.id} club={club} socio={delSocio} alCerrar={cerrar} alVer={() => alVer(delSocio.id)} />}
      {ventana?.tipo === "ficha" && delSocio && <Ficha key={delSocio.id} club={club} socio={delSocio} alCerrar={cerrar} alVer={() => alVer(delSocio.id)} />}
    </div>
  );
}
