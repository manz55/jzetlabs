import { codigoNuevo, diasHabiles, fechaTaller, sumarDias, type Oficina, type Orden, type Pago } from "./agenda";
import { oferta, type OfertaId } from "./datos";

const CLIENTAS: [string, string][] = [
  ["María Fernanda Ruano", "Distribuidora Ruano"], ["Claudia Recinos", "Clínica Recinos"], ["Sofía Castillo", "Castillo Eventos"], ["Gabriela Estrada", "Estrada y Asociados"], ["Ana Lucía Pineda", "Pineda Textiles"], ["Jimena Solares", "Café Solares"], ["Vivian Marroquín", "Marroquín Interiores"], ["Heidy Cifuentes", "Lácteos Cifuentes"], ["Mónica Sandoval", "Sandoval Seguros"], ["Brenda Alvarado", "Alvarado Dental"], ["Silvia Cordón", "Cordón Agro"], ["Natalia Herrera", "Herrera Moda"], ["Lourdes Samayoa", "Samayoa Repostería"], ["Karen Juárez", "Juárez Logística"],
];
const PAGOS: Pago[] = ["Transferencia BI", "VisaCuotas 3", "Transferencia BAC", "VisaCuotas 6"];

export function oficinaInicial(hoy: string): Oficina {
  const oficina: Oficina = {
    sembrada: hoy,
    ordenes: [],
    bloqueadas: [],
    inventario: { libro: 14, planner: 8, carpeta: 4 },
    pendientes: [
      { id: "p1", texto: "Enviar presentación de la conferencia a la cámara", fecha: sumarDias(hoy, 2), hora: "17:00", hecho: false },
      { id: "p2", texto: "Confirmar montaje del salón con el Westin Camino Real", fecha: sumarDias(hoy, 3), hora: "10:00", hecho: false },
      { id: "p3", texto: "Revisar flujo de caja antes del consejo", fecha: sumarDias(hoy, 4), hora: "08:00", hecho: false },
      { id: "p4", texto: "Firmar orden de reimpresión del planner", fecha: hoy, hora: "12:00", hecho: true },
    ],
    notas: [
      { id: "n1", tipo: "Acuerdo", texto: "Distribuidora Ruano: antes de abrir la segunda bodega, contratar gerencia financiera y cerrar tres meses con flujo positivo.", fecha: hoy, fijada: true },
      { id: "n2", tipo: "Conferencia", texto: "Idea de apertura: contar la semana en que apagué once incendios y ninguno era mío.", fecha: sumarDias(hoy, -2), fijada: false },
      { id: "n3", tipo: "Clienta", texto: "Claudia Recinos prefiere sesiones temprano. Quiere hablar del relevo con su hermano.", fecha: sumarDias(hoy, -4), fijada: false },
    ],
  };
  const dias = diasHabiles(hoy, 12);
  const agregar = (ofertaId: OfertaId, cambios: Partial<Orden>) => {
    const n = oficina.ordenes.length;
    const [nombre, empresa] = CLIENTAS[n % CLIENTAS.length];
    const tipo = oferta(ofertaId).tipo;
    oficina.ordenes.push({
      codigo: codigoNuevo(oficina.ordenes),
      ofertaId,
      cantidad: 1,
      fecha: null,
      hora: null,
      modalidad: tipo === "sesion" ? (n % 2 ? "Videollamada" : "Presencial en zona 10") : null,
      envio: tipo === "kit" ? (n % 2 ? "12 calle 4-30, zona 14, Guatemala" : "3a avenida 2-15, zona 3, Quetzaltenango") : null,
      nombre,
      empresa,
      whatsapp: `${5000 + ((n * 137) % 900)} ${1000 + ((n * 719) % 9000)}`,
      nit: n % 3 ? "CF" : `${4820000 + n * 913}-${n % 9}`,
      pago: PAGOS[n % PAGOS.length],
      pagadaEl: hoy,
      cerrada: false,
      creada: sumarDias(hoy, -(n % 4)),
      ...cambios,
    });
  };
  agregar("diagnostico", { fecha: dias[0], hora: "08:00" });
  agregar("advisory", { fecha: dias[0], hora: "14:30" });
  agregar("diagnostico", { fecha: dias[1], hora: "10:00", pagadaEl: null });
  agregar("advisory", { fecha: dias[3], hora: "08:00", pagadaEl: null });
  agregar("diagnostico", { fecha: dias[4], hora: "16:30" });
  agregar("kit", {});
  agregar("kit", { cantidad: 2, pagadaEl: null });
  agregar("kit", { cerrada: true });
  const taller = fechaTaller(oficina);
  for (let i = 0; i < 11; i++) agregar("taller", { ...taller, pagadaEl: i % 4 === 3 ? null : hoy });
  return oficina;
}
