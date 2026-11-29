import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Modal } from "@/components/Modal";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/data/site";

const GIROS = ["Clínica o salud", "Distribuidora", "Comercio o ferretería", "Club o membresías", "Veterinaria", "Planilla y RR.HH.", "Otro"];
const HERRAMIENTAS = ["Excel", "Papel o cuadernos", "Chats de WhatsApp", "Otro sistema"];

function Opcion({ texto, elegida, alTocar }: { texto: string; elegida: boolean; alTocar: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={elegida}
      onClick={alTocar}
      className={`min-h-10 rounded-full border px-3.5 text-[0.87rem] font-semibold transition-colors ${elegida ? "border-[#09090B] bg-[#09090B] text-white" : "border-slate-300 bg-white text-slate-700 hover:border-[#2563EB]"}`}
    >
      {texto}
    </button>
  );
}

export function Diagnostico({ abierto, alCerrar }: { abierto: boolean; alCerrar: () => void }) {
  const [empresa, setEmpresa] = useState("");
  const [giro, setGiro] = useState("");
  const [herramientas, setHerramientas] = useState<string[]>([]);

  const mensaje = [
    "Hola, Joshua. Quiero agendar un diagnóstico operativo para mi empresa.",
    empresa.trim() && `Empresa: ${empresa.trim()}`,
    giro && `Giro: ${giro}`,
    herramientas.length > 0 && `Hoy lo llevamos en: ${herramientas.join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n");

  const alternar = (herramienta: string) =>
    setHerramientas((actuales) => (actuales.includes(herramienta) ? actuales.filter((h) => h !== herramienta) : [...actuales, herramienta]));

  return (
    <Modal abierto={abierto} alCerrar={alCerrar} titulo="Agendar diagnóstico">
      <div className="p-6 sm:p-8">
        <h2 className="pr-10 text-[1.6rem] font-extrabold">Diagnóstico operativo sin costo</h2>
        <p className="mt-2 text-[0.93rem] text-slate-600">Con estos tres datos la conversación empieza en lo importante. Todos son opcionales.</p>

        <label className="mt-6 block text-[0.9rem] font-bold text-[#0F172A]">
          Nombre de su empresa
          <input
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
            autoComplete="organization"
            className="mt-1.5 h-12 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 font-normal"
          />
        </label>

        <fieldset className="mt-5">
          <legend className="text-[0.9rem] font-bold text-[#0F172A]">Giro del negocio</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {GIROS.map((g) => (
              <Opcion key={g} texto={g} elegida={giro === g} alTocar={() => setGiro(giro === g ? "" : g)} />
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-[0.9rem] font-bold text-[#0F172A]">Dónde lleva hoy la operación</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {HERRAMIENTAS.map((h) => (
              <Opcion key={h} texto={h} elegida={herramientas.includes(h)} alTocar={() => alternar(h)} />
            ))}
          </div>
        </fieldset>

        <a href={whatsappLink(mensaje)} target="_blank" rel="noopener noreferrer" onClick={alCerrar} className="jz-boton jz-boton-verde mt-7 w-full">
          <MessageCircle size={19} aria-hidden /> Continuar en WhatsApp
        </a>
        <p className="mt-3 text-center text-[0.82rem] text-slate-500">Se abre WhatsApp al {WHATSAPP_DISPLAY} con el mensaje listo para enviar.</p>
      </div>
    </Modal>
  );
}
