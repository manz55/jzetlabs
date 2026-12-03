import { useState } from "react";
import { CalendarDays, ClipboardList, Clock } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { Carne } from "./Carne";
import { Citas } from "./Citas";
import { Horarios } from "./Horarios";
import { proximosDias, type Clinica } from "./datos";

const TEMA = { tinta: "#14392f", linea: "#d9e4dc", radio: "1rem" };
type Pestana = "citas" | "carne" | "horarios";

export function Panel({ clinica }: { clinica: Clinica }) {
  const [pestana, setPestana] = useState<Pestana>("citas");
  const [pacienteId, setPaciente] = useState(clinica.pacientes[0].id);
  const hoy = proximosDias()[0];
  const deHoy = clinica.citas.filter((c) => c.fecha === hoy);
  const apartadas = clinica.citas.filter((c) => c.origen).length;

  function abrir(destino: Pestana) {
    setPestana(destino);
    mostrarModulos();
  }

  function abrirCarne(id: string) {
    setPaciente(id);
    abrir("carne");
  }

  return (
    <main className="pa-panel-fondo">
      <div className="pa-ancho">
        <div className="pa-panel-titulo">
          <h1>Panel Pediatra</h1>
        </div>
        <div className="mt-4">
          <Kpis
            tema={TEMA}
            items={[
              { etiqueta: "Citas de hoy", valor: deHoy.length, nota: `${deHoy.filter((c) => c.estado === "Atendida").length} atendidas` },
              { etiqueta: "En sala de espera", valor: deHoy.filter((c) => c.estado === "En sala").length, nota: "esperando pediatra" },
              { etiqueta: "Vacunas por aplicar", valor: deHoy.filter((c) => c.estado !== "Atendida").reduce((s, c) => s + c.vacunas.length, 0), nota: "en las citas de hoy" },
              { etiqueta: "Apartadas en el sitio", valor: apartadas, nota: "desde la página y el portal" },
            ]}
          />
          <Atajos
            tema={TEMA}
            items={[
              { texto: "Atender la agenda", Icono: CalendarDays, alTocar: () => abrir("citas") },
              { texto: "Registrar vacuna aplicada", Icono: ClipboardList, alTocar: () => abrir("carne") },
              { texto: "Abrir o cerrar horarios", Icono: Clock, alTocar: () => abrir("horarios") },
            ]}
          />
          <Modulos
            tema={TEMA}
            actual={pestana}
            alCambiar={setPestana}
            items={[
              { id: "citas", nombre: "Agenda del día", cuenta: deHoy.filter((c) => c.estado !== "Atendida").length },
              { id: "carne", nombre: "Vacunas aplicadas" },
              { id: "horarios", nombre: "Horarios" },
            ]}
          />
          {pestana === "citas" && <Citas clinica={clinica} alAbrirCarne={abrirCarne} />}
          {pestana === "carne" && <Carne clinica={clinica} pacienteId={pacienteId} alElegir={setPaciente} />}
          {pestana === "horarios" && <Horarios clinica={clinica} />}
        </div>
      </div>
    </main>
  );
}
