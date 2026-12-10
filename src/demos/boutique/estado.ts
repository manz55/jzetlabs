import { useEffect, useState } from "react";
import {
  FOTO_POR_CATEGORIA,
  HORAS_APARTADO,
  HORA_MS,
  PIEZAS_INICIALES,
  anticipoDe,
  comisionDe,
  esTransferencia,
  hoyIso,
  isoDia,
  netoDe,
  sumarDias,
  type Categoria,
  type Metodo,
  type Pieza,
  type SedeId,
} from "./datos";

export type EstadoApartado = "Anticipo por confirmar" | "Apartada" | "Saldo por verificar" | "Liquidado" | "Liberado";

export type Apartado = {
  codigo: string;
  piezaCodigo: string;
  clienta: string;
  whatsapp: string;
  propia: boolean;
  precio: number;
  anticipo: number;
  metodo: Metodo;
  metodoSaldo?: Metodo;
  canal: "En línea" | "En tienda";
  creado: number;
  vence: number;
  estado: EstadoApartado;
  liquidado?: number;
  envio?: { direccion: string; entregado: boolean };
};

export type EstadoCita = "Solicitada" | "Confirmada" | "Realizada" | "Cancelada";

export type Cita = {
  codigo: string;
  clienta: string;
  whatsapp: string;
  propia: boolean;
  sede: SedeId;
  fecha: string;
  hora: string;
  estilista: string;
  piezas: string[];
  nota: string;
  estado: EstadoCita;
};

export type EstadoConsignacion = "En evaluación" | "En vitrina" | "Vendida" | "Pago transferido" | "No aceptada";

export type Consignacion = {
  codigo: string;
  clienta: string;
  whatsapp: string;
  propia: boolean;
  prenda: string;
  categoria: Categoria;
  talla: string;
  condicion: string;
  precio: number;
  comision: number;
  banco: string;
  ingreso: string;
  estado: EstadoConsignacion;
  piezaCodigo?: string;
  vendida?: string;
  pagada?: string;
  usado: number;
};

export type Venta = { id: string; momento: number; concepto: string; monto: number };

export type Medidas = { blusa: string; pantalon: string; vestido: string; calzado: string; estilos: string[]; alertas: boolean; nota: string };

type Boutique = {
  sembrado: string;
  piezas: Pieza[];
  apartados: Apartado[];
  citas: Cita[];
  consignaciones: Consignacion[];
  ventas: Venta[];
  medidas: Medidas;
};

export const CLIENTA = { nombre: "Andrea Monterroso", whatsapp: "5528 4410", desde: "2024", zona: "Zona 14, Ciudad de Guatemala", banco: "Banco Industrial" };

export const netoConsignacion = (c: Consignacion) => netoDe(c.precio, c.comision) - c.usado;
export const estaActivo = (a: Apartado) => a.estado !== "Liquidado" && a.estado !== "Liberado";
export const saldoApartado = (a: Apartado) => a.precio - a.anticipo;

export function existencias(b: Pick<Boutique, "apartados">, p: Pieza) {
  const apartadas = b.apartados.filter((a) => a.piezaCodigo === p.codigo && estaActivo(a)).length;
  const disponibles = Math.max(0, p.unidades - p.vendidas - apartadas);
  const estado = disponibles > 0 ? "Disponible" : apartadas > 0 ? "Apartada" : "Vendida";
  return { apartadas, disponibles, estado } as const;
}

