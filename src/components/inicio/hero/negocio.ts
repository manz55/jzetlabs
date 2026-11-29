import { Cake, Scissors, Wrench } from "lucide-react";

export const CATALOGO = [
  { id: "corte", nombre: "Corte y barba", nota: "Servicio · 45 min", monto: 85, Icono: Scissors },
  { id: "pastel", nombre: "Pastel de 1 libra", nota: "Producto · por encargo", monto: 160, Icono: Cake },
  { id: "aceite", nombre: "Cambio de aceite", nota: "Servicio · 1 hora", monto: 325, Icono: Wrench },
] as const;

export type ArticuloId = (typeof CATALOGO)[number]["id"];

export const HORAS = ["10:00", "14:30", "16:00"] as const;
export type Hora = (typeof HORAS)[number];

export const METODOS = ["Efectivo", "Transferencia BI", "Visanet"] as const;

export const CLIENTES_NUEVOS = ["María López", "Carlos Ajú", "Sofía Marroquín", "Diego Xol"];

export type Pedido = {
  id: number;
  cliente: string;
  detalle: string;
  hora: string;
  monto: number;
  pago: (typeof METODOS)[number];
  confirmado: boolean;
};

export const PEDIDOS_INICIALES: Pedido[] = [
  { id: 2, cliente: "Luis García", detalle: "Pastel de 1 libra", hora: "11:30", monto: 160, pago: "Transferencia BI", confirmado: false },
  { id: 1, cliente: "Ana Pérez", detalle: "Corte y barba", hora: "09:00", monto: 85, pago: "Efectivo", confirmado: true },
];
