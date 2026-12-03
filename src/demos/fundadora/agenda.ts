import { HORAS, NOMBRES_CLIENTAS, SERVICIOS, servicio, type Modalidad, type ServicioId } from "./datos";

export type Pago = "Transferencia BI" | "Transferencia BAC" | "VisaCuotas 3" | "VisaCuotas 6";

export type Reserva = {
  codigo: string;
  servicioId: ServicioId;
  fecha: string;
  hora: string;
  nombre: string;
  whatsapp: string;
  pago: Pago;
  modalidad: Modalidad | null;
  pagada: boolean;
};

export type Agenda = { sembrada: string; reservas: Reserva[]; bloqueadas: string[] };

const dos = (n: number) => String(n).padStart(2, "0");
export const aIso = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const deIso = (iso: string) => new Date(`${iso}T12:00:00`);

export function sumarDias(iso: string, dias: number) {
  const d = deIso(iso);
  d.setDate(d.getDate() + dias);
  return aIso(d);
}

export const fechaCorta = (iso: string) => iso.split("-").reverse().join("/");
export const horaFecha = (hora: string, iso: string) => `${hora}, ${fechaCorta(iso)}`;
export const diaSemana = (iso: string) => deIso(iso).toLocaleDateString("es-GT", { weekday: "short" }).replace(".", "");
export const diaMes = (iso: string) => deIso(iso).toLocaleDateString("es-GT", { day: "numeric", month: "short" }).replace(".", "");
export const quetzales = (n: number) => `Q${n.toLocaleString("en-US")}`;

export function diasHabiles(desde: string, cuantos: number) {
  const dias: string[] = [];
  for (let i = 1; dias.length < cuantos; i++) {
    const iso = sumarDias(desde, i);
    const semana = deIso(iso).getDay();
    if (semana !== 0 && semana !== 6) dias.push(iso);
  }
  return dias;
}

function proximoDia(desde: string, diaBuscado: number, margen: number) {
  let iso = sumarDias(desde, margen);
  while (deIso(iso).getDay() !== diaBuscado) iso = sumarDias(iso, 1);
  return iso;
}

export function fechaTaller(agenda: Agenda, id: ServicioId) {
  return id === "taller-precios"
    ? { fecha: proximoDia(agenda.sembrada, 6, 5), hora: "09:00" }
    : { fecha: proximoDia(agenda.sembrada, 3, 3), hora: "19:00" };
}

export const cuposVendidos = (agenda: Agenda, id: ServicioId) => agenda.reservas.filter((r) => r.servicioId === id).length;
export const cuposLibres = (agenda: Agenda, id: ServicioId) => Math.max(0, (servicio(id).cupos ?? 0) - cuposVendidos(agenda, id));

export const horaOcupada = (agenda: Agenda, fecha: string, hora: string) =>
  agenda.reservas.some((r) => r.fecha === fecha && r.hora === hora && servicio(r.servicioId).tipo === "sesion");

export const horasLibres = (agenda: Agenda, fecha: string) =>
  agenda.bloqueadas.includes(fecha) ? [] : HORAS.filter((h) => !horaOcupada(agenda, fecha, h));

export function disponible(agenda: Agenda, id: ServicioId, fecha: string, hora: string) {
  if (servicio(id).tipo === "sesion") return horasLibres(agenda, fecha).includes(hora);
  return !agenda.bloqueadas.includes(fecha) && cuposLibres(agenda, id) > 0;
}

export function codigoNuevo(reservas: Reserva[]) {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let codigo = "";
  do codigo = "VM-" + Array.from({ length: 5 }, () => letras[Math.floor(Math.random() * letras.length)]).join("");
  while (reservas.some((r) => r.codigo === codigo));
  return codigo;
}

export function agendaInicial(hoy: string): Agenda {
  const agenda: Agenda = { sembrada: hoy, reservas: [], bloqueadas: [] };
  const dias = diasHabiles(hoy, 12);
  const pagos: Pago[] = ["Transferencia BI", "VisaCuotas 3", "Transferencia BAC", "VisaCuotas 6"];
  const agregar = (servicioId: ServicioId, fecha: string, hora: string, pagada: boolean) => {
    const n = agenda.reservas.length;
    agenda.reservas.push({
      codigo: codigoNuevo(agenda.reservas),
      servicioId,
      fecha,
      hora,
      nombre: NOMBRES_CLIENTAS[n % NOMBRES_CLIENTAS.length],
      whatsapp: `${5000 + ((n * 137) % 900)} ${1000 + ((n * 719) % 9000)}`,
      pago: pagos[n % pagos.length],
      modalidad: servicio(servicioId).tipo === "sesion" ? (n % 2 ? "Videollamada" : "Presencial en zona 10") : null,
      pagada,
    });
  };
  agregar("diagnostico", dias[0], "09:00", true);
  agregar("mentoria", dias[0], "14:30", true);
  agregar("marca", dias[1], "10:30", false);
  agregar("diagnostico", dias[2], "16:00", true);
  agregar("mentoria", dias[3], "09:00", false);
  agregar("diagnostico", dias[5], "14:30", true);
  const vendidos: Record<string, number> = { "taller-precios": 11, "taller-whatsapp": 12 };
  SERVICIOS.filter((s) => s.tipo === "taller").forEach((s) => {
    const { fecha, hora } = fechaTaller(agenda, s.id);
    for (let i = 0; i < vendidos[s.id]; i++) agregar(s.id, fecha, hora, i % 5 !== 4);
  });
  return agenda;
}