function semillas(): Boutique {
  const hoy = hoyIso();
  const ahora = Date.now();
  const hace = (horas: number) => ahora - horas * HORA_MS;
  const apartado = (codigo: string, piezaCodigo: string, clienta: string, whatsapp: string, horas: number, metodo: Metodo, estado: EstadoApartado): Apartado => {
    const precio = PIEZAS_INICIALES.find((p) => p.codigo === piezaCodigo)!.precio;
    return { codigo, piezaCodigo, clienta, whatsapp, propia: clienta === CLIENTA.nombre, precio, anticipo: anticipoDe(precio), metodo, canal: "En línea", creado: hace(horas), vence: hace(horas) + HORAS_APARTADO * HORA_MS, estado };
  };
  const andrea = { clienta: CLIENTA.nombre, whatsapp: CLIENTA.whatsapp, propia: true, banco: CLIENTA.banco, usado: 0 };
  const otra = (clienta: string, whatsapp: string, banco: string) => ({ clienta, whatsapp, banco, propia: false, usado: 0 });
  return {
    sembrado: hoy,
    piezas: PIEZAS_INICIALES,
    apartados: [
      apartado("AP-3015", "MS-103", "Paola Arriola", "4410 2236", 2, "Transferencia BAC", "Anticipo por confirmar"),
      apartado("AP-3014", "MS-202", CLIENTA.nombre, CLIENTA.whatsapp, 19, "Tarjeta con Visanet", "Apartada"),
      apartado("AP-3013", "MS-203", "Sofía Recinos", "5902 7714", 43, "Tarjeta con NeoNet", "Apartada"),
      apartado("AP-3012", "MS-401", "Daniela Cifuentes", "3117 8045", 51, "Transferencia BI", "Apartada"),
      { ...apartado("AP-3009", "MS-203", CLIENTA.nombre, CLIENTA.whatsapp, 120, "Tarjeta con Visanet", "Liquidado"), liquidado: hace(96), metodoSaldo: "Tarjeta con Visanet" },
    ],
    citas: [
      { codigo: "CT-418", ...{ clienta: CLIENTA.nombre, whatsapp: CLIENTA.whatsapp, propia: true }, sede: "cayala", fecha: sumarDias(hoy, 2), hora: "16:30", estilista: "Valeria Soler", piezas: ["MS-101", "MS-301"], nota: "Boda de noche en Antigua.", estado: "Confirmada" },
      { codigo: "CT-417", clienta: "Regina Asturias", whatsapp: "4788 1290", propia: false, sede: "zona10", fecha: hoy, hora: "11:30", estilista: "Ana Lucía Mejía", piezas: ["MS-102"], nota: "", estado: "Confirmada" },
      { codigo: "CT-416", clienta: "Mónica Barillas", whatsapp: "5230 6671", propia: false, sede: "cayala", fecha: hoy, hora: "16:30", estilista: "Valeria Soler", piezas: ["MS-201", "MS-402"], nota: "Quiere ver las carteras con luz natural.", estado: "Solicitada" },
      { codigo: "CT-389", clienta: CLIENTA.nombre, whatsapp: CLIENTA.whatsapp, propia: true, sede: "zona10", fecha: sumarDias(hoy, -34), hora: "14:00", estilista: "Ana Lucía Mejía", piezas: ["MS-203"], nota: "Prueba de temporada.", estado: "Realizada" },
      { codigo: "CT-352", clienta: CLIENTA.nombre, whatsapp: CLIENTA.whatsapp, propia: true, sede: "cayala", fecha: sumarDias(hoy, -91), hora: "10:00", estilista: "Valeria Soler", piezas: [], nota: "Ingreso de prendas a consignación.", estado: "Realizada" },
    ],
    consignaciones: [
      { codigo: "CN-221", ...andrea, prenda: "Blazer de lino color arena", categoria: "Sastrería", talla: "S", condicion: "Excelente", precio: 700, comision: 35, ingreso: sumarDias(hoy, -1), estado: "En evaluación" },
      { codigo: "CN-214", ...andrea, prenda: "Cartera estructurada en cuero coñac", categoria: "Carteras", talla: "Única", condicion: "Como nueva", precio: 3400, comision: 30, ingreso: sumarDias(hoy, -26), estado: "En vitrina", piezaCodigo: "MS-201" },
      { codigo: "CN-198", ...andrea, prenda: "Vestido de gala azul noche", categoria: "Vestidos", talla: "S", condicion: "Excelente", precio: 3200, comision: 30, ingreso: sumarDias(hoy, -58), estado: "Vendida", vendida: sumarDias(hoy, -5) },
      { codigo: "CN-219", ...otra("Gabriela Rivera", "4065 3318", "BAC Credomatic"), prenda: "Vestido asimétrico de seda marfil", categoria: "Vestidos", talla: "XS", condicion: "Excelente", precio: 2200, comision: 30, ingreso: sumarDias(hoy, -12), estado: "En vitrina", piezaCodigo: "MS-102" },
      { codigo: "CN-217", ...otra("Lucía Paredes", "5871 0092", "G&T Continental"), prenda: "Zapatos de punta en satén crema", categoria: "Calzado", talla: "37", condicion: "Muy buena", precio: 850, comision: 35, ingreso: sumarDias(hoy, -18), estado: "En vitrina", piezaCodigo: "MS-301" },
      { codigo: "CN-205", ...otra("María Fernanda Ortiz", "3320 5547", "Banrural"), prenda: "Clutch bordado a mano", categoria: "Carteras", talla: "Única", condicion: "Excelente", precio: 1200, comision: 35, ingreso: sumarDias(hoy, -40), estado: "Vendida", vendida: sumarDias(hoy, -2) },
      { codigo: "CN-187", ...otra("Ana Sofía Lemus", "4902 8163", "Banco Industrial"), prenda: "Abrigo de lana camel", categoria: "Sastrería", talla: "M", condicion: "Muy buena", precio: 1600, comision: 30, ingreso: sumarDias(hoy, -75), estado: "Pago transferido", vendida: sumarDias(hoy, -30), pagada: sumarDias(hoy, -27) },
    ],
    ventas: [
      { id: "v1", momento: ahora - 60_000, concepto: "Blusa de seda cruda, venta en Zona 10", monto: 575 },
      { id: "v2", momento: ahora - 120_000, concepto: "Pañuelo de seda, venta en Cayalá", monto: 325 },
    ],
    medidas: { blusa: "S", pantalon: "S", vestido: "S", calzado: "37", estilos: ["Sastrería relajada", "Noche"], alertas: true, nota: "Prefiero tonos neutros y verdes profundos." },
  };
}

