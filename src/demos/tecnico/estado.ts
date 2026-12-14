import { useEffect, useState } from "react";
import {
  CAPACIDAD_FRANJA,
  EXISTENCIA_BAJA,
  REPUESTOS_INICIALES,
  buscarServicio,
  diaDesdeHoy,
  hoyIso,
  inicioDelDia,
  isoDia,
  horaInicio,
  type Franja,
  type Metodo,
  type Repuesto,
} from "./datos";

export type Estado = "Nueva" | "Agendada" | "En camino" | "Cotizada" | "Aprobada" | "Terminada";

export type Solicitud = {
  codigo: string;
  cliente: string;
  whatsapp: string;
  zona: string;
  servicioId: string;
  equipo: string;
  falla: string;
  fecha: string;
  franja: Franja;
  metodo: Metodo;
  estado: Estado;
  creada: number;
  propia: boolean;
  tecnicoId?: string;
  cotizacion?: number;
  total?: number;
  terminada?: number;
};

export type NuevaSolicitud = Pick<Solicitud, "cliente" | "whatsapp" | "zona" | "servicioId" | "equipo" | "falla" | "fecha" | "franja" | "metodo">;

type Taller = { sembrado: string; repuestos: Repuesto[]; solicitudes: Solicitud[] };

const ESTADOS_ABIERTOS: Estado[] = ["Nueva", "Agendada", "En camino", "Aprobada"];

