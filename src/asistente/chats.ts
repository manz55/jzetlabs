import { useEffect, useState } from "react";
import { borrarFoto, guardarFoto, leerFoto } from "./fotos";
import type { Foto, Mensaje } from "./gemini";
import { useGuardado } from "./guardado";

export type Conversacion = { id: string; mensajes: Mensaje[] };

const nueva = (mensajes: Mensaje[] = []): Conversacion => ({ id: crypto.randomUUID(), mensajes });

function inicial() {
  const anterior = localStorage.getItem("asistente.chat.v1");
  const primera = nueva(anterior ? (JSON.parse(anterior) as Mensaje[]) : []);
  return { lista: [primera], activa: primera.id };
}

const sinImagen = (_campo: string, dato: unknown) => {
  const foto = dato as Partial<Foto> | null;
  return foto?.id && foto.tipo && foto.datos ? { id: foto.id, tipo: foto.tipo } : dato;
};

async function completarFoto(foto: Foto): Promise<Foto> {
  if (foto.id) return foto.datos ? foto : { ...foto, datos: (await leerFoto(foto.id)) ?? "" };
  const id = crypto.randomUUID();
  await guardarFoto(id, foto.datos);
  return { ...foto, id };
}

export const tituloDe = (c: Conversacion) => c.mensajes.find((m) => m.autor === "yo")?.texto.slice(0, 60) ?? "Chat nuevo";

export function useChats() {
  const [primeros] = useState(inicial);
  const [chats, setChats] = useGuardado("asistente.chats.v1", primeros, sinImagen);
  const [iniciales] = useState(chats);
  const actual = chats.lista.find((c) => c.id === chats.activa) ?? chats.lista[0];

  useEffect(() => {
    const fotos = iniciales.lista.flatMap((c) => c.mensajes.flatMap((m) => (m.foto ? [m.foto] : [])));
    if (!fotos.length) return;
    Promise.all(fotos.map(async (f) => [f, await completarFoto(f)] as const))
      .then((pares) => {
        const completas = new Map(pares);
        setChats((previo) => ({
          ...previo,
          lista: previo.lista.map((c) => ({
            ...c,
            mensajes: c.mensajes.map((m) => (m.foto && completas.has(m.foto) ? { ...m, foto: completas.get(m.foto) } : m)),
          })),
        }));
      })
      .catch(() => {});
  }, [iniciales, setChats]);

  return {
    lista: chats.lista,
    actual,
    guardarMensajes: (id: string, mensajes: Mensaje[]) =>
      setChats((previo) => ({ ...previo, lista: previo.lista.map((c) => (c.id === id ? { ...c, mensajes } : c)) })),
    abrir: (id: string) => setChats((previo) => ({ ...previo, activa: id })),
    crear: () =>
      setChats((previo) => {
        const vacia = previo.lista.find((c) => !c.mensajes.length) ?? nueva();
        return { lista: [vacia, ...previo.lista.filter((c) => c.id !== vacia.id)], activa: vacia.id };
      }),
    borrar: (id: string) => {
      chats.lista
        .find((c) => c.id === id)
        ?.mensajes.forEach((m) => m.foto?.id && void borrarFoto(m.foto.id));
      setChats((previo) => {
        const resto = previo.lista.filter((c) => c.id !== id);
        const lista = resto.length ? resto : [nueva()];
        return { lista, activa: previo.activa === id ? lista[0].id : previo.activa };
      });
    },
  };
}
