import { useState } from "react";
import type { Mensaje } from "./gemini";
import { useGuardado } from "./guardado";

export type Conversacion = { id: string; mensajes: Mensaje[] };

const nueva = (mensajes: Mensaje[] = []): Conversacion => ({ id: crypto.randomUUID(), mensajes });

function inicial() {
  const anterior = localStorage.getItem("asistente.chat.v1");
  const primera = nueva(anterior ? (JSON.parse(anterior) as Mensaje[]) : []);
  return { lista: [primera], activa: primera.id };
}

export const tituloDe = (c: Conversacion) => c.mensajes.find((m) => m.autor === "yo")?.texto.slice(0, 60) ?? "Chat nuevo";

export function useChats() {
  const [primeros] = useState(inicial);
  const [chats, setChats] = useGuardado("asistente.chats.v1", primeros);
  const actual = chats.lista.find((c) => c.id === chats.activa) ?? chats.lista[0];

  return {
    lista: chats.lista,
    actual,
    guardarMensajes: (mensajes: Mensaje[]) =>
      setChats((previo) => ({ ...previo, lista: previo.lista.map((c) => (c.id === actual.id ? { ...c, mensajes } : c)) })),
    abrir: (id: string) => setChats((previo) => ({ ...previo, activa: id })),
    crear: () =>
      setChats((previo) => {
        const vacia = previo.lista.find((c) => !c.mensajes.length) ?? nueva();
        return { lista: [vacia, ...previo.lista.filter((c) => c.id !== vacia.id)], activa: vacia.id };
      }),
    borrar: (id: string) =>
      setChats((previo) => {
        const resto = previo.lista.filter((c) => c.id !== id);
        const lista = resto.length ? resto : [nueva()];
        return { lista, activa: previo.activa === id ? lista[0].id : previo.activa };
      }),
  };
}
