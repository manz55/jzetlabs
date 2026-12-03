import { useState } from "react";
import { CalendarPlus, Eye, MessageCircle } from "lucide-react";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { fechaLarga, hoyIso } from "./agenda";
import { AgendaClinica } from "./AgendaClinica";
import { aroPorId, qz } from "./datos";
import { EditorRapido, type PestanaEditor } from "./Editor";
import type { ClinicaViva } from "./estado";
import { FormularioCita, type Seleccion } from "./FormularioCita";
import { Ventana } from "./Piezas";
import { enlaceWhatsApp } from "./recetas";

type Props = {
  clinica: ClinicaViva;
  activo: string;
  alElegir: (id: string) => void;
  alAvisar: (texto: string, alerta?: boolean) => void;
};

const TEMA = { tinta: "#0F172A", linea: "#E2E8F0", radio: "1rem" };
type ModuloOptica = "agenda" | "editor";

function AvisosDeLentes({ clinica }: { clinica: ClinicaViva }) {
  if (!clinica.listas.length) return <p>No hay lentes listos por entregar. Marca una orden como “Listos para entrega” y aparecerá aquí.</p>;
  return (
    <ul className="grid gap-3">
      {clinica.listas.map((o) => {
        const nombre = clinica.paciente(o.pacienteId)?.nombre ?? "";
        const saldo = o.total - o.abonado;
        const mensaje = `Hola, ${nombre.split(" ")[0]}. Tus lentes (aro ${aroPorId(o.aroId)?.nombre}, ${o.lente}, orden ${o.id}) ya están listos para entrega en CLARAVISTA, Plaza Médica zona 10. ${saldo ? `Saldo pendiente: ${qz(saldo)}.` : "Tu orden está pagada."} Horario: lunes a viernes 8:00 a 18:00 y sábado 8:00 a 13:00.`;
        return (
          <li key={o.id} className="rounded-2xl border border-[#E2E8F0] p-4">
            <p className="text-sm font-extrabold tabular-nums text-[#0F172A]">
              {nombre}, {o.id}
            </p>
            <p className="mt-2 rounded-xl bg-[#F1F5F9] p-3 text-sm">{mensaje}</p>
            <a href={enlaceWhatsApp(mensaje)} target="_blank" rel="noopener noreferrer" onClick={() => clinica.marcarAvisada(o.id)} className={`cv-boton mt-3 w-full ${o.avisada ? "cv-linea" : "cv-zafiro"}`}>
              <MessageCircle size={17} aria-hidden /> {o.avisada ? "Avisado, enviar de nuevo" : "Abrir WhatsApp"}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function Panel({ clinica, activo, alElegir, alAvisar }: Props) {
  const [ventana, setVentana] = useState<"cita" | "avisos" | null>(null);
  const [pestana, setPestana] = useState<PestanaEditor>("graduacion");
  const [enfoque, setEnfoque] = useState(0);
  const [seleccion, setSeleccion] = useState<Seleccion>({ servicio: "visual", area: "" });
  const [modulo, setModulo] = useState<ModuloOptica>("agenda");

  function mostrarEditor() {
    setModulo("editor");
    mostrarModulos();
  }

  function elegirDeAgenda(id: string, tipo: "cita" | "orden") {
    alElegir(id);
    setEnfoque(0);
    setPestana(tipo === "orden" ? "entrega" : "graduacion");
    mostrarEditor();
  }

  function actualizarGraduacion() {
    setPestana("graduacion");
    setEnfoque((n) => n + 1);
    mostrarEditor();
  }

  return (
    <div className="cv-ancho !max-w-[90rem] py-6">
      <div>
        <h1 className="text-3xl">Panel Clínica y Taller</h1>
        <p className="text-sm first-letter:uppercase">{fechaLarga(hoyIso())}</p>
      </div>

      <div className="mt-5">
        <Kpis
          tema={TEMA}
          items={[
            { etiqueta: "Consultas hoy", valor: clinica.kpis.consultas, nota: "en la agenda del día" },
            { etiqueta: "Lentes en taller óptico", valor: clinica.kpis.enTaller, nota: "en proceso" },
            { etiqueta: "Cobrado hoy", valor: qz(clinica.kpis.cobrado), nota: "consultas y órdenes" },
            { etiqueta: "Listos para entrega", valor: clinica.kpis.listas, nota: "avisar al paciente" },
          ]}
        />
        <Atajos
          tema={TEMA}
          items={[
            { texto: "Nueva cita en recepción", Icono: CalendarPlus, alTocar: () => setVentana("cita") },
            { texto: "Actualizar graduación OD/OI", Icono: Eye, alTocar: actualizarGraduacion },
            { texto: "Avisar lentes listos", Icono: MessageCircle, alTocar: () => setVentana("avisos") },
          ]}
        />
        <Modulos
          tema={TEMA}
          actual={modulo}
          alCambiar={setModulo}
          items={[
            { id: "agenda", nombre: "Agenda y taller" },
            { id: "editor", nombre: "Graduación y entrega", cuenta: clinica.kpis.listas },
          ]}
        />
        {modulo === "agenda" && <AgendaClinica clinica={clinica} activo={activo} alElegir={elegirDeAgenda} alAvisar={alAvisar} />}
        {modulo === "editor" && (
          <section aria-label="Editor de graduación y entrega" className="mx-auto min-w-0 max-w-3xl">
            <EditorRapido
              clinica={clinica}
              activo={activo}
              pestana={pestana}
              enfoque={enfoque}
              alElegir={(id) => {
                setEnfoque(0);
                alElegir(id);
              }}
              alPestana={(p) => {
                setEnfoque(0);
                setPestana(p);
              }}
              alAvisar={alAvisar}
            />
          </section>
        )}
      </div>

      {ventana === "cita" && (
        <Ventana titulo="Nueva cita en recepción" alCerrar={() => setVentana(null)}>
          <FormularioCita
            clinica={clinica}
            seleccion={seleccion}
            alSeleccionar={setSeleccion}
            origen="recepcion"
            alAgendar={(cita) => {
              alElegir(cita.pacienteId);
              setVentana(null);
              alAvisar("Cita registrada. Ya aparece en la agenda y en Mi Receta Visual.");
            }}
          />
        </Ventana>
      )}
      {ventana === "avisos" && (
        <Ventana titulo="Lentes listos por avisar" alCerrar={() => setVentana(null)}>
          <AvisosDeLentes clinica={clinica} />
        </Ventana>
      )}
    </div>
  );
}
