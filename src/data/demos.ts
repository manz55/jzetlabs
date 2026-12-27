export type DemoItem = { nombre: string; href: string; para: string; avisoSiempre?: boolean };

export type CategoriaDemo = "sistema" | "tienda" | "sitio";

export const GRUPOS_DEMOS: { grupo: string; categoria: CategoriaDemo; demos: DemoItem[] }[] = [
  {
    grupo: "Landing pages",
    categoria: "sitio",
    demos: [
      { nombre: "Fundadora", href: "/demos/fundadora/", para: "Marca ejecutiva, agenda con tienda y oficina de la CEO" },
      { nombre: "Cosméticos", href: "/demos/cosmeticos/", para: "Salón, perfil de clienta y panel" },
      { nombre: "Restaurante", href: "/demos/restaurante/", para: "Menú en línea y pedidos" },
      { nombre: "Hotel boutique", href: "/demos/hotel-boutique/", para: "Reserva directa, portal del huésped y panel de recepción" },
      { nombre: "Taller mecánico", href: "/demos/taller-mecanico/", para: "Auxilio 24/7, ¿puedo manejar así?, seguimiento por placa y panel", avisoSiempre: true },
      { nombre: "Diario digital", href: "/demos/medio-comunicacion/", para: "Lector completo, última hora y sala de redacción en vivo", avisoSiempre: true },
    ],
  },
  {
    grupo: "Tiendas en línea",
    categoria: "tienda",
    demos: [
      { nombre: "Celulares", href: "/demos/celulares/", para: "Visacuotas, orden por WhatsApp y taller con rastreo" },
      { nombre: "Tienda de ropa", href: "/demos/ropa/", para: "Catálogo por tallas, outfit con descuento y panel de órdenes" },
      { nombre: "Boutique", href: "/demos/boutique/", para: "Apartados por 48 horas, consignación, perfil y panel", avisoSiempre: true },
      { nombre: "Perfumería", href: "/demos/perfumeria/", para: "Set de descubrimiento, decants por mililitro y stock de esencias", avisoSiempre: true },
      { nombre: "Perfil de belleza", href: "/demos/perfil-belleza/", para: "Consultoras de catálogo: perfil de la clienta y pedidos" },
      { nombre: "Pastelería", href: "/demos/pasteleria/", para: "Vitrina del día y encargos con anticipo" },
      { nombre: "Ferretería", href: "/demos/ferreteria/", para: "Calculadora de obra, crédito para contratistas y bodega" },
    ],
  },
  {
    grupo: "Sistemas a medida",
    categoria: "sistema",
    demos: [
      { nombre: "ControlOp, campo y flota", href: "/demos/controlop/", para: "Marcaje con GPS, evidencias con foto, flota por kilometraje y bonos", avisoSiempre: true },
      { nombre: "Climatec, personal y operaciones", href: "/demos/tecnico/", para: "CCTV y redes: monitoreo GPS, nómina, flota, materiales y app del empleado", avisoSiempre: true },
      { nombre: "Distribuidora", href: "/demos/distribuidora/", para: "Pedidos de tiendas, rutas y cobros" },
      { nombre: "Compras y bodega", href: "/demos/compras-bodega/", para: "Órdenes, facturas, gastos e inventario con código de barras", avisoSiempre: true },
      { nombre: "Planilla y RR.HH.", href: "/demos/planilla/", para: "Quincenas con IGSS, boletas, vacaciones y archivo para el banco", avisoSiempre: true },
      { nombre: "Gimnasio", href: "/demos/gimnasio/", para: "Planes, reserva de clases, pase con QR y panel de recepción", avisoSiempre: true },
      { nombre: "Tiempo compartido", href: "/demos/tiempo-compartido/", para: "Reservas con puntos o tarjeta, carné QR y panel del resort" },
      { nombre: "Clínica dental", href: "/demos/clinica/", para: "Citas, odontograma y saldos" },
      { nombre: "Pediatría", href: "/demos/pediatria/", para: "Vacunas por edad, crecimiento y citas" },
      { nombre: "Centro Médico y Laboratorio", href: "/demos/clinica-medica/", para: "Citas, resultados de lab en línea, recetas y caja", avisoSiempre: true },
      { nombre: "Oftalmología y Óptica", href: "/demos/oftalmologia/", para: "Citas, receta digital, aros y taller óptico", avisoSiempre: true },
      { nombre: "Veterinaria y Grooming", href: "/demos/veterinaria/", para: "Citas, carnet de vacunas, pet shop y panel de la clínica", avisoSiempre: true },
      { nombre: "Estética y spa", href: "/demos/salon/", para: "Citas, paquetes de sesiones, perfil de clienta y panel", avisoSiempre: true },
      { nombre: "Mobiliario para eventos", href: "/demos/eventos/", para: "Cotizador por fecha, portal del cliente y logística de bodega", avisoSiempre: true },
      { nombre: "Convivios y Stands", href: "/demos/convivios/", para: "Stock por puesto, caja, despacho y cierre del evento", avisoSiempre: true },
    ],
  },
];
