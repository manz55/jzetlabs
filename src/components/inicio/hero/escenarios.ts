export type EscenarioId = "clinica" | "tienda" | "taller";

export type Registro = {
  id: string;
  momento: string;
  cliente: string;
  detalle: string;
  monto: number;
  estadoInicial: number;
};

export type Escenario = {
  id: EscenarioId;
  nombre: string;
  archivo: string;
  columnas: [string, string, string];
  filas: { celdas: [string, string, string]; error?: number }[];
  problemas: [string, string, string];
  sistema: string;
  estados: [string, string, string];
  registros: Registro[];
};

export const ESCENARIOS: Escenario[] = [
  {
    id: "clinica",
    nombre: "Clínica o Consultorio",
    archivo: "citas FINAL (2).xlsx",
    columnas: ["Hora", "Paciente", "Pago"],
    filas: [
      { celdas: ["10:00", "Ana Pérez", "pagó?"] },
      { celdas: ["10:00", "Luis García", ""], error: 0 },
      { celdas: ["11:30", "Sra. de la zona 7", "debe Q???"], error: 2 },
    ],
    problemas: ["3 mensajes sin responder", "Cita duplicada a las 10:00", "Saldo pendiente sin anotar"],
    sistema: "Agenda de hoy",
    estados: ["Por confirmar", "Confirmada", "Cobrada"],
    registros: [
      { id: "ana", momento: "10:00", cliente: "Ana Pérez", detalle: "Consulta general, BAC", monto: 250, estadoInicial: 2 },
      { id: "luis", momento: "10:45", cliente: "Luis García", detalle: "Movida sola de las 10:00", monto: 300, estadoInicial: 1 },
      { id: "marta", momento: "11:30", cliente: "Marta Xol", detalle: "Control, saldo anotado", monto: 425, estadoInicial: 0 },
    ],
  },
  {
    id: "tienda",
    nombre: "Tienda o Distribuidora",
    archivo: "pedidos sábado (copia).xlsx",
    columnas: ["Cliente", "Pedido", "Pago"],
    filas: [
      { celdas: ["Abarrotería Lupita", "12 cajas?", "depósito?"], error: 2 },
      { celdas: ["Don Carlos", "ya no hay", "pagado"], error: 1 },
      { celdas: ["la de Mixco", "ver chat", ""], error: 1 },
    ],
    problemas: ["7 pedidos mezclados en el chat", "Producto vendido sin existencia", "Transferencia BI sin confirmar"],
    sistema: "Pedidos de hoy",
    estados: ["Pedido nuevo", "En ruta", "Cobrado"],
    registros: [
      { id: "lupita", momento: "08:15", cliente: "Abarrotería Lupita", detalle: "12 cajas, Transferencia BI", monto: 1260, estadoInicial: 2 },
      { id: "carlos", momento: "09:40", cliente: "Tienda Don Carlos", detalle: "Existencia apartada, Visanet", monto: 685, estadoInicial: 1 },
      { id: "mixco", momento: "10:05", cliente: "Depósito San Cristóbal", detalle: "Ruta Mixco, contra entrega", monto: 940, estadoInicial: 0 },
    ],
  },
  {
    id: "taller",
    nombre: "Servicios o Taller",
    archivo: "trabajos nov.xlsx",
    columnas: ["Bahía", "Trabajo", "Anticipo"],
    filas: [
      { celdas: ["1, 9:00", "Frenos Hilux", "efectivo?"], error: 2 },
      { celdas: ["1, 9:00", "Afinación Yaris", ""], error: 0 },
      { celdas: ["?", "el carro gris", "no sé"], error: 1 },
    ],
    problemas: ["Cliente preguntando por su carro desde ayer", "Dos trabajos en la misma bahía a las 9:00", "Anticipo en efectivo sin anotar"],
    sistema: "Órdenes de trabajo",
    estados: ["Recibido", "Autorizado", "Cobrado"],
    registros: [
      { id: "hilux", momento: "09:00", cliente: "Pedro Ajú", detalle: "Frenos Hilux, bahía 1", monto: 875, estadoInicial: 2 },
      { id: "yaris", momento: "09:00", cliente: "Sofía Marroquín", detalle: "Afinación, pasó a bahía 2", monto: 640, estadoInicial: 1 },
      { id: "civic", momento: "11:00", cliente: "Diego López", detalle: "Diagnóstico, aviso enviado", monto: 325, estadoInicial: 0 },
    ],
  },
];