function semillas(): Taller {
  const ahora = Date.now();
  const inicio = inicioDelDia();
  const hace = (minutos: number) => Math.max(ahora - minutos * 60_000, inicio + 60_000);
  const s = (
    codigo: string,
    cliente: string,
    whatsapp: string,
    zona: string,
    servicioId: string,
    equipo: string,
    falla: string,
    fecha: string,
    franja: Franja,
    metodo: Metodo,
    estado: Estado,
    creada: number,
    extra: Partial<Solicitud> = {},
  ): Solicitud => ({ codigo, cliente, whatsapp, zona, servicioId, equipo, falla, fecha, franja, metodo, estado, creada, propia: false, ...extra });
  const hoy = diaDesdeHoy(0);
  return {
    sembrado: hoyIso(),
    repuestos: REPUESTOS_INICIALES,
    solicitudes: [
      s("S-2041", "Lucía Barrientos", "5512 4471", "Zona 14", "diagnostico-aire", "Mini split Samsung de 12,000 BTU, sala", "Prende pero sopla aire tibio desde ayer.", hoy, "10:00 a 12:00", "Transferencia BI", "Nueva", hace(9)),
      s("S-2040", "Rodrigo Mazariegos", "4190 2288", "Mixco, Zona 1", "mantenimiento-aire", "Dos mini split LG, dormitorios", "Mantenimiento anual, gotea agua por la unidad interior.", diaDesdeHoy(1), "8:00 a 10:00", "Efectivo", "Nueva", hace(41)),
      s("S-2039", "Marta Cojulún", "5870 3315", "Zona 10", "diagnostico-refri", "Refrigeradora Mabe de dos puertas", "El congelador funciona pero abajo no enfría.", hoy, "8:00 a 10:00", "Tarjeta con Visanet", "En camino", hace(190), { tecnicoId: "edwin" }),
      s("S-2038", "Jorge Estrada", "3345 9012", "Villa Nueva, Zona 4", "recarga-gas", "Aire de ventana Carrier", "Ya no enfría como antes.", hoy, "8:00 a 10:00", "Efectivo", "Agendada", hace(240), { tecnicoId: "luis" }),
      s("S-2037", "Ana Lucía Pivaral", "4455 7061", "Zona 16, Cayalá", "diagnostico-lavadora", "Lavadora Whirlpool de carga frontal", "No desagua y marca error E21.", hoy, "14:00 a 16:00", "Transferencia BAC", "Agendada", hace(300), { tecnicoId: "marvin" }),
      s("S-2036", "Hotel Casa Naranjo", "2331 6070", "Zona 9", "instalacion-split", "Mini split inverter de 18,000 BTU", "Instalación en recepción, la unidad ya está en el local.", diaDesdeHoy(1), "10:00 a 12:00", "Transferencia BI", "Agendada", hace(420), { tecnicoId: "edwin" }),
      s("S-2035", "Gabriela Monzón", "5532 8840", "Zona 15, Vista Hermosa", "diagnostico-aire", "Aire de piso Daikin de 36,000 BTU", "Se apaga solo a los diez minutos.", diaDesdeHoy(-1), "16:00 a 18:00", "Transferencia BAC", "Cotizada", inicio - 20 * 3_600_000, { tecnicoId: "luis", cotizacion: 1180, propia: true }),
      s("S-2034", "Gabriela Monzón", "5532 8840", "Zona 15, Vista Hermosa", "mantenimiento-aire", "Mini split Mirage de 12,000 BTU", "Mantenimiento antes de la temporada de calor.", hoy, "16:00 a 18:00", "Tarjeta con Visanet", "Agendada", hace(130), { tecnicoId: "edwin", propia: true }),
      s("S-2033", "Gabriela Monzón", "5532 8840", "Zona 15, Vista Hermosa", "diagnostico-lavadora", "Secadora Samsung", "Hacía ruido al girar.", diaDesdeHoy(-6), "10:00 a 12:00", "Efectivo", "Terminada", inicio - 7 * 86_400_000, { tecnicoId: "marvin", cotizacion: 480, total: 480, terminada: inicio - 6 * 86_400_000 + 12 * 3_600_000, propia: true }),
      s("S-2032", "Óscar Pellecer", "4102 5599", "Zona 11", "recarga-gas", "Aire de ventana Panasonic", "Enfriaba poco.", hoy, "8:00 a 10:00", "Efectivo", "Terminada", hace(300), { tecnicoId: "marvin", total: 450, terminada: hace(150) }),
      s("S-2031", "Clínica Dental Sonrisa", "2366 4120", "Zona 13", "mantenimiento-aire", "Tres mini split Midea, clínica", "Mantenimiento trimestral.", hoy, "8:00 a 10:00", "Transferencia BI", "Terminada", hace(420), { tecnicoId: "edwin", total: 825, terminada: hace(75) }),
      s("S-2030", "Familia Orantes", "5611 0038", "Zona 4", "diagnostico-refri", "Refrigeradora LG side by side", "No hace hielo y gotea.", diaDesdeHoy(-1), "14:00 a 16:00", "Tarjeta con Visanet", "Terminada", inicio - 26 * 3_600_000, { tecnicoId: "edwin", cotizacion: 640, total: 640, terminada: inicio - 18 * 3_600_000 }),
    ],
  };
}

const LLAVE = "jzet-climatec-1";

function leer(): Taller {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Taller | null;
    if (guardado?.sembrado === hoyIso()) return guardado;
  } catch {
    return semillas();
  }
  return semillas();
}

export const esAbierta = (s: Solicitud) => s.estado !== "Terminada";