const LLAVE = "jzet-maison-soler-2";

function leer(): Boutique {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Boutique | null;
    if (guardado?.sembrado === hoyIso()) return guardado;
  } catch {
    return semillas();
  }
  return semillas();
}

const siguiente = (prefijo: string, lista: { codigo: string }[]) => `${prefijo}-${Math.max(0, ...lista.map((x) => Number(x.codigo.split("-")[1]))) + 1}`;

const siguientePieza = (piezas: Pieza[]) => `MS-${Math.max(...piezas.map((p) => Number(p.codigo.slice(3)))) + 1}`;

function venderConsignada(b: Boutique, piezaCodigo: string): Consignacion[] {
  return b.consignaciones.map((c) => (c.piezaCodigo === piezaCodigo && c.estado === "En vitrina" ? { ...c, estado: "Vendida", vendida: hoyIso() } : c));
}

function liquidarEn(b: Boutique, codigo: string, metodo: Metodo): Boutique {
  const a = b.apartados.find((x) => x.codigo === codigo);
  if (!a || !estaActivo(a)) return b;
  const pieza = b.piezas.find((p) => p.codigo === a.piezaCodigo)!;
  const ahora = Date.now();
  return {
    ...b,
    apartados: b.apartados.map((x) => (x.codigo === codigo ? { ...x, estado: "Liquidado", metodoSaldo: metodo, liquidado: ahora } : x)),
    piezas: b.piezas.map((p) => (p.codigo === pieza.codigo ? { ...p, vendidas: p.vendidas + 1 } : p)),
    consignaciones: venderConsignada(b, pieza.codigo),
    ventas: [{ id: `v-${codigo}`, momento: ahora, concepto: `${pieza.nombre}, ${a.clienta}`, monto: a.precio }, ...b.ventas],
  };
}

function usarSaldo(lista: Consignacion[], monto: number): Consignacion[] {
  let falta = monto;
  return lista.map((c) => {
    if (!c.propia || c.estado !== "Vendida" || falta <= 0) return c;
    const toma = Math.min(netoConsignacion(c), falta);
    falta -= toma;
    const quedaEnCero = netoConsignacion(c) === toma;
    return { ...c, usado: c.usado + toma, estado: quedaEnCero ? "Pago transferido" : c.estado, pagada: quedaEnCero ? hoyIso() : c.pagada };
  });
}

export type NuevoApartado = Pick<Apartado, "piezaCodigo" | "clienta" | "whatsapp" | "metodo" | "canal" | "anticipo">;
export type NuevaCita = Pick<Cita, "clienta" | "whatsapp" | "sede" | "fecha" | "hora" | "piezas" | "nota">;
export type NuevaConsignacion = Pick<Consignacion, "clienta" | "whatsapp" | "prenda" | "categoria" | "talla" | "condicion" | "precio" | "banco">;
export type NuevaPieza = Pick<Pieza, "nombre" | "categoria" | "talla" | "composicion" | "precio" | "unidades" | "foto">;

