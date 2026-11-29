import type { FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import { Modal } from "@/components/Modal";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/data/site";

const CAMPOS = [
  { nombre: "nombre", etiqueta: "Nombre", tipo: "text", autocompletar: "name", patron: undefined },
  { nombre: "negocio", etiqueta: "Negocio", tipo: "text", autocompletar: "organization", patron: undefined },
  { nombre: "telefono", etiqueta: "Teléfono", tipo: "tel", autocompletar: "tel", patron: "[0-9+\\(\\) \\-]{8,18}" },
];

export function ModalLlamada({ abierto, proyecto, alCerrar }: { abierto: boolean; proyecto: string; alCerrar: () => void }) {
  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const renglones = CAMPOS.map(({ nombre, etiqueta }) => `${etiqueta}: ${String(datos.get(nombre) ?? "").trim()}`);
    const mensaje = ["Hola, Joshua. Quiero agendar una llamada de 15 minutos.", `Proyecto: ${proyecto}`, ...renglones].join("\n");
    window.open(whatsappLink(mensaje), "_blank", "noopener,noreferrer");
    alCerrar();
  }

  return (
    <Modal abierto={abierto} alCerrar={alCerrar} titulo="Agendar llamada de 15 min" ancho="sm:w-[min(28rem,92vw)]">
      <form onSubmit={enviar} className="p-6 sm:p-8">
        <h2 className="pr-10 text-[1.5rem] font-extrabold">Llamada de 15 minutos</h2>
        <p className="mt-2 text-[0.93rem] text-slate-600">Deje sus datos y se abre WhatsApp con el mensaje listo para enviar.</p>
        {CAMPOS.map(({ nombre, etiqueta, tipo, autocompletar, patron }) => (
          <label key={nombre} className="mt-4 block text-[0.9rem] font-bold text-[#09090B]">
            {etiqueta}
            <input
              name={nombre}
              type={tipo}
              autoComplete={autocompletar}
              pattern={patron}
              title={patron ? "Escriba un número de al menos 8 dígitos" : undefined}
              required
              maxLength={60}
              className="mt-1.5 h-12 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 font-medium tabular-nums focus:border-[#1D4ED8]"
            />
          </label>
        ))}
        <button type="submit" className="jz-boton jz-boton-verde mt-6 w-full">
          <MessageCircle size={20} aria-hidden /> Enviar por WhatsApp
        </button>
        <p className="mt-3 text-center text-[0.82rem] tabular-nums text-slate-500">{WHATSAPP_DISPLAY}</p>
      </form>
    </Modal>
  );
}
