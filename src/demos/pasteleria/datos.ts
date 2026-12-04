import { useEffect, useState } from "react";

export const foto = (id: string, ancho = 800, alto = 600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=76`;

export const FOTOS = {
  portada: "1542007920-992d2c424d09",
  chocolate: "1602351447937-745cb720612f",
  cheesecake: "1565788049436-bc97046eff42",
  limon: "1618591646018-7fa30c56fab1",
  macarons: "1665933062842-661781d31236",
  tresLeches: "1673974798330-23e8f4c9ae05",
  croissants: "1625425404751-19b16c027511",
  cumple: "1606983340126-99ab4feaa64a",
  flores: "1568827999250-3f6afff96e66",
};

export const FOTOS_ACABADO: Record<string, string> = {
  lisa: "1675111039800-5febe890b7b7",
  flores: "1627077457288-18c9ad3c68e5",
  ganache: "1605807646983-377bc5a76493",
};

export const qz = (n: number) => `Q${n.toLocaleString("en-US")}`;
export const CLIENTA = "Daniela Estrada";
export const CUPO_BASE = 6;

export type Postre = { id: string; nombre: string; nota: string; precio: number; inicial: number; foto: string };

export const VITRINA: Postre[] = [
  { id: "chocolate", nombre: "Pastel de Chocolate Belga 70%", nota: "Entero, 10 porciones", precio: 265, inicial: 4, foto: FOTOS.chocolate },
  { id: "cheesecake", nombre: "Cheesecake Vasco de Frutos Rojos", nota: "Entero, 8 porciones", precio: 235, inicial: 3, foto: FOTOS.cheesecake },
  { id: "limon", nombre: "Tarta de Limón y Merengue", nota: "Mediana, 6 porciones", precio: 165, inicial: 5, foto: FOTOS.limon },
  { id: "macarons", nombre: "Caja de 12 Macarons", nota: "Surtido del día", precio: 145, inicial: 8, foto: FOTOS.macarons },
  { id: "tresleches", nombre: "Tres Leches de Café Antigüeño", nota: "Porción generosa", precio: 42, inicial: 12, foto: FOTOS.tresLeches },
  { id: "croissants", nombre: "Croissants de Almendra", nota: "Caja de 4", precio: 96, inicial: 6, foto: FOTOS.croissants },
];

export type Opcion = { id: string; nombre: string; extra: number; color: string };

export const TAMANOS = [
  { id: "12", personas: 12, precio: 285, factor: 1, dias: 3 },
  { id: "20", personas: 20, precio: 420, factor: 1.4, dias: 3 },
  { id: "35", personas: 35, precio: 690, factor: 2.1, dias: 5 },
  { id: "50", personas: 50, precio: 950, factor: 2.8, dias: 5 },
];

export const BIZCOCHOS: Opcion[] = [
  { id: "vainilla", nombre: "Vainilla Madagascar", extra: 0, color: "#EBCB8B" },
  { id: "cacao", nombre: "Cacao Oscuro", extra: 25, color: "#4A2A20" },
  { id: "velvet", nombre: "Red Velvet", extra: 40, color: "#8F2C2F" },
  { id: "zanahoria", nombre: "Zanahoria y Nuez", extra: 35, color: "#C07C3E" },
];

export const RELLENOS: Opcion[] = [
  { id: "dulce", nombre: "Dulce de leche artesanal", extra: 0, color: "#B7793B" },
  { id: "frutos", nombre: "Compota de frutos rojos", extra: 30, color: "#A63A3A" },
  { id: "avellana", nombre: "Crema de avellana", extra: 45, color: "#7B4B2F" },
];

export const ACABADOS: Opcion[] = [
  { id: "lisa", nombre: "Crema lisa minimalista", extra: 0, color: "#F6EBDD" },
  { id: "flores", nombre: "Semi-desnudo con flores", extra: 85, color: "#EFD9C3" },
  { id: "ganache", nombre: "Ganache oscuro", extra: 50, color: "#2F1B15" },
];

export const HORAS = ["10:00", "12:00", "14:30", "16:30"];
export const PAGOS = ["Transferencia BI", "Transferencia BAC", "Tarjeta Visanet"];

export const por = <T extends { id: string }>(lista: T[], id: string) => lista.find((x) => x.id === id) ?? lista[0];

export type Diseno = {
  tamano: string;
  bizcocho: string;
  relleno: string;
  acabado: string;
  dedicatoria: string;
  fecha: string;
  hora: string;
};

export const DISENO_INICIAL: Diseno = { tamano: "20", bizcocho: "vainilla", relleno: "frutos", acabado: "flores", dedicatoria: "", fecha: "", hora: "" };

export function desglose(d: Diseno) {
  const t = por(TAMANOS, d.tamano);
  const escalar = (o: Opcion) => Math.round((o.extra * t.factor) / 5) * 5;
  const lineas = [
    { concepto: `Pastel para ${t.personas} personas`, monto: t.precio },
    { concepto: por(BIZCOCHOS, d.bizcocho).nombre, monto: escalar(por(BIZCOCHOS, d.bizcocho)) },
    { concepto: por(RELLENOS, d.relleno).nombre, monto: escalar(por(RELLENOS, d.relleno)) },
    { concepto: por(ACABADOS, d.acabado).nombre, monto: escalar(por(ACABADOS, d.acabado)) },
  ];
  return { lineas, subtotal: lineas.reduce((s, l) => s + l.monto, 0) };
}

export type FechaEspecial = { id: string; nombre: string; dia: string; descuento: number };

export function totales(d: Diseno, especiales: FechaEspecial[]) {
  const { lineas, subtotal } = desglose(d);
  const especial = d.fecha ? especiales.find((e) => e.dia === d.fecha.slice(5)) : undefined;
  const rebaja = especial ? Math.round((subtotal * especial.descuento) / 100) : 0;
  const total = subtotal - rebaja;
  return { lineas, especial, rebaja, total, anticipo: Math.ceil(total / 2) };
}

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const masDias = (n: number) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const aFecha = (f: string) => new Date(`${f}T12:00:00`);
export const fechaCorta = (f: string) => f.split("-").reverse().join("/");
export const cuando = (f: string, hora: string) => `${hora}, ${fechaCorta(f)}`;
export const diaSemana = (f: string) => ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][aFecha(f).getDay()];
export const mesCorto = (f: string) => ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][aFecha(f).getMonth()];

export const ETAPAS = ["Anticipo confirmado", "En horneado", "Decoración final", "Listo para entrega", "Entregado y cobrado"];
export const ENTREGADO = ETAPAS.length - 1;
export const AVANCES = ["Horneando", "Decorando", "Listo para entrega", "Entregado y cobrado"];

export type Pedido = {
  id: string;
  folio: number;
  cliente: string;
  tel: string;
  tipo: "encargo" | "vitrina";
  nombre: string;
  foto: string;
  detalle: string;
  dedicatoria: string;
  fecha: string;
  hora: string;
  total: number;
  pagado: number;
  etapa: number;
  diseno?: Diseno;
  postre?: string;
};

export const nombreEncargo = (d: Diseno) => `Pastel de ${por(BIZCOCHOS, d.bizcocho).nombre}, ${por(TAMANOS, d.tamano).personas} personas`;
export const detalleEncargo = (d: Diseno) => `Relleno: ${por(RELLENOS, d.relleno).nombre}. Acabado: ${por(ACABADOS, d.acabado).nombre}.`;
export const fotoEncargo = (d: Diseno) => FOTOS_ACABADO[d.acabado];

function encargo(folio: number, cliente: string, tel: string, dias: number, hora: string, etapa: number, cambios: Partial<Diseno>): Pedido {
  const diseno: Diseno = { ...DISENO_INICIAL, ...cambios, fecha: masDias(dias), hora };
  const { total, anticipo } = totales(diseno, []);
  return { id: `p${folio}`, folio, cliente, tel, tipo: "encargo", nombre: nombreEncargo(diseno), foto: fotoEncargo(diseno), detalle: detalleEncargo(diseno), dedicatoria: diseno.dedicatoria, fecha: diseno.fecha, hora, total, pagado: etapa === ENTREGADO ? total : anticipo, etapa, diseno };
}

function deVitrina(folio: number, cliente: string, tel: string, dias: number, hora: string, etapa: number, postre: string): Pedido {
  const p = por(VITRINA, postre);
  return { id: `p${folio}`, folio, cliente, tel, tipo: "vitrina", nombre: p.nombre, foto: p.foto, detalle: p.nota, dedicatoria: "", fecha: masDias(dias), hora, total: p.precio, pagado: etapa === ENTREGADO ? p.precio : 0, etapa, postre };
}

export type Estado = {
  pedidos: Pedido[];
  stock: Record<string, number>;
  bloqueadas: string[];
  cupos: Record<string, number>;
  especiales: FechaEspecial[];
};

const OCUPACION = [1, 3, 2, 4, 3, 6, 2, 1, 3, 4, 2, 5, 1, 2];

function estadoInicial(): Estado {
  return {
    pedidos: [
      encargo(2418, CLIENTA, "5612 4480", 3, "16:30", 1, { dedicatoria: "Feliz cumple, mamá" }),
      encargo(2431, CLIENTA, "5612 4480", 9, "12:00", 0, { tamano: "12", bizcocho: "cacao", relleno: "avellana", acabado: "ganache", dedicatoria: "Gracias, equipo" }),
      encargo(2409, "Karla Méndez", "4771 9022", 0, "12:00", 2, { tamano: "35", bizcocho: "velvet", acabado: "lisa", dedicatoria: "Mis 15, Valeria" }),
      encargo(2412, "Rodrigo Alvarado", "3301 4477", 0, "14:30", 1, { tamano: "12", bizcocho: "zanahoria", relleno: "dulce", acabado: "flores", dedicatoria: "Feliz aniversario" }),
      deVitrina(2440, "Andrea Soto", "5002 1934", 0, "10:00", 3, "macarons"),
      encargo(2415, "Mónica Herrera", "4602 7715", 1, "10:00", 0, { tamano: "50", acabado: "flores", dedicatoria: "Ana y Luis" }),
      encargo(2421, "Lucía Paz", "4213 7788", 4, "14:30", 0, { tamano: "20", bizcocho: "cacao", relleno: "frutos", acabado: "ganache", dedicatoria: "Feliz 30, Sofi" }),
      encargo(2287, CLIENTA, "5612 4480", -41, "14:30", ENTREGADO, { tamano: "20", bizcocho: "velvet", relleno: "frutos", acabado: "lisa", dedicatoria: "Felices 8 años, Emilio" }),
      deVitrina(2203, CLIENTA, "5612 4480", -68, "10:00", ENTREGADO, "croissants"),
      deVitrina(2150, CLIENTA, "5612 4480", -96, "16:30", ENTREGADO, "cheesecake"),
    ],
    stock: Object.fromEntries(VITRINA.map((p) => [p.id, p.inicial])),
    bloqueadas: [masDias(6)],
    cupos: {},
    especiales: [
      { id: "f1", nombre: "Cumpleaños de Emilio", dia: masDias(12).slice(5), descuento: 15 },
      { id: "f2", nombre: "Aniversario con Andrés", dia: masDias(47).slice(5), descuento: 10 },
      { id: "f3", nombre: "Cumpleaños de mamá", dia: masDias(3).slice(5), descuento: 10 },
    ],
  };
}

const CLAVE = "pasteleria:maison-v1";

export function useMaison() {
  const [estado, setEstado] = useState<Estado>(() => {
    try {
      const guardado = localStorage.getItem(CLAVE);
      return guardado ? (JSON.parse(guardado) as Estado) : estadoInicial();
    } catch {
      return estadoInicial();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch {
      return;
    }
  }, [estado]);

  const siguienteFolio = (pedidos: Pedido[]) => Math.max(...pedidos.map((p) => p.folio)) + 1;

  function ocupacion(fecha: string) {
    const distancia = Math.round((aFecha(fecha).getTime() - aFecha(masDias(0)).getTime()) / 864e5);
    const previos = OCUPACION[distancia] ?? 0;
    const encargos = estado.pedidos.filter((p) => p.tipo === "encargo" && p.fecha === fecha).length;
    const cupo = estado.cupos[fecha] ?? CUPO_BASE;
    const ocupados = previos + encargos;
    const bloqueada = estado.bloqueadas.includes(fecha);
    return { cupo, ocupados, libres: Math.max(0, cupo - ocupados), bloqueada, disponible: !bloqueada && ocupados < cupo };
  }

  return {
    ...estado,
    ocupacion,
    encargar(diseno: Diseno, cliente: string, tel: string) {
      const { total, anticipo } = totales(diseno, cliente === CLIENTA ? estado.especiales : []);
      const folio = siguienteFolio(estado.pedidos);
      const pedido: Pedido = { id: `p${folio}`, folio, cliente, tel, tipo: "encargo", nombre: nombreEncargo(diseno), foto: fotoEncargo(diseno), detalle: detalleEncargo(diseno), dedicatoria: diseno.dedicatoria.trim(), fecha: diseno.fecha, hora: diseno.hora, total, pagado: anticipo, etapa: 0, diseno };
      setEstado((e) => ({ ...e, pedidos: [...e.pedidos, pedido] }));
      return pedido;
    },
    apartar(postreId: string, hora: string) {
      const p = por(VITRINA, postreId);
      const folio = siguienteFolio(estado.pedidos);
      const pedido: Pedido = { id: `p${folio}`, folio, cliente: CLIENTA, tel: "5612 4480", tipo: "vitrina", nombre: p.nombre, foto: p.foto, detalle: p.nota, dedicatoria: "", fecha: masDias(0), hora, total: p.precio, pagado: 0, etapa: 3, postre: p.id };
      setEstado((e) => ({ ...e, pedidos: [...e.pedidos, pedido], stock: { ...e.stock, [p.id]: Math.max(0, e.stock[p.id] - 1) } }));
      return pedido;
    },
    avanzar(id: string) {
      setEstado((e) => ({
        ...e,
        pedidos: e.pedidos.map((p) => {
          if (p.id !== id || p.etapa >= ENTREGADO) return p;
          const etapa = p.etapa + 1;
          return { ...p, etapa, pagado: etapa === ENTREGADO ? p.total : p.pagado };
        }),
      }));
    },
    ponerStock: (id: string, n: number) => setEstado((e) => ({ ...e, stock: { ...e.stock, [id]: Math.max(0, n) } })),
    reponerVitrina: () => setEstado((e) => ({ ...e, stock: Object.fromEntries(VITRINA.map((p) => [p.id, Math.max(p.inicial, e.stock[p.id] ?? 0)])) })),
    alternarBloqueo: (fecha: string) => setEstado((e) => ({ ...e, bloqueadas: e.bloqueadas.includes(fecha) ? e.bloqueadas.filter((f) => f !== fecha) : [...e.bloqueadas, fecha] })),
    ponerCupo: (fecha: string, n: number) => setEstado((e) => ({ ...e, cupos: { ...e.cupos, [fecha]: Math.min(12, Math.max(0, n)) } })),
    guardarEspecial: (nombre: string, fecha: string) => setEstado((e) => ({ ...e, especiales: [...e.especiales, { id: `f${Date.now()}`, nombre, dia: fecha.slice(5), descuento: 10 }] })),
    quitarEspecial: (id: string) => setEstado((e) => ({ ...e, especiales: e.especiales.filter((f) => f.id !== id) })),
  };
}

export type Maison = ReturnType<typeof useMaison>;

export function conEntrega(d: Diseno, maison: Maison): Diseno {
  const minimo = por(TAMANOS, d.tamano).dias;
  const vigente = d.fecha >= masDias(minimo) && maison.ocupacion(d.fecha).disponible;
  const fecha = vigente ? d.fecha : (Array.from({ length: 60 }, (_, i) => masDias(i + minimo)).find((f) => maison.ocupacion(f).disponible) ?? "");
  return { ...d, fecha, hora: d.hora || HORAS[0] };
}
