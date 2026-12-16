import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { hora, type Mensaje } from "./modelos";

export function Hilo({ mensajes, propio, alEnviar, marcador }: { mensajes: Mensaje[]; propio: Mensaje["de"]; alEnviar: (texto: string) => void; marcador: string }) {
  const [texto, setTexto] = useState("");
  const fin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    fin.current?.parentElement?.scrollTo({ top: fin.current.offsetTop });
  }, [mensajes.length]);
  return (
    <div className="grid gap-3">
      <div className="grid max-h-64 content-start gap-2 overflow-y-auto rounded-md border border-[var(--borde)] bg-white p-3" role="log" aria-label="Mensajes">
        {mensajes.map((m) => (
          <p key={m.id} className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${m.de === propio ? "justify-self-end bg-[#dbe6fb] text-[var(--tinta)]" : "justify-self-start bg-[#f1efea] text-[var(--tinta)]"}`}>
            {m.texto}
            <span className="cl-cifra mt-1 block text-[10px] text-[var(--texto)]">{hora(m.ts)}</span>
          </p>
        ))}
        {!mensajes.length && <p className="text-xs">Aún no hay mensajes.</p>}
        <div ref={fin} />
      </div>
      <form className="flex items-end gap-2" onSubmit={(ev) => { ev.preventDefault(); if (!texto.trim()) return; alEnviar(texto.trim()); setTexto(""); }}>
        <label className="cl-campo min-w-0 flex-1"><span className="sr-only">{marcador}</span><input value={texto} onChange={(x) => setTexto(x.target.value)} placeholder={marcador} /></label>
        <button type="submit" disabled={!texto.trim()} className="cl-boton"><Send size={16} strokeWidth={1.5} aria-hidden /> Enviar</button>
      </form>
    </div>
  );
}
