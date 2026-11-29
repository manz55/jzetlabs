const TONOS = {
  neutro: "border-slate-200 bg-slate-100 text-slate-600",
  pendiente: "border-amber-200 bg-amber-50 text-amber-800",
  proceso: "border-blue-200 bg-blue-50 text-blue-700",
  listo: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

export type Tono = keyof typeof TONOS;

export function Estado({ texto, tono }: { texto: string; tono: Tono }) {
  return <span className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 text-[0.7rem] font-bold transition-colors duration-300 ${TONOS[tono]}`}>{texto}</span>;
}
