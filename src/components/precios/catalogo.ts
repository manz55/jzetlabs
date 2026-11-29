export type Modalidad = "unico" | "mensual";
export type PlanId = "web" | "tienda" | "sistema";

export type Plan = {
  id: PlanId;
  nombre: string;
  para: string;
  unico: number;
  mensual: number;
  plazo: string;
  entregables: string[];
};

export const PLANES: Plan[] = [
  {
    id: "web",
    nombre: "Página Web Comercial",
    para: "Que le encuentren y le escriban",
    unico: 1500,
    mensual: 350,
    plazo: "5 a 10 días hábiles",
    entregables: ["Diseño profesional hecho para su negocio", "Catálogo de servicios", "Botones directos a WhatsApp y llamada", "Versión cuidada para celular", "Publicación en su dominio propio"],
  },
  {
    id: "tienda",
    nombre: "Tienda en Línea con Pedidos",
    para: "Vender sin contestar lo mismo cada vez",
    unico: 3200,
    mensual: 590,
    plazo: "2 a 3 semanas",
    entregables: ["Catálogo con carrito, variantes y tallas", "Cálculo de envío capital y departamental", "Pedido armado hacia su WhatsApp", "Panel para sus productos y precios", "Publicación en su dominio propio"],
  },
  {
    id: "sistema",
    nombre: "Sistema Operativo a la Medida",
    para: "Dejar el Excel y controlar la operación",
    unico: 5500,
    mensual: 890,
    plazo: "3 a 6 semanas",
    entregables: ["Portada pública", "Portal para clientes o empleados", "Panel administrativo con reportes", "Control entre sedes y roles", "Publicación en su dominio propio"],
  },
];

export type ExtraId = "pagos" | "fel" | "whatsapp" | "sucursales" | "pwa";

export type Extra = {
  id: ExtraId;
  nombre: string;
  detalle: string;
  unico: number;
  mensual: number;
  incluidoEn?: PlanId[];
};

export const EXTRAS: Extra[] = [
  { id: "pagos", nombre: "Pasarela de pago con tarjeta y VisaCuotas / MasterCuotas", detalle: "Cobros en línea directos a su cuenta bancaria.", unico: 1200, mensual: 180 },
  { id: "fel", nombre: "Integración de Facturación Electrónica FEL (SAT)", detalle: "Emisión automática de facturas con NIT o CF.", unico: 1500, mensual: 220 },
  { id: "whatsapp", nombre: "Automatización y notificaciones por WhatsApp API", detalle: "Confirmaciones y recordatorios automáticos a clientes.", unico: 950, mensual: 150 },
  { id: "sucursales", nombre: "Control multi-sucursal y roles avanzados de empleados", detalle: "Permisos separados para caja, bodega y gerencia.", unico: 1400, mensual: 200, incluidoEn: ["sistema"] },
  { id: "pwa", nombre: "App instalable en celular (PWA) con acceso directo", detalle: "Icono en pantalla de inicio para clientes o personal.", unico: 800, mensual: 120 },
];

export const CONDICION_PROVEEDORES = "Las comisiones y cuotas de la pasarela, el certificador FEL y WhatsApp (Meta) se pagan aparte a cada proveedor.";

export const MODALIDADES: Record<Modalidad, { nombre: string; ventaja: string; unidad: string; incluye: [string, string][]; condiciones: string[] }> = {
  unico: {
    nombre: "Pago Único",
    ventaja: "El sistema es suyo, sin rentas por usuario",
    unidad: "pago único",
    incluye: [
      ["Dominio", "Queda a su nombre. La renovación anual va detallada en su cotización."],
      ["Hosting", "Queda a su nombre, con su renovación anual por escrito."],
      ["Capacitación", "Le explico cómo se usa al entregarlo."],
      ["Soporte", "Directo conmigo por WhatsApp. El primer mes corrijo textos y precios sin cobrarle."],
    ],
    condiciones: ["Lo que no esté en la cotización se cotiza aparte.", "A los precios se les suma el 5% de factura."],
  },
  mensual: {
    nombre: "Suscripción Mensual",
    ventaja: "Sin inversión inicial fuerte",
    unidad: "al mes",
    incluye: [
      ["Dominio", "Incluido en su cuota mensual."],
      ["Hosting", "Incluido en su cuota mensual."],
      ["Capacitación", "Le explico cómo se usa al entregarlo."],
      ["Soporte", "Directo conmigo por WhatsApp."],
    ],
    condiciones: ["Se cancela con un mes de aviso y le entrego su información en Excel.", "Lo que no esté en la cotización se cotiza aparte.", "A los precios se les suma el 5% de factura."],
  },
};
