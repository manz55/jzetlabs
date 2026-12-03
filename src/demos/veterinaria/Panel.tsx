import { useState } from "react";
import { BellRing, Scissors, Stethoscope, UserPlus } from "lucide-react";
import { Atajos, Kpis, Modulos } from "../panel";
import { Agenda, type Dia } from "./AgendaDelDia";
import { Bandeja } from "./Bandeja";
import { CobroRapido } from "./Cobro";
import { ESTADOS, SERVICIOS, fechaLarga, hoyIso, qz, type Cita, type Estado } from "./datos";
import { Estaciones } from "./Estaciones";
import type { ClinicaViva } from "./estado";
import { RegistroClinico } from "./RegistroClinico";
import { CitaGrooming, PacienteNuevo, ProponerHora, Recordatorios } from "./VentanasPanel";

type Pestana = "agenda" | "solicitudes" | "estaciones" | "cobro";
const TEMA = { tinta: "#0F172A", linea: "#E2E8F0", radio: "1.1rem" };
type Abierta = { tipo: "paciente" | "grooming" | "recordatorios" } | { tipo: "registro"; mascotaId?: string } | { tipo: "proponer"; cita: Cita } | null;

export function Panel({ clinica, dia, alDia, alAvisar }: { clinica: ClinicaViva; dia: Dia; alDia: (d: Dia) => void; alAvisar: (texto: string, alerta?: boolean) => void }) {
  const [abierta, setAbierta] = useState<Abierta>(null);
  const [pestana, setPestana] = useState<Pestana>(() => (clinica.porAtender ? "solicitudes" : "agenda"));
  const ventana = { clinica, alAvisar, alCerrar: () => setAbierta(null) };

  function cambiarEstado(cita: Cita, estado: Estado) {
    const nombre = clinica.mascota(cita.mascotaId)?.nombre;
    if (!clinica.cambiarEstado(cita.id, estado)) {
      const lleno = SERVICIOS[cita.servicio].area === "grooming" ? "La estación de grooming está llena" : "Los dos consultorios están ocupados";
      alAvisar(`${lleno}. Marca una mascota como lista primero.`, true);
      return;
    }
    alAvisar(`${nombre}: ${ESTADOS[estado].panel.toLowerCase()}.`);
  }

  return (
    <div className="hv-ancho !max-w-[90rem] py-6">
      <div>
        <h1 className="text-2xl font-extrabold">Panel Veterinaria</h1>
        <p className="text-sm first-letter:uppercase">{fechaLarga(hoyIso())}</p>
      </div>

      <div className="mt-5">
        <Kpis
          tema={TEMA}
          items={[
            { etiqueta: "Pacientes hoy", valor: clinica.kpis.pacientes, nota: "en la agenda del día" },
            { etiqueta: "En grooming ahora", valor: clinica.kpis.enGrooming, nota: "en estación" },
            { etiqueta: "Ingresos del día", valor: qz(clinica.kpis.ingresos), nota: `${clinica.porCobrar.length} por cobrar` },
            { etiqueta: "Vacunas por vencer", valor: clinica.porVencer.length, nota: "esta semana" },
          ]}
        />
        <Atajos
          tema={TEMA}
          items={[
            { texto: "Registrar paciente nuevo", Icono: UserPlus, alTocar: () => setAbierta({ tipo: "paciente" }) },
            { texto: "Registrar atención clínica", Icono: Stethoscope, alTocar: () => setAbierta({ tipo: "registro" }) },
            { texto: "Nueva cita de grooming", Icono: Scissors, alTocar: () => setAbierta({ tipo: "grooming" }) },
            { texto: "Recordar vacunas por WhatsApp", Icono: BellRing, alTocar: () => setAbierta({ tipo: "recordatorios" }) },
          ]}
        />
        <Modulos
          tema={TEMA}
          actual={pestana}
          alCambiar={setPestana}
          items={[
            { id: "agenda", nombre: "Agenda" },
            { id: "solicitudes", nombre: "Solicitudes", cuenta: clinica.porAtender },
            { id: "estaciones", nombre: "Estaciones" },
            { id: "cobro", nombre: "Cobro", cuenta: clinica.porCobrar.length },
          ]}
        />
        {pestana === "agenda" && <Agenda clinica={clinica} dia={dia} alDia={alDia} alEstado={cambiarEstado} />}
        {pestana === "solicitudes" && <Bandeja clinica={clinica} alAvisar={alAvisar} alProponer={(cita) => setAbierta({ tipo: "proponer", cita })} />}
        {pestana === "estaciones" && <Estaciones clinica={clinica} alEstado={cambiarEstado} alRegistrar={(mascotaId) => setAbierta({ tipo: "registro", mascotaId })} />}
        {pestana === "cobro" && (
          <div className="mx-auto max-w-2xl">
            <CobroRapido clinica={clinica} alAvisar={alAvisar} />
          </div>
        )}
      </div>

      {abierta?.tipo === "paciente" && <PacienteNuevo {...ventana} />}
      {abierta?.tipo === "grooming" && <CitaGrooming {...ventana} />}
      {abierta?.tipo === "recordatorios" && <Recordatorios {...ventana} />}
      {abierta?.tipo === "registro" && <RegistroClinico {...ventana} mascotaInicial={abierta.mascotaId} />}
      {abierta?.tipo === "proponer" && <ProponerHora {...ventana} cita={abierta.cita} />}
    </div>
  );
}