const esClienta = (whatsapp: string) => whatsapp.replace(/\D/g, "") === CLIENTA.whatsapp.replace(/\D/g, "");

export function useBoutique() {
  const [b, setB] = useState(leer);
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => localStorage.setItem(LLAVE, JSON.stringify(b)), [b]);
  useEffect(() => {
    const reloj = setInterval(() => setAhora(Date.now()), 30_000);
    return () => clearInterval(reloj);
  }, []);

  const cambiarApartado = (codigo: string, cambio: (a: Apartado) => Apartado) =>
    setB((x) => ({ ...x, apartados: x.apartados.map((a) => (a.codigo === codigo ? cambio(a) : a)) }));

  const misApartados = b.apartados.filter((a) => a.propia && a.estado !== "Liberado");
  const misConsignaciones = b.consignaciones.filter((c) => c.propia);
  const saldoAFavor = misConsignaciones.filter((c) => c.estado === "Vendida").reduce((s, c) => s + netoConsignacion(c), 0);

  const activos = b.apartados.filter(estaActivo);
  const vencidos = activos.filter((a) => a.vence <= ahora);
  const porVencer = activos.filter((a) => a.vence > ahora && a.vence - ahora <= 12 * HORA_MS);
  const hoy = isoDia(new Date(ahora));
  const resumen = {
    ventasHoy: b.ventas.filter((v) => isoDia(new Date(v.momento)) === hoy).reduce((s, v) => s + v.monto, 0),
    activos: activos.length,
    porCobrar: activos.reduce((s, a) => s + saldoApartado(a), 0),
    enPiso: b.consignaciones.filter((c) => c.estado === "En vitrina").length,
    citasHoy: b.citas.filter((c) => c.fecha === hoy && c.estado !== "Cancelada").length,
    porVencer: porVencer.length + vencidos.length,
    pendientes:
      activos.filter((a) => a.estado === "Anticipo por confirmar" || a.estado === "Saldo por verificar" || a.vence <= ahora).length +
      b.citas.filter((c) => c.estado === "Solicitada").length +
      b.consignaciones.filter((c) => c.estado === "En evaluación").length,
  };

  return {
    ...b,
    ahora,
    resumen,
    misApartados,
    misConsignaciones,
    saldoAFavor,
    apartar(n: NuevoApartado) {
      const codigo = siguiente("AP", b.apartados);
      const creado = Date.now();
      setB((x) => {
        const pieza = x.piezas.find((p) => p.codigo === n.piezaCodigo)!;
        if (existencias(x, pieza).disponibles === 0) return x;
        const nuevo: Apartado = { ...n, codigo, propia: esClienta(n.whatsapp), precio: pieza.precio, creado, vence: creado + HORAS_APARTADO * HORA_MS, estado: esTransferencia(n.metodo) && n.canal === "En línea" ? "Anticipo por confirmar" : "Apartada" };
        return { ...x, apartados: [nuevo, ...x.apartados] };
      });
      setAhora(creado);
      return codigo;
    },
    confirmarAnticipo: (codigo: string) => cambiarApartado(codigo, (a) => ({ ...a, estado: "Apartada" })),
    liberar: (codigo: string) => cambiarApartado(codigo, (a) => ({ ...a, estado: "Liberado" })),
    registrarPago: (codigo: string, metodo: Metodo) => setB((x) => liquidarEn(x, codigo, metodo)),
    pagarSaldo(codigo: string, metodo: Metodo) {
      if (esTransferencia(metodo)) return cambiarApartado(codigo, (a) => ({ ...a, estado: "Saldo por verificar", metodoSaldo: metodo }));
      setB((x) => {
        const a = x.apartados.find((y) => y.codigo === codigo)!;
        const conSaldo = metodo === "Saldo a favor" ? { ...x, consignaciones: usarSaldo(x.consignaciones, saldoApartado(a)) } : x;
        return liquidarEn(conSaldo, codigo, metodo);
      });
    },
    pedirEnvio: (codigo: string, direccion: string) => cambiarApartado(codigo, (a) => ({ ...a, envio: { direccion, entregado: false } })),
    marcarEntregado: (codigo: string) => cambiarApartado(codigo, (a) => (a.envio ? { ...a, envio: { ...a.envio, entregado: true } } : a)),
    agendar(n: NuevaCita) {
      const codigo = siguiente("CT", b.citas);
      const estilista = n.sede === "cayala" ? "Valeria Soler" : "Ana Lucía Mejía";
      setB((x) => ({ ...x, citas: [{ ...n, codigo, estilista, propia: esClienta(n.whatsapp), estado: "Solicitada" }, ...x.citas] }));
      return codigo;
    },
    cambiarCita: (codigo: string, estado: EstadoCita) => setB((x) => ({ ...x, citas: x.citas.map((c) => (c.codigo === codigo ? { ...c, estado } : c)) })),
    consignar(n: NuevaConsignacion) {
      const codigo = siguiente("CN", b.consignaciones);
      setB((x) => ({ ...x, consignaciones: [{ ...n, codigo, propia: esClienta(n.whatsapp), comision: comisionDe(n.precio), ingreso: hoyIso(), estado: "En evaluación", usado: 0 }, ...x.consignaciones] }));
      return codigo;
    },
    aceptarConsignacion: (codigo: string, precio: number) =>
      setB((x) => {
        const c = x.consignaciones.find((y) => y.codigo === codigo);
        if (!c || c.estado !== "En evaluación") return x;
        const piezaCodigo = siguientePieza(x.piezas);
        const pieza: Pieza = { codigo: piezaCodigo, nombre: c.prenda, categoria: c.categoria, foto: FOTO_POR_CATEGORIA[c.categoria], talla: c.talla, composicion: "Composición según etiqueta de la prenda", nota: `Condición: ${c.condicion.toLowerCase()}.`, precio, origen: "Consignación", unidades: 1, vendidas: 0 };
        return { ...x, piezas: [pieza, ...x.piezas], consignaciones: x.consignaciones.map((y) => (y.codigo === codigo ? { ...y, precio, comision: comisionDe(precio), estado: "En vitrina", piezaCodigo } : y)) };
      }),
    rechazarConsignacion: (codigo: string) => setB((x) => ({ ...x, consignaciones: x.consignaciones.map((c) => (c.codigo === codigo ? { ...c, estado: "No aceptada" } : c)) })),
    transferir: (codigo: string) => setB((x) => ({ ...x, consignaciones: x.consignaciones.map((c) => (c.codigo === codigo && c.estado === "Vendida" ? { ...c, estado: "Pago transferido", pagada: hoyIso() } : c)) })),
    registrarPieza(n: NuevaPieza) {
      setB((x) => ({ ...x, piezas: [{ ...n, codigo: siguientePieza(x.piezas), nota: "Recién llegada a vitrina.", origen: "Propia", vendidas: 0 }, ...x.piezas] }));
    },
    venderEnTienda: (piezaCodigo: string) =>
      setB((x) => {
        const p = x.piezas.find((y) => y.codigo === piezaCodigo)!;
        if (existencias(x, p).disponibles === 0) return x;
        return {
          ...x,
          piezas: x.piezas.map((y) => (y.codigo === piezaCodigo ? { ...y, vendidas: y.vendidas + 1 } : y)),
          consignaciones: venderConsignada(x, piezaCodigo),
          ventas: [{ id: `t-${Date.now()}`, momento: Date.now(), concepto: `${p.nombre}, venta en tienda`, monto: p.precio }, ...x.ventas],
        };
      }),
    reponer: (piezaCodigo: string) => setB((x) => ({ ...x, piezas: x.piezas.map((p) => (p.codigo === piezaCodigo ? { ...p, unidades: p.unidades + 1 } : p)) })),
    alternarPublicada: (piezaCodigo: string) => setB((x) => ({ ...x, piezas: x.piezas.map((p) => (p.codigo === piezaCodigo ? { ...p, oculta: !p.oculta } : p)) })),
    guardarMedidas: (medidas: Medidas) => setB((x) => ({ ...x, medidas })),
    restablecer: () => setB(semillas()),
  };
}

export type Controles = ReturnType<typeof useBoutique>;
