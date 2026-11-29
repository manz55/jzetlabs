export type DemoItem = { nombre: string; href: string; para: string; avisoSiempre?: boolean };

export const GRUPOS_DEMOS: { grupo: string; demos: DemoItem[] }[] = [
  {
    grupo: "Landing pages",
    demos: [
      { nombre: "Fundadora", href: "/demos/fundadora/", para: "Marca personal de una emprendedora" },
      { nombre: "Cosméticos", href: "/demos/cosmeticos/", para: "Marca de maquillaje con cursos" },
      { nombre: "Restaurante", href: "/demos/restaurante/", para: "Menú en línea y pedidos" },
      { nombre: "Hotel boutique", href: "/demos/hotel/", para: "Disponibilidad, habitaciones y reserva con chat" },
      { nombre: "Taller mecánico", href: "/demos/taller-mecanico/", para: "Auxilio 24/7, ¿puedo manejar así?, seguimiento por placa y panel", avisoSiempre: true },
      { nombre: "Diario digital", href: "/demos/medio-comunicacion/", para: "Portada, última hora, secciones y boletín", avisoSiempre: true },
    ],
  },
  {
    grupo: "Tiendas en línea",
    demos: [
      { nombre: "Celulares", href: "/demos/celulares/", para: "Visacuotas, orden por WhatsApp y taller con rastreo" },
      { nombre: "Tienda de ropa", href: "/demos/ropa/", para: "Catálogo por tallas, outfit con descuento y panel de órdenes" },
      { nombre: "Boutique", href: "/demos/boutique/", para: "Piezas únicas, apartados y consignación" },
      { nombre: "Perfil de belleza", href: "/demos/perfil-belleza/", para: "Consultoras de catálogo: perfil de la clienta y pedidos" },
      { nombre: "Pastelería", href: "/demos/pasteleria/", para: "Pasteles por encargo con anticipo" },
      { nombre: "Ferretería", href: "/demos/ferreteria/", para: "Catálogo técnico, calculadora de obra y flete por zona" },
    ],
  },
  {
    grupo: "Sistemas a medida",
    demos: [
      { nombre: "Distribuidora", href: "/demos/distribuidora/", para: "Pedidos de tiendas, rutas y cobros" },
      { nombre: "Planilla y RR.HH.", href: "/demos/planilla/", para: "Quincenas con IGSS, boletas, vacaciones y archivo para el banco", avisoSiempre: true },
      { nombre: "Gimnasio", href: "/demos/gimnasio/", para: "Planes, reserva de clases, pase con QR y panel de recepción", avisoSiempre: true },
      { nombre: "Tiempo compartido", href: "/demos/tiempo-compartido/", para: "Reservas con puntos o tarjeta, carné QR y panel del resort" },
      { nombre: "Clínica dental", href: "/demos/clinica/", para: "Citas, odontograma y saldos" },
      { nombre: "Pediatría", href: "/demos/pediatria/", para: "Vacunas por edad, crecimiento y citas" },
      { nombre: "Medicina general", href: "/demos/medicina/", para: "Control de presión y azúcar, recetas y chequeos" },
      { nombre: "Centro Médico y Laboratorio", href: "/demos/clinica-medica/", para: "Citas, resultados de lab en línea, recetas y caja", avisoSiempre: true },
      { nombre: "Oftalmología y Óptica", href: "/demos/oftalmologia/", para: "Citas, receta digital, aros y taller óptico", avisoSiempre: true },
      { nombre: "Veterinaria y Grooming", href: "/demos/veterinaria/", para: "Citas, carnet de vacunas, pet shop y panel de la clínica", avisoSiempre: true },
      { nombre: "Salón de belleza", href: "/demos/salon/", para: "Diagnóstico capilar, citas, expediente de color y panel", avisoSiempre: true },
      { nombre: "Mobiliario para eventos", href: "/demos/eventos/", para: "Cotizador por fecha, portal del cliente y logística de bodega", avisoSiempre: true },
      { nombre: "Convivios y Stands", href: "/demos/convivios/", para: "Stock por puesto, caja, despacho y cierre del evento", avisoSiempre: true },
    ],
  },
];