export function useTaller() {
  const [t, setT] = useState(leer);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(t));
    } catch {
      return;
    }
  }, [t]);

  const hoy = hoyIso();
  const delDia = (ms?: number) => ms !== undefined && isoDia(new Date(ms)) === hoy;
  const cambiar = (codigo: string, cambio: (s: Solicitud) => Solicitud) =>
    setT((x) => ({ ...x, solicitudes: x.solicitudes.map((s) => (s.codigo === codigo ? cambio(s) : s)) }));

  const ocupadas = (fecha: string, franja: Franja) => t.solicitudes.filter((s) => esAbierta(s) && s.fecha === fecha && s.franja === franja).length;
  const franjaLibre = (fecha: string, franja: Franja) => {
    if (ocupadas(fecha, franja) >= CAPACIDAD_FRANJA) return false;
    return fecha !== hoy || horaInicio(franja) > new Date().getHours();
  };

  const mias = t.solicitudes.filter((s) => s.propia).sort((a, b) => b.creada - a.creada);
  const cotizadas = t.solicitudes.filter((s) => s.estado === "Cotizada");
  const resumen = {
    cobradoHoy: t.solicitudes.filter((s) => delDia(s.terminada)).reduce((suma, s) => suma + (s.total ?? 0), 0),
    porAtender: t.solicitudes.filter((s) => ESTADOS_ABIERTOS.includes(s.estado)).length,
    nuevas: t.solicitudes.filter((s) => s.estado === "Nueva").length,
    visitasHoy: t.solicitudes.filter((s) => esAbierta(s) && s.fecha === hoy).length,
    porAprobar: cotizadas.length,
    montoPorAprobar: cotizadas.reduce((suma, s) => suma + (s.cotizacion ?? 0), 0),
    repuestosBajos: t.repuestos.filter((r) => r.existencia < EXISTENCIA_BAJA).length,
    misActivas: mias.filter(esAbierta).length,
  };

  const terminar = (codigo: string, monto?: number) =>
    setT((x) => {
      const s = x.solicitudes.find((y) => y.codigo === codigo);
      if (!s || s.estado === "Terminada") return x;
      const servicio = buscarServicio(s.servicioId);
      const total = monto ?? s.cotizacion ?? servicio.desde;
      return {
        ...x,
        solicitudes: x.solicitudes.map((y) => (y.codigo === codigo ? { ...y, estado: "Terminada", total, terminada: Date.now() } : y)),
        repuestos: servicio.repuestoId ? x.repuestos.map((r) => (r.id === servicio.repuestoId ? { ...r, existencia: Math.max(0, r.existencia - 2) } : r)) : x.repuestos,
      };
    });

  return {
    ...t,
    mias,
    resumen,
    ocupadas,
    franjaLibre,
    crear(n: NuevaSolicitud) {
      const codigo = `S-${Math.max(2000, ...t.solicitudes.map((s) => Number(s.codigo.slice(2)))) + 1}`;
      const nueva: Solicitud = { ...n, codigo, estado: "Nueva", creada: Date.now(), propia: true };
      setT((x) => ({ ...x, solicitudes: [nueva, ...x.solicitudes] }));
      return nueva;
    },
    agendar: (codigo: string, tecnicoId: string) => cambiar(codigo, (s) => (s.estado === "Nueva" ? { ...s, tecnicoId, estado: "Agendada" } : s)),
    enCamino: (codigo: string) => cambiar(codigo, (s) => (s.estado === "Agendada" ? { ...s, estado: "En camino" } : s)),
    cotizar: (codigo: string, monto: number) => cambiar(codigo, (s) => (s.estado === "En camino" ? { ...s, estado: "Cotizada", cotizacion: monto } : s)),
    aprobar: (codigo: string) => cambiar(codigo, (s) => (s.estado === "Cotizada" ? { ...s, estado: "Aprobada" } : s)),
    soloDiagnostico: (codigo: string) => terminar(codigo, buscarServicio(t.solicitudes.find((s) => s.codigo === codigo)!.servicioId).desde),
    terminar: (codigo: string) => terminar(codigo),
    reponer: (id: string, cantidad = 10) => setT((x) => ({ ...x, repuestos: x.repuestos.map((r) => (r.id === id ? { ...r, existencia: r.existencia + cantidad } : r)) })),
    reponerBajos: () => setT((x) => ({ ...x, repuestos: x.repuestos.map((r) => (r.existencia < EXISTENCIA_BAJA ? { ...r, existencia: r.existencia + 10 } : r)) })),
    restablecer: () => setT(semillas()),
  };
}

export type Controles = ReturnType<typeof useTaller>;
