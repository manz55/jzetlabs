export type DemoDeRubro = { nombre: string; href: string; panel: string; resuelve: string };

export type RubroId = "clinicas" | "hoteles" | "eventos" | "ferreterias" | "salones" | "comercios" | "empresas";

export const RUBROS: { id: RubroId; nombre: string; demos: DemoDeRubro[] }[] = [
  {
    id: "clinicas",
    nombre: "Clínicas",
    demos: [
      { nombre: "Clínica dental", href: "/demos/clinica/", panel: "#panel", resuelve: "Control de citas, expediente con odontograma y saldos por cobrar." },
      { nombre: "Pediatría", href: "/demos/pediatria/", panel: "#panel", resuelve: "Citas sin cruces y vacunas por edad en el carné de cada niño." },
      { nombre: "Centro médico y laboratorio", href: "/demos/clinica-medica/", panel: "#panel", resuelve: "Resultados y recetas en línea, para que no llamen a preguntar." },
      { nombre: "Oftalmología y óptica", href: "/demos/oftalmologia/", panel: "#panel", resuelve: "Citas, receta digital y estado de cada lente en el taller." },
      { nombre: "Veterinaria", href: "/demos/veterinaria/", panel: "#panel", resuelve: "Agenda, carné de vacunas y grooming en una sola pantalla." },
    ],
  },
  {
    id: "hoteles",
    nombre: "Hoteles",
    demos: [
      { nombre: "Hotel boutique", href: "/demos/hotel-boutique/", panel: "#recepcion", resuelve: "Reserva directa, habitaciones libres y control de recepción." },
      { nombre: "Tiempo compartido", href: "/demos/tiempo-compartido/", panel: "#panel", resuelve: "Reservas de socios, carné QR y control entre sedes." },
    ],
  },
  {
    id: "eventos",
    nombre: "Eventos y comida",
    demos: [
      { nombre: "Mobiliario para eventos", href: "/demos/eventos/", panel: "#panel", resuelve: "Cotización por fecha disponible, anticipo del 50% y logística de bodega." },
      { nombre: "Convivios y stands", href: "/demos/convivios/", panel: "#cierre", resuelve: "Existencias por puesto, caja, despacho y cierre del evento." },
      { nombre: "Restaurante", href: "/demos/restaurante/", panel: "#panel", resuelve: "Pedidos y reservas de mesa que llegan ordenados a cocina y salón." },
      { nombre: "Pastelería", href: "/demos/pasteleria/", panel: "#admin", resuelve: "Encargos con fecha de entrega y anticipo del 50% anotado." },
    ],
  },
  {
    id: "ferreterias",
    nombre: "Ferreterías",
    demos: [
      { nombre: "Ferretería", href: "/demos/ferreteria/", panel: "#bodega", resuelve: "Catálogo con cálculo de obra y flete, crédito a contratistas y bodega." },
      { nombre: "Distribuidora", href: "/demos/distribuidora/", panel: "#panel", resuelve: "Pedidos de tiendas, rutas de reparto y cobros pendientes." },
    ],
  },
  {
    id: "salones",
    nombre: "Salones y gimnasios",
    demos: [
      { nombre: "Estética y spa", href: "/demos/salon/", panel: "#panel", resuelve: "Agenda por cabina y control de sesiones de cada paquete prepagado." },
      { nombre: "Cosméticos y salón", href: "/demos/cosmeticos/", panel: "#panel", resuelve: "Citas, apartados de producto, puntos y existencias por tono." },
      { nombre: "Consultora de belleza", href: "/demos/perfil-belleza/", panel: "#panel", resuelve: "Pedidos de catálogo y seguimiento a cada clienta." },
      { nombre: "Gimnasio", href: "/demos/gimnasio/", panel: "#recepcion", resuelve: "Mensualidades al día, pase con QR y reserva de clases." },
    ],
  },
  {
    id: "comercios",
    nombre: "Comercios",
    demos: [
      { nombre: "Celulares", href: "/demos/celulares/", panel: "#panel", resuelve: "Venta en cuotas, inventario y rastreo de equipos en taller." },
      { nombre: "Tienda de ropa", href: "/demos/ropa/", panel: "#panel", resuelve: "Catálogo por talla que descuenta existencias con cada orden." },
      { nombre: "Perfumería", href: "/demos/perfumeria/", panel: "#panel", resuelve: "Sets de prueba, decants por presentación y stock de esencias en mililitros." },
      { nombre: "Boutique", href: "/demos/boutique/", panel: "#panel", resuelve: "Apartados de 48 horas y piezas en consignación bajo control." },
    ],
  },
  {
    id: "empresas",
    nombre: "Servicios y empresas",
    demos: [
      { nombre: "Gestión de campo y flota", href: "/demos/controlop/", panel: "#", resuelve: "Marcaje con GPS, evidencias con foto y mantenimiento de vehículos por kilometraje." },
      { nombre: "Personal y operaciones de CCTV y redes", href: "/demos/tecnico/", panel: "#panel", resuelve: "Dónde está cada técnico, cuánto gana con bonos y descuentos, qué vehículo y material usó." },
      { nombre: "Taller mecánico", href: "/demos/taller-mecanico/", panel: "#panel", resuelve: "Aprobación de presupuestos y seguimiento del carro por placa." },
      { nombre: "Compras y bodega", href: "/demos/compras-bodega/", panel: "#panel", resuelve: "Facturas de proveedores, gastos y salidas de inventario por código de barras." },
      { nombre: "Planilla y RR.HH.", href: "/demos/planilla/", panel: "#panel", resuelve: "Quincenas con IGSS, boletas, vacaciones y archivo para el banco." },
      { nombre: "Marca ejecutiva", href: "/demos/fundadora/", panel: "#oficina", resuelve: "Agenda con anticipo, tienda y oficina para quien dirige." },
      { nombre: "Diario digital", href: "/demos/medio-comunicacion/", panel: "#redaccion", resuelve: "Publicar noticias y ver la sala de redacción en vivo." },
    ],
  },
];
