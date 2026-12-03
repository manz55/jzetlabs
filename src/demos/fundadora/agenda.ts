import { CUPOS_TALLER, HORAS, oferta, type Modalidad, type OfertaId } from "./datos";

export type Pago = "Transferencia BI" | "Transferencia BAC" | "VisaCuotas 3" | "VisaCuotas 6";
export type Material = "libro" | "planner" | "carpeta";

export type Orden = {
  codigo: string;
  ofertaId: OfertaId;
  cantidad: number;
  fecha: string | null;
  hora: string | null;
  modalidad: Modalidad | null;
  envio: string | null;
  nombre: string;
  empresa: string;
  whatsapp: string;
  nit: string;
  pago: Pago;
  pagadaEl: string | null;
  cerrada: boolean;
  creada: string;
};

export type Pendiente = { id: string; texto: string; fecha: string; hora: string; hecho: boolean };
export type TipoNota = "Clienta" | "Conferencia" | "Acuerdo";
export type Nota = { id: string; tipo: TipoNota; texto: string; fecha: string; fijada: boolean };

export type Oficina = {
  sembrada: string;
  ordenes: Orden[];
  bloqueadas: string[];
  inventario: Record<Material, number>;
  pendientes: Pendiente[];
  notas: Nota[];
};

export const MATERIALES: { id: Material; nombre: string; uso: string }[] = [
  { id: "libro", nombre: "Libro Dirigir sin apagar fuegos", uso: "Va dentro del Kit Ejecutivo" },
  { id: "planner", nombre: "Planner trimestral físico", uso: "Va dentro del Kit Ejecutivo" },
  { id: "carpeta", nombre: "Carpetas impresas del taller", uso: "Material para el taller de zona 10" },
];
export const MINIMO = 5;

const dos = (n: number) => String(n).padStart(2, "0");
export const aIso = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const hoyIso = () => aIso(new Date());
const deIso = (iso: string) => new Date(`${iso}T12:00:00`);

export function sumarDias(iso: string, dias: number) {
  const d = deIso(iso);
  d.setDate(d.getDate() + dias);
  return aIso(d);
}

export const fechaCorta = (iso: string) => iso.split("-").reverse().join("/");
export const horaFecha = (hora: string, iso: string) => `${hora}, ${fechaCorta(iso)}`;
export const diaSemana = (iso: string) => deIso(iso).toLocaleDateString("es-GT", { weekday: "short" }).replace(".", "");
export const diaMes = (iso: string) => deIso(iso).toLocaleDateString("es-GT", { day: "numeric", month: "short" }).replace(".", "");
export const fechaLarga = (iso: string) => deIso(iso).toLocaleDateString("es-GT", { weekday: "long", day: "numeric", month: "long" });
export const quetzales = (n: number) => `Q${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
export const total = (o: Orden) => oferta(o.ofertaId).precio * o.cantidad;

export function diasHabiles(desde: string, cuantos: number) {
  const dias: string[] = [];
  for (let i = 1; dias.length < cuantos; i++) {
    const iso = sumarDias(desde, i);
    const semana = deIso(iso).getDay();
    if (semana !== 0 && semana !== 6) dias.push(iso);
  }
  return dias;
}

export function fechaTaller(oficina: Oficina) {
  let iso = sumarDias(oficina.sembrada, 7);
  while (deIso(iso).getDay() !== 6) iso = sumarDias(iso, 1);
  return { fecha: iso, hora: "08:30" };
}

export const cuposVendidos = (o: Oficina) => o.ordenes.filter((r) => r.ofertaId === "taller").reduce((n, r) => n + r.cantidad, 0);
export const cuposLibres = (o: Oficina) => (o.bloqueadas.includes(fechaTaller(o).fecha) ? 0 : Math.max(0, CUPOS_TALLER - cuposVendidos(o)));
export const kitsDisponibles = (o: Oficina) => Math.min(o.inventario.libro, o.inventario.planner);

export const horaOcupada = (o: Oficina, fecha: string, hora: string) => o.ordenes.some((r) => r.fecha === fecha && r.hora === hora && oferta(r.ofertaId).tipo === "sesion");
export const horasLibres = (o: Oficina, fecha: string) => (o.bloqueadas.includes(fecha) ? [] : HORAS.filter((h) => !horaOcupada(o, fecha, h)));

export function disponible(o: Oficina, orden: Pick<Orden, "ofertaId" | "cantidad" | "fecha" | "hora">) {
  const tipo = oferta(orden.ofertaId).tipo;
  if (tipo === "kit") return orden.cantidad <= kitsDisponibles(o);
  if (tipo === "taller") return orden.cantidad <= cuposLibres(o);
  return horasLibres(o, orden.fecha ?? "").includes(orden.hora ?? "");
}

export function codigoNuevo(ordenes: Orden[]) {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let codigo = "";
  do codigo = "CV-" + Array.from({ length: 5 }, () => letras[Math.floor(Math.random() * letras.length)]).join("");
  while (ordenes.some((o) => o.codigo === codigo));
  return codigo;
}
