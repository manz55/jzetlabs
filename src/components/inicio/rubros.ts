import { Boxes, HeartPulse, PawPrint, TreePalm, Wrench, type LucideIcon } from "lucide-react";
import clinica from "@/assets/inicio/panel-clinica.jpg";
import distribuidora from "@/assets/inicio/panel-distribuidora.jpg";
import tiempo from "@/assets/inicio/panel-tiempo.jpg";
import ferreteria from "@/assets/inicio/catalogo-ferreteria.jpg";
import veterinaria from "@/assets/inicio/panel-veterinaria.jpg";

export type Capa = { nombre: string; titulo: string; funciones: string[]; seConstruyeEnElProyecto?: boolean };

export type Rubro = {
  id: string;
  nombre: string;
  Icono: LucideIcon;
  problema: string;
  sintomas: string[];
  capas: [Capa, Capa, Capa];
  demo: { href: string; boton: string };
  otrasDemos?: { href: string; nombre: string }[];
  captura: { imagen: string; alto: number; pie: string };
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
    capas: [
      {
        nombre: "Portada de conversión",
        titulo: "Reserva pública",
        funciones: ["Especialidades, médicos y laboratorio", "Seguros y ubicación a la vista", "Solicitud de cita en línea"],
      },
      {
        nombre: "Portal de autogestión",
        titulo: "Portal del paciente",
        funciones: ["Resultados de laboratorio en línea", "Próxima cita", "Recetas médicas"],
      },
      {
        nombre: "Panel de control",
        titulo: "Panel médico y caja",
        funciones: ["Agenda del día y órdenes de laboratorio", "Cobrado hoy y pendiente por seguro", "Aviso de resultados listos por WhatsApp"],
      },
    ],
    demo: { href: "/demos/clinica-medica/", boton: "Abrir demo funcional completa" },
    otrasDemos: [
      { href: "/demos/oftalmologia/", nombre: "Oftalmología y óptica" },
      { href: "/demos/medicina/", nombre: "Medicina general" },
    ],
    captura: { imagen: clinica, alto: 800, pie: "Panel médico y caja del centro médico" },
  },
  {
    id: "distribuidoras",
    nombre: "Distribuidoras y Mayoristas",
    Icono: Boxes,
    problema: "Los pedidos de las tiendas llegan en audios y listas sueltas.",
    sintomas: [
      "Cada pedido se vuelve a digitar antes de armarlo en bodega.",
      "El crédito de cada comercio vive en un Excel que se actualiza después.",
      "Para saber qué lleva cada camión hay que llamar al piloto.",
    ],
    capas: [
      {
        nombre: "Portada de conversión",
        titulo: "Catálogo mayorista",
        funciones: ["Venta por caja y fardo", "Existencia en bodega a la vista", "Descuento por volumen automático"],
      },
      {
        nombre: "Portal de autogestión",
        titulo: "Portal de tiendas",
        funciones: ["Estado de cuenta y línea de crédito", "Reporte de transferencias BI o BAC", "Seguimiento del pedido en ruta"],
      },
      {
        nombre: "Panel de control",
        titulo: "Bodega y rutas",
        funciones: ["Cola de armado y despacho", "Productos con stock crítico", "Manifiesto de carga por ruta"],
      },
    ],
    demo: { href: "/demos/distribuidora/", boton: "Abrir demo funcional completa" },
    captura: { imagen: distribuidora, alto: 800, pie: "Panel de bodega y rutas de la distribuidora" },
  },
  {
    id: "clubes",
    nombre: "Clubes y Tiempo Compartido",
    Icono: TreePalm,
    problema: "Reservas, cuotas y huéspedes se controlan por sede y por correo.",
    sintomas: [
      "El socio llama para saber cuántos puntos tiene y qué fechas quedan.",
      "Los comprobantes de cuota llegan por chat y se revisan uno por uno.",
      "La recepción de destino se entera tarde de quién viene de otra sede.",
    ],
    capas: [
      {
        nombre: "Portada de conversión",
        titulo: "Destinos y membresías",
        funciones: ["Buscador de disponibilidad", "Planes de membresía comparados", "Inscripción en línea"],
      },
      {
        nombre: "Portal de autogestión",
        titulo: "Portal del socio",
        funciones: ["Carné digital con QR", "Puntos, canjes y pases de invitado", "Reporte de cuota de mantenimiento"],
      },
      {
        nombre: "Panel de control",
        titulo: "Panel del club y reservas",
        funciones: ["Ocupación y llegadas por sede", "Solicitudes por aprobar y contratos en mora", "Alertas de traslado entre sedes"],
      },
    ],
    demo: { href: "/demos/tiempo-compartido/", boton: "Abrir demo funcional completa" },
    captura: { imagen: tiempo, alto: 800, pie: "Panel del club con traslados entre sedes" },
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
    capas: [
      {
        nombre: "Portada de conversión",
        titulo: "Catálogo y cotizador",
        funciones: ["Catálogo técnico con existencias", "Calculadora de materiales de obra", "Flete por zona y orden por WhatsApp"],
      },
      {
        nombre: "Portal de autogestión",
        titulo: "Cuenta de constructoras",
        funciones: ["Historial de órdenes y facturas", "Saldo de la línea de crédito", "Repetición de pedidos"],
        seConstruyeEnElProyecto: true,
      },
      {
        nombre: "Panel de control",
        titulo: "Ventas e inventario",
        funciones: ["Aprobación de órdenes", "Inventario por sucursal", "Alertas de reposición"],
        seConstruyeEnElProyecto: true,
      },
    ],
    demo: { href: "/demos/ferreteria/", boton: "Abrir demo del catálogo" },
    captura: { imagen: ferreteria, alto: 773, pie: "Catálogo público de la ferretería" },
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
    capas: [
      {
        nombre: "Portada de conversión",
        titulo: "Servicios y tienda",
        funciones: ["Tarifario de consulta y grooming", "Solicitud de cita en línea", "Concentrado a domicilio"],
      },
      {
        nombre: "Portal de autogestión",
        titulo: "Mis mascotas",
        funciones: ["Carné de vacunas digital", "Citas y cambios de horario", "Saldo por pagar en clínica"],
      },
      {
        nombre: "Panel de control",
        titulo: "Panel veterinaria",
        funciones: ["Agenda del día y estaciones de grooming", "Solicitudes por aprobar y cobros", "Recordatorios de vacunas por WhatsApp"],
      },
    ],
    demo: { href: "/demos/veterinaria/", boton: "Abrir demo funcional completa" },
    captura: { imagen: veterinaria, alto: 800, pie: "Panel de la clínica veterinaria" },
  },
];
