import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { NOTAS, diaDe, type Nota, type SeccionId } from "./datos";

const LLAVE = "jz-medio-edicion-v1";
const LECTURAS_BASE = 18_240;
const SUSCRIPTORES_BASE = 8_420;

export const ANUNCIOS = [
  { id: "superior", espacio: "Franja superior", anunciante: "Grupo Ferretero Industek", mensaje: "Hierro, cemento y lámina con entrega en obra en Mixco y Villa Nueva", accion: "Cotizar materiales", destino: "/demos/ferreteria/", tarifa: 6_500, fondo: "#0F2A4A" },
  { id: "lateral", espacio: "Columna lateral", anunciante: "Hotel Casa Añil", mensaje: "Fin de semana en Antigua Guatemala con desayuno incluido", accion: "Ver habitaciones", destino: "/demos/hotel-boutique/", tarifa: 4_200, fondo: "#1E3A5F" },
  { id: "intermedio", espacio: "Entre secciones", anunciante: "Distribuidora El Progreso", mensaje: "Surtido para tiendas de barrio con reparto por ruta", accion: "Hacer un pedido", destino: "/demos/distribuidora/", tarifa: 5_100, fondo: "#14432A" },
  { id: "boletin", espacio: "Antes del boletín", anunciante: "Autotech", mensaje: "Revisión de frenos y suspensión antes de salir a carretera", accion: "Agendar revisión", destino: "/demos/taller-mecanico/", tarifa: 3_800, fondo: "#3F2A14" },
] as const;

export type AnuncioId = (typeof ANUNCIOS)[number]["id"];

export type Borrador = {
  titulo: string;
  seccion: SeccionId;
  urgente: boolean;
  resumen: string;
  cuerpo: string;
  autor: string;
  foto?: Nota["foto"];
};

type Guardado = {
  dia: string;
  sembrado: number;
  propias: (Nota & { publicada: number })[];
  urgentes: string[];
  destacadas: string[];
  archivadas: string[];
  anuncios: Record<AnuncioId, boolean>;
  suscriptores: string[];
  lecturas: number;
};

const inicial = (): Guardado => ({
  dia: diaDe(new Date()),
  sembrado: Date.now(),
  propias: [],
  urgentes: ["reasfaltado-nocturno-pacifico", "cosecha-cafe-trazabilidad"],
  destacadas: ["paso-elevado-ingreso-sur", "exportadores-adelantan-embarques", "tejedoras-solola-exportacion", "software-servicios-exterior"],
  archivadas: [],
  anuncios: { superior: true, lateral: true, intermedio: true, boletin: false },
  suscriptores: [],
  lecturas: 0,
});

function leer(): Guardado {
  try {
    const g = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Guardado | null;
    if (g?.dia === diaDe(new Date()) && g.propias && g.anuncios) return g;
  } catch {
    return inicial();
  }
  return inicial();
}

const alternar = (lista: string[], id: string) => (lista.includes(id) ? lista.filter((x) => x !== id) : [id, ...lista]);

export function useSalaDeRedaccion() {
  const [estado, setEstado] = useState(leer);
  const [reloj, setReloj] = useState(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setReloj(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(estado));
    } catch {
      return;
    }
  }, [estado]);

  useEffect(() => {
    const deOtraPestana = (e: StorageEvent) => {
      if (e.key !== LLAVE || !e.newValue || e.newValue === JSON.stringify(estado)) return;
      setEstado(JSON.parse(e.newValue) as Guardado);
      setReloj(Date.now());
    };
    addEventListener("storage", deOtraPestana);
    return () => removeEventListener("storage", deOtraPestana);
  }, [estado]);

  const notas = useMemo(() => {
    const semillas = NOTAS.map((n) => ({ ...n, publicada: estado.sembrado - n.minutos * 60_000 }));
    return [...estado.propias, ...semillas].map((n) => ({ ...n, minutos: Math.max(0, Math.floor((reloj - n.publicada) / 60_000)) }));
  }, [estado.propias, estado.sembrado, reloj]);

  const vistas = useMemo(() => {
    const activas = notas.filter((n) => !estado.archivadas.includes(n.id));
    const noticias = activas.filter((n) => n.seccion !== "opinion");
    const porFecha = [...noticias].sort((a, b) => a.minutos - b.minutos);
    const elegidas = estado.destacadas.flatMap((id) => noticias.filter((n) => n.id === id));
    return {
      activas,
      noticias,
      opinion: activas.filter((n) => n.seccion === "opinion"),
      portada: [...elegidas, ...porFecha.filter((n) => !estado.destacadas.includes(n.id))],
      urgentes: porFecha.filter((n) => estado.urgentes.includes(n.id)),
    };
  }, [notas, estado.archivadas, estado.destacadas, estado.urgentes]);

  const acciones = useMemo(
    () => ({
      publicar: (b: Borrador) => {
        const ahora = Date.now();
        const id = `redaccion-${ahora.toString(36)}`;
        const nota = {
          id,
          seccion: b.seccion,
          antetitulo: b.urgente ? "Última Hora" : "Recién publicado",
          titulo: b.titulo.trim(),
          bajada: b.resumen.trim(),
          autor: b.autor,
          cargo: "Redacción Crónica Central",
          minutos: 0,
          publicada: ahora,
          foto: b.foto,
          cuerpo: [...new Set(b.cuerpo.split(/\n+/).map((p) => p.trim()).filter(Boolean))],
        };
        setReloj(ahora);
        setEstado((e) => ({ ...e, propias: [nota, ...e.propias], destacadas: [id, ...e.destacadas], urgentes: b.urgente ? [id, ...e.urgentes] : e.urgentes }));
        return id;
      },
      alternarUrgente: (id: string) => setEstado((e) => ({ ...e, urgentes: alternar(e.urgentes, id) })),
      destacar: (id: string) => setEstado((e) => ({ ...e, destacadas: [id, ...e.destacadas.filter((x) => x !== id)] })),
      alternarArchivo: (id: string) =>
        setEstado((e) => ({
          ...e,
          archivadas: alternar(e.archivadas, id),
          urgentes: e.urgentes.filter((x) => x !== id),
          destacadas: e.destacadas.filter((x) => x !== id),
        })),
      alternarAnuncio: (id: AnuncioId) => setEstado((e) => ({ ...e, anuncios: { ...e.anuncios, [id]: !e.anuncios[id] } })),
      suscribir: (correo: string) => {
        const limpio = correo.trim().toLowerCase();
        setEstado((e) => (e.suscriptores.includes(limpio) ? e : { ...e, suscriptores: [limpio, ...e.suscriptores] }));
      },
      contarLectura: () => setEstado((e) => ({ ...e, lecturas: e.lecturas + 1 })),
      restablecer: () => {
        setReloj(Date.now());
        setEstado(inicial());
      },
    }),
    [],
  );

  return {
    ...vistas,
    ...acciones,
    notas,
    porId: (id: string | null) => notas.find((n) => n.id === id),
    idsUrgentes: estado.urgentes,
    idsArchivadas: estado.archivadas,
    anuncios: estado.anuncios,
    nuevosSuscriptores: estado.suscriptores,
    totalSuscriptores: SUSCRIPTORES_BASE + estado.suscriptores.length,
    totalLecturas: LECTURAS_BASE + estado.lecturas,
  };
}

export type Edicion = ReturnType<typeof useSalaDeRedaccion>;

export const ContextoEdicion = createContext<Edicion | null>(null);

export function useEdicion() {
  const edicion = useContext(ContextoEdicion);
  if (!edicion) throw new Error("Falta el contexto de la edición");
  return edicion;
}
