import { HeartPulse, PawPrint, ReceiptText, TreePalm, Truck, Wrench, type LucideIcon } from "lucide-react";
import type { Tono } from "./Estado";

export type Capa = { titulo: string; funciones: string[]; seConstruyeEnElProyecto?: boolean };

export type Fila = { titulo: string; detalle: string; monto: number; inicial: number };

export type Panel = {
  titulo: string;
  estados: { texto: string; tono: Tono }[];
  hechas: { etiqueta: string; base: number };
  pendientes: { etiqueta: string; base: number };
  dinero: { etiqueta: string; base: number };
  filas: Fila[];
};

export type Rubro = {
  id: "salud" | "distribuidoras" | "tiempo" | "ferreterias" | "veterinarias" | "planilla";
  nombre: string;
  Icono: LucideIcon;
  problema: string;
  sintomas: string[];
  panel: Panel;
  capas: [Capa, Capa, Capa];
  demo: { href: string; boton: string };
  otrasDemos?: { href: string; nombre: string }[];
};

export const RUBROS: Rubro[] = [
  {
    id: "salud",
    nombre: "Clínicas y Salud",
    Icono: HeartPulse,
    problema: "Las citas y los resultados se piden por teléfono y por chat.",
    sintomas: [
      "Recepción pierde la mañana confirmando horarios por WhatsApp.",
      "El paciente llama para saber si ya está su resultado.",
      "Lo cobrado en caja y lo pendiente por seguro se cuadra a mano.",
    ],
    panel: {
      titulo: "Panel médico y caja",
      estados: [
        { texto: "En espera", tono: "pendiente" },
        { texto: "En consulta", tono: "proceso" },
        { texto: "Pagada", tono: "listo" },
      ],
      hechas: { etiqueta: "Atendidos hoy", base: 8 },
      pendientes: { etiqueta: "Por atender", base: 6 },
      dinero: { etiqueta: "Cobrado hoy", base: 2400 },
      filas: [
        { titulo: "Ana Pérez", detalle: "08:30 · Consulta general", monto: 300, inicial: 2 },
        { titulo: "Carlos Ajú", detalle: "09:00 · Hematología completa", monto: 175, inicial: 1 },
        { titulo: "Lucía Morales", detalle: "09:40 · Ultrasonido", monto: 450, inicial: 0 },
        { titulo: "Pedro Chávez", detalle: "10:15 · Pediatría", monto: 350, inicial: 0 },
      ],
    },
    capas: [
      { titulo: "Reserva pública", funciones: ["Especialidades, médicos y laboratorio", "Seguros y ubicación a la vista", "Solicitud de cita en línea"] },
      { titulo: "Portal del paciente", funciones: ["Resultados de laboratorio en línea", "Próxima cita", "Recetas médicas"] },
      { titulo: "Panel médico y caja", funciones: ["Agenda del día y órdenes de laboratorio", "Cobrado hoy y pendiente por seguro", "Aviso de resultados listos por WhatsApp"] },
    ],
    demo: { href: "/demos/clinica-medica/", boton: "Abrir demo completa" },
    otrasDemos: [
      { href: "/demos/oftalmologia/", nombre: "Oftalmología y óptica" },
      { href: "/demos/medicina/", nombre: "Medicina general" },
    ],
  },
  {
    id: "distribuidoras",
    nombre: "Distribuidoras",
    Icono: Truck,
    problema: "Los pedidos de las tiendas llegan en audios y listas sueltas.",
    sintomas: [
      "Cada pedido se vuelve a digitar antes de armarlo en bodega.",
      "El crédito de cada comercio vive en un Excel que se actualiza después.",
      "Para saber qué lleva cada camión hay que llamar al piloto.",
    ],
    panel: {
      titulo: "Bodega y rutas",
      estados: [
        { texto: "Recibido", tono: "pendiente" },
        { texto: "Armando", tono: "proceso" },
        { texto: "En ruta", tono: "listo" },
      ],
      hechas: { etiqueta: "Despachados", base: 12 },
      pendientes: { etiqueta: "Por despachar", base: 7 },
      dinero: { etiqueta: "Venta en ruta", base: 18400 },
      filas: [
        { titulo: "Tienda La Bendición", detalle: "Pedido 1042 · Zona 18", monto: 1860, inicial: 2 },
        { titulo: "Abarrotería San José", detalle: "Pedido 1043 · Mixco", monto: 2340, inicial: 1 },
        { titulo: "Depósito El Centro", detalle: "Pedido 1044 · Villa Nueva", monto: 4120, inicial: 0 },
        { titulo: "Miscelánea Rosita", detalle: "Pedido 1045 · Zona 7", monto: 980, inicial: 0 },
      ],
    },
    capas: [
      { titulo: "Catálogo mayorista", funciones: ["Venta por caja y fardo", "Existencia en bodega a la vista", "Descuento por volumen automático"] },
      { titulo: "Portal de tiendas", funciones: ["Estado de cuenta y línea de crédito", "Reporte de transferencias BI o BAC", "Seguimiento del pedido en ruta"] },
      { titulo: "Bodega y rutas", funciones: ["Cola de armado y despacho", "Productos con stock crítico", "Manifiesto de carga por ruta"] },
    ],
    demo: { href: "/demos/distribuidora/", boton: "Abrir demo completa" },
  },
  {
    id: "tiempo",
    nombre: "Tiempo Compartido",
    Icono: TreePalm,
    problema: "Reservas, cuotas y huéspedes se controlan por sede y por correo.",
    sintomas: [
      "El socio llama para saber cuántos puntos tiene y qué fechas quedan.",
      "Los comprobantes de cuota llegan por chat y se revisan uno por uno.",
      "La recepción de destino se entera tarde de quién viene de otra sede.",
    ],
    panel: {
      titulo: "Panel del club y reservas",
      estados: [
        { texto: "Solicitada", tono: "pendiente" },
        { texto: "En revisión", tono: "proceso" },
        { texto: "Confirmada", tono: "listo" },
      ],
      hechas: { etiqueta: "Confirmadas", base: 14 },
      pendientes: { etiqueta: "Por aprobar", base: 6 },
      dinero: { etiqueta: "Cuotas cobradas", base: 9600 },
      filas: [
        { titulo: "Familia Estrada", detalle: "Monterrico · 3 noches", monto: 850, inicial: 2 },
        { titulo: "Familia Barrios", detalle: "Atitlán · 2 noches", monto: 850, inicial: 1 },
        { titulo: "Familia Monzón", detalle: "Antigua · 4 noches", monto: 1200, inicial: 0 },
        { titulo: "Familia Sical", detalle: "Río Dulce · 2 noches", monto: 950, inicial: 0 },
      ],
    },
    capas: [
      { titulo: "Destinos y membresías", funciones: ["Buscador de disponibilidad", "Planes de membresía comparados", "Inscripción en línea"] },
      { titulo: "Portal del socio", funciones: ["Carné digital con QR", "Puntos, canjes y pases de invitado", "Reporte de cuota de mantenimiento"] },
      { titulo: "Panel del club", funciones: ["Ocupación y llegadas por sede", "Solicitudes por aprobar y contratos en mora", "Alertas de traslado entre sedes"] },
    ],
    demo: { href: "/demos/tiempo-compartido/", boton: "Abrir demo completa" },
  },
  {
    id: "ferreterias",
    nombre: "Ferreterías y Retail",
    Icono: Wrench,
    problema: "Cada cotización se arma a mano mientras el cliente espera.",
    sintomas: [
      "El vendedor confirma existencias preguntando a bodega.",
      "El flete se calcula de memoria según la zona.",
      "La orden llega incompleta y hay que volver a llamar.",
    ],
    panel: {
      titulo: "Cotizador de obra",
      estados: [
        { texto: "En la orden", tono: "pendiente" },
        { texto: "Confirmado", tono: "listo" },
      ],
      hechas: { etiqueta: "Confirmados", base: 0 },
      pendientes: { etiqueta: "Por confirmar", base: 4 },
      dinero: { etiqueta: "Total confirmado", base: 0 },
      filas: [
        { titulo: "Cemento UGC 42.5 kg", detalle: "40 sacos × Q82", monto: 3280, inicial: 1 },
        { titulo: "Varilla 3/8 grado 40", detalle: "60 varillas × Q31", monto: 1860, inicial: 0 },
        { titulo: "Block 14 × 19 × 39", detalle: "500 unidades × Q6.50", monto: 3250, inicial: 0 },
        { titulo: "Lámina aluzinc cal. 26", detalle: "18 láminas × Q199", monto: 3582, inicial: 0 },
      ],
    },
    capas: [
      { titulo: "Catálogo y cotizador", funciones: ["Catálogo técnico con existencias", "Calculadora de materiales de obra", "Flete por zona y orden por WhatsApp"] },
      { titulo: "Cuenta de constructoras", funciones: ["Historial de órdenes y facturas", "Saldo de la línea de crédito", "Repetición de pedidos"], seConstruyeEnElProyecto: true },
      { titulo: "Ventas e inventario", funciones: ["Aprobación de órdenes", "Inventario por sucursal", "Alertas de reposición"], seConstruyeEnElProyecto: true },
    ],
    demo: { href: "/demos/ferreteria/", boton: "Abrir demo del catálogo" },
  },
  {
    id: "veterinarias",
    nombre: "Veterinarias",
    Icono: PawPrint,
    problema: "El carné de vacunas está en papel y los recordatorios dependen de la memoria.",
    sintomas: [
      "Las consultas y el grooming se enciman en el cuaderno.",
      "El dueño no recuerda cuándo toca la próxima vacuna.",
      "Pedidos de concentrado y cobros quedan repartidos en chats.",
    ],
    panel: {
      titulo: "Panel veterinaria",
      estados: [
        { texto: "Agendada", tono: "pendiente" },
        { texto: "En atención", tono: "proceso" },
        { texto: "Cobrada", tono: "listo" },
      ],
      hechas: { etiqueta: "Completadas", base: 7 },
      pendientes: { etiqueta: "Por atender", base: 6 },
      dinero: { etiqueta: "Cobrado hoy", base: 1850 },
      filas: [
        { titulo: "Luna", detalle: "Vacuna séxtuple · Sra. Ortiz", monto: 175, inicial: 2 },
        { titulo: "Max", detalle: "Baño y corte · Sr. Lemus", monto: 160, inicial: 1 },
        { titulo: "Kira", detalle: "Consulta · Sra. Tzul", monto: 200, inicial: 0 },
        { titulo: "Toby", detalle: "Desparasitación · Sr. Ruano", monto: 90, inicial: 0 },
      ],
    },
    capas: [
      { titulo: "Servicios y tienda", funciones: ["Tarifario de consulta y grooming", "Solicitud de cita en línea", "Concentrado a domicilio"] },
      { titulo: "Mis mascotas", funciones: ["Carné de vacunas digital", "Citas y cambios de horario", "Saldo por pagar en clínica"] },
      { titulo: "Panel veterinaria", funciones: ["Agenda del día y estaciones de grooming", "Solicitudes por aprobar y cobros", "Recordatorios de vacunas por WhatsApp"] },
    ],
    demo: { href: "/demos/veterinaria/", boton: "Abrir demo completa" },
  },
  {
    id: "planilla",
    nombre: "Planilla y RR.HH.",
    Icono: ReceiptText,
    problema: "La quincena se arma en Excel, revisando horas y descuentos uno por uno.",
    sintomas: [
      "IGSS, bonificación y horas extra se calculan con fórmulas que solo una persona entiende.",
      "El colaborador pide su boleta y su saldo de vacaciones por chat.",
      "El archivo de pago para el banco se vuelve a digitar.",
    ],
    panel: {
      titulo: "Panel de planilla",
      estados: [
        { texto: "Pendiente", tono: "pendiente" },
        { texto: "Revisada", tono: "proceso" },
        { texto: "Boleta lista", tono: "listo" },
      ],
      hechas: { etiqueta: "Boletas listas", base: 18 },
      pendientes: { etiqueta: "Por revisar", base: 6 },
      dinero: { etiqueta: "Líquido aprobado", base: 62400 },
      filas: [
        { titulo: "Marta Gómez", detalle: "Quincena · 4 horas extra", monto: 2185, inicial: 2 },
        { titulo: "José Cuxil", detalle: "Quincena · bonificación", monto: 1940, inicial: 1 },
        { titulo: "Sofía Marroquín", detalle: "Quincena · anticipo", monto: 2310, inicial: 0 },
        { titulo: "Diego Xol", detalle: "Quincena · 6 horas extra", monto: 2050, inicial: 0 },
      ],
    },
    capas: [
      { titulo: "Solución y simulador", funciones: ["Calculadora de salario para Guatemala", "IGSS, Bonificación Incentivo y provisiones", "Funciones y planes a la vista"] },
      { titulo: "Portal del colaborador", funciones: ["Boletas de pago digitales", "Solicitud de vacaciones", "Bono 14 y aguinaldo acumulados"] },
      { titulo: "Panel de planilla", funciones: ["Cierre de quincena", "Solicitudes por aprobar", "Archivo de pago para el banco"] },
    ],
    demo: { href: "/demos/planilla/", boton: "Abrir demo completa" },
  },
];
