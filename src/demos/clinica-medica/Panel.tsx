import { useState } from "react";
import { CalendarPlus, FlaskConical, MessageCircle, TestTubes } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { AgendaDelDia, type Dia } from "./AgendaDelDia";
import { fechaLarga, hoyIso, qz, type Cita } from "./datos";
import type { Altamira } from "./estado";
import { Publicar, type Modo } from "./Publicar";
import { Cobrar, EnviarResultados, IngresarMuestra, NuevaCita } from "./VentanasPanel";

const TEMA = { tinta: "#0f2a5c", linea: "#dbe4f3" };
type ModuloMedico = "agenda" | "publicar";

type Abierta = { tipo: "cita" | "muestra" | "enviar" } | { tipo: "cobro"; cita: Cita } | null;

type Props = {
  clinica: Altamira;
  dia: Dia;
  alDia: (d: Dia) => void;
  resaltada: string;
  alResaltar: (cita: Cita) => void;
  alAvisar: (texto: string, alerta?: boolean) => void;
  alPublicado: (texto: string, pacienteId: string) => void;
};

export function Panel({ clinica, dia, alDia, resaltada, alResaltar, alAvisar, alPublicado }: Props) {
  const [abierta, setAbierta] = useState<Abierta>(null);
  const [modo, setModo] = useState<Modo>("resultado");
  const ventana = { clinica, alAvisar, alCerrar: () => setAbierta(null) };
  const [modulo, setModulo] = useState<ModuloMedico>("agenda");
  const abrirPublicar = (destino: Modo) => {
    setModo(destino);
    setModulo("publicar");
    mostrarModulos();
  };

  return (
    <div className="cm-ancho !max-w-[92rem] py-6">
      <div>
        <h1 className="text-3xl">Panel Médico y Caja</h1>
        <p className="text-sm first-letter:uppercase">{fechaLarga(hoyIso())}</p>
      </div>

      <Kpis
        tema={TEMA}
        items={[
          { etiqueta: "Consultas hoy", valor: clinica.kpis.consultas, nota: "en la agenda del día" },
          { etiqueta: "Muestras en laboratorio", valor: clinica.kpis.muestras, nota: "pendientes de resultado" },
          { etiqueta: "Cobrado hoy", valor: qz(clinica.kpis.cobrado), nota: "pagos registrados" },
          { etiqueta: "Pendiente por seguro", valor: qz(clinica.kpis.porSeguro), nota: "por liquidar" },
        ]}
      />
      <Atajos
        tema={TEMA}
        items={[
          { texto: "Nueva cita en recepción", Icono: CalendarPlus, alTocar: () => setAbierta({ tipo: "cita" }) },
          { texto: "Ingresar muestra de laboratorio", Icono: TestTubes, alTocar: () => setAbierta({ tipo: "muestra" }) },
          { texto: "Publicar resultado de lab", Icono: FlaskConical, alTocar: () => abrirPublicar("resultado") },
          { texto: `Enviar resultados listos (${clinica.porEnviar.length})`, Icono: MessageCircle, alTocar: () => setAbierta({ tipo: "enviar" }) },
        ]}
      />
      <Modulos
        tema={TEMA}
        actual={modulo}
        alCambiar={setModulo}
        items={[
          { id: "agenda", nombre: "Agenda y órdenes" },
          { id: "publicar", nombre: "Resultados y recetas" },
        ]}
      />

      {modulo === "agenda" ? (
        <AgendaDelDia clinica={clinica} dia={dia} alDia={alDia} resaltada={resaltada} alCobrar={(cita) => setAbierta({ tipo: "cobro", cita })} alAvisar={alAvisar} />
      ) : (
        <div className="max-w-2xl">
          <Publicar clinica={clinica} modo={modo} alModo={setModo} alPublicar={alPublicado} />
        </div>
      )}

      {abierta?.tipo === "cita" && <NuevaCita {...ventana} alCreada={alResaltar} />}
      {abierta?.tipo === "muestra" && <IngresarMuestra {...ventana} />}
      {abierta?.tipo === "enviar" && <EnviarResultados {...ventana} />}
      {abierta?.tipo === "cobro" && <Cobrar {...ventana} cita={abierta.cita} />}
    </div>
  );
}
