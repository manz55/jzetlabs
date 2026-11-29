export type Modalidad = "unico" | "mensual";

export type Plan = {
  nombre: string;
  unico: number;
  mensual: number;
  plazo: string;
  incluye: string[];
};

export const PLANES: Plan[] = [
  {
    nombre: "Página Web Comercial",
    unico: 1500,
    mensual: 350,
    plazo: "5 a 10 días hábiles",
    incluye: ["Diseño profesional", "Catálogo de servicios", "Botones directos a WhatsApp y llamada", "Dominio propio y publicación"],
  },
  {
    nombre: "Tienda en Línea con Pedidos",
    unico: 3200,
    mensual: 590,
    plazo: "2 a 3 semanas",
    incluye: ["Carrito con variantes y tallas", "Cálculo de envío capital y departamental", "Pedido armado hacia WhatsApp", "Panel de productos"],
  },
  {
    nombre: "Sistema Operativo a la Medida",
    unico: 5500,
    mensual: 890,
    plazo: "3 a 6 semanas",
    incluye: ["Portada pública", "Portal de clientes o empleados", "Panel administrativo con reportes", "Control entre sedes y roles"],
  },
];

export const CONDICIONES = [
  "Son precios desde: el precio final, el alcance y la fecha van por escrito. Lo que no esté en la cotización se cotiza aparte.",
  "Con pago único, el dominio y el servidor tienen una renovación anual que se detalla en su cotización.",
  "La suscripción se cancela con un mes de aviso y le entrego su información en Excel.",
  "A los precios se les suma el 5% de factura.",
];
