const PATRON =
  /(?<cadena>"[^"]*"|`[^`]*`)|(?<reservada>\b(?:export|const|function|return|type|keyof|typeof)\b)|(?<tipo>\b(?:number|string|Linea)\b)|(?<numero>\b\d+(?:\.\d+)?\b)|(?<funcion>\b[A-Za-z_]\w*(?=\())/g;

const COLORES: Record<string, string> = {
  cadena: "text-emerald-300",
  reservada: "text-blue-300",
  tipo: "text-sky-200",
  numero: "text-amber-200",
  funcion: "text-white font-semibold",
};

export type Fragmento = { texto: string; color: string; inicio: number };

export function resaltar(codigo: string): Fragmento[] {
  const fragmentos: Fragmento[] = [];
  let leido = 0;
  const agregar = (texto: string, color: string) => {
    if (!texto) return;
    fragmentos.push({ texto, color, inicio: leido });
    leido += texto.length;
  };

  for (const hallazgo of codigo.matchAll(PATRON)) {
    agregar(codigo.slice(leido, hallazgo.index), "");
    const [clase] = Object.entries(hallazgo.groups ?? {}).find(([, valor]) => valor !== undefined) ?? [""];
    agregar(hallazgo[0], COLORES[clase] ?? "");
  }
  agregar(codigo.slice(leido), "");

  return fragmentos;
}
