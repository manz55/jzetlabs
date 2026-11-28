import { useEffect, useState, type CSSProperties } from "react";

export const LETRAS = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";

export const TEMA = {
  "--font-titulo": '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  "--color-tinta": "#0F172A",
  "--color-acento": "#1E3A8A",
  fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  fontVariantNumeric: "lining-nums tabular-nums",
} as CSSProperties;

export const foto = (id: string, ancho = 640, alto = 480) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=76`;

export const FOTOS_OPERACION = {
  bodega: foto("1721937127582-ed331de95a04", 1200, 820),
  montacargas: foto("1779517225996-d5b751f80f48", 900, 620),
  camion: foto("1780401442849-29173f9a33ad", 900, 620),
  cajas: foto("1786719664218-7ddbe13ac76c", 900, 620),
  tienda: foto("1604719312566-8912e9227c6a", 900, 620),
};

export const qz = (n: number) =>
  `Q${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const qzEntero = (n: number) => `Q${Math.round(n).toLocaleString("en-US")}`;

export const ENVIO_GRATIS_DESDE = 500;
export const COSTO_FLETE = 35;
export const UMBRAL_ESCALA = 5;
export const STOCK_CRITICO = 15;

export const SECCIONES = [
  { id: "como-pedir", nombre: "Cómo pedir" },
  { id: "catalogo-caja", nombre: "Catálogo por Caja" },
  { id: "rutas-entrega", nombre: "Rutas de Entrega" },
  { id: "credito-pagos", nombre: "Crédito y Pagos" },
] as const;

export const CATEGORIAS = [
  "Todos",
  "Abarrotes y Granos",
  "Bebidas y Jugos",
  "Limpieza e Higiene",
  "Descartables",
] as const;

export type CategoriaFiltro = (typeof CATEGORIAS)[number];
export type CategoriaProducto = Exclude<CategoriaFiltro, "Todos">;

export type Producto = {
  id: string;
  codigo: string;
  nombre: string;
  cat: CategoriaProducto;
  presentacion: string;
  precioRegular: number;
  precioEscala: number;
  stock: number;
  foto: string;
  alt: string;
};

export const PRODUCTOS_INICIALES: Producto[] = [
  {
    id: "arroz-oro",
    codigo: "AB-101",
    nombre: "Arroz Blanco Grano Largo",
    cat: "Abarrotes y Granos",
    presentacion: "Saco 100 lbs",
    precioRegular: 445,
    precioEscala: 418,
    stock: 46,
    foto: foto("1586201375761-83865001e31c"),
    alt: "Saco y granos de arroz blanco de primera calidad",
  },
  {
    id: "frijol-negro",
    codigo: "AB-102",
    nombre: "Frijol Negro Seleccionado",
    cat: "Abarrotes y Granos",
    presentacion: "Saco 100 lbs",
    precioRegular: 560,
    precioEscala: 525,
    stock: 34,
    foto: foto("1551462147-3f00537c599d"),
    alt: "Granos de frijol negro seleccionados para mayorista",
  },
  {
    id: "aceite-vegetal",
    codigo: "AB-108",
    nombre: "Aceite Vegetal Refinado",
    cat: "Abarrotes y Granos",
    presentacion: "Caja 12 litros",
    precioRegular: 228,
    precioEscala: 212,
    stock: 8,
    foto: foto("1758524152286-e3b8ebdab25b"),
    alt: "Envases de aceite vegetal por caja para cocina y tienda",
  },
  {
    id: "harina-maiz",
    codigo: "AB-114",
    nombre: "Harina de Maíz Nixtamalizada",
    cat: "Abarrotes y Granos",
    presentacion: "Fardo 24 unidades",
    precioRegular: 192,
    precioEscala: 178,
    stock: 52,
    foto: foto("1509440159596-0249088772ff"),
    alt: "Harina empacada en fardo para abarrotería",
  },
  {
    id: "pasta-surtida",
    codigo: "AB-119",
    nombre: "Pastas Surtidas 200 g",
    cat: "Abarrotes y Granos",
    presentacion: "Fardo 24 unidades",
    precioRegular: 108,
    precioEscala: 96,
    stock: 68,
    foto: foto("1621996346565-e3d5d6281298"),
    alt: "Paquetes de pasta seca para comercialización mayorista",
  },
  {
    id: "cafe-tostado",
    codigo: "AB-125",
    nombre: "Café Molido Clásico 400 g",
    cat: "Abarrotes y Granos",
    presentacion: "Caja 24 unidades",
    precioRegular: 384,
    precioEscala: 356,
    stock: 22,
    foto: foto("1447933601403-0c6688de566e"),
    alt: "Granos de café tostado y molido de altura",
  },
  {
    id: "agua-pura",
    codigo: "BE-201",
    nombre: "Agua Pura Embotellada 600 ml",
    cat: "Bebidas y Jugos",
    presentacion: "Fardo 24 unidades",
    precioRegular: 48,
    precioEscala: 42,
    stock: 115,
    foto: foto("1534962303837-2edd16492781"),
    alt: "Fardos de agua pura embotellada listos para reparto",
  },
  {
    id: "jugo-naranja",
    codigo: "BE-206",
    nombre: "Néctar de Naranja 1 Litro",
    cat: "Bebidas y Jugos",
    presentacion: "Caja 12 litros",
    precioRegular: 138,
    precioEscala: 126,
    stock: 11,
    foto: foto("1781552482537-2442f7d3c51f"),
    alt: "Bebidas y jugos cítricos empacados por caja",
  },
  {
    id: "gaseosa-cola",
    codigo: "BE-212",
    nombre: "Bebida Carbonatada 355 ml",
    cat: "Bebidas y Jugos",
    presentacion: "Fardo 24 unidades",
    precioRegular: 112,
    precioEscala: 102,
    stock: 74,
    foto: foto("1629654613528-5d0a2e4166de"),
    alt: "Refrescos carbonatados fríos para tienda y restaurante",
  },
  {
    id: "bebidas-surtidas",
    codigo: "BE-219",
    nombre: "Refrescos Embotellados 500 ml",
    cat: "Bebidas y Jugos",
    presentacion: "Fardo 24 unidades",
    precioRegular: 124,
    precioEscala: 114,
    stock: 41,
    foto: foto("1556767576-5ec41e3239ea"),
    alt: "Estantería con bebidas embotelladas de alta rotación",
  },
  {
    id: "detergente-polvo",
    codigo: "LI-301",
    nombre: "Detergente Multiusos 500 g",
    cat: "Limpieza e Higiene",
    presentacion: "Fardo 24 unidades",
    precioRegular: 216,
    precioEscala: 198,
    stock: 29,
    foto: foto("1585421514284-efb74c2b69ba"),
    alt: "Detergentes y productos de lavandería empacados",
  },
  {
    id: "cloro-concentrado",
    codigo: "LI-305",
    nombre: "Cloro Desinfectante 1 Litro",
    cat: "Limpieza e Higiene",
    presentacion: "Caja 12 litros",
    precioRegular: 102,
    precioEscala: 92,
    stock: 6,
    foto: foto("1584813470613-5b1c1cad3d69"),
    alt: "Botellas de cloro y desinfectante líquido en caja",
  },
  {
    id: "desinfectante-pisos",
    codigo: "LI-311",
    nombre: "Desinfectante Aromático 1 Galón",
    cat: "Limpieza e Higiene",
    presentacion: "Caja 4 galones",
    precioRegular: 148,
    precioEscala: 134,
    stock: 32,
    foto: foto("1550963295-019d8a8a61c5"),
    alt: "Productos líquidos de limpieza institucional por galón",
  },
  {
    id: "papel-higienico",
    codigo: "LI-318",
    nombre: "Papel Higiénico Doble Hoja",
    cat: "Limpieza e Higiene",
    presentacion: "Fardo 48 rollos",
    precioRegular: 186,
    precioEscala: 170,
    stock: 38,
    foto: foto("1584820927498-cfe5211fd8bf"),
    alt: "Rollos de papel higiénico en fardo de alto rendimiento",
  },
  {
    id: "vaso-termico",
    codigo: "DE-402",
    nombre: "Vaso Cartón 12 oz con Tapa",
    cat: "Descartables",
    presentacion: "Paquete 500 unid.",
    precioRegular: 265,
    precioEscala: 242,
    stock: 27,
    foto: foto("1780412589341-5f4ac450a789"),
    alt: "Vasos descartables de cartón apilados para restaurante",
  },
  {
    id: "contenedores-comida",
    codigo: "DE-409",
    nombre: "Contenedor Biodegradable 8×8",
    cat: "Descartables",
    presentacion: "Caja 200 unid.",
    precioRegular: 215,
    precioEscala: 196,
    stock: 9,
    foto: foto("1786048273407-7b4135038492"),
    alt: "Empaques y contenedores descartables para alimentos",
  },
  {
    id: "bolsas-kraft",
    codigo: "DE-414",
    nombre: "Bolsa Kraft con Asa #8",
    cat: "Descartables",
    presentacion: "Paquete 500 unid.",
    precioRegular: 175,
    precioEscala: 158,
    stock: 44,
    foto: foto("1648587456176-4969b0124b12"),
    alt: "Bolsas de papel kraft empacadas por paquete mayorista",
  },
];

export type Ruta = {
  id: string;
  codigo: string;
  nombreCorto: string;
  sectores: string;
  dias: string;
  camion: string;
  piloto: string;
  telefonoPiloto: string;
  capacidadCajas: number;
};

export const RUTAS: Ruta[] = [
  {
    id: "r1",
    codigo: "Ruta 1",
    nombreCorto: "Ruta 1 (Mixco / Roosevelt)",
    sectores: "Zona 1–12 y Mixco",
    dias: "Lunes y Jueves",
    camion: "Camión Isuzu C-104",
    piloto: "Carlos Morales",
    telefonoPiloto: "5412-8830",
    capacidadCajas: 140,
  },
  {
    id: "r2",
    codigo: "Ruta 2",
    nombreCorto: "Ruta 2 (Villa Nueva / Sur)",
    sectores: "Villa Nueva y Amatitlán",
    dias: "Martes y Viernes",
    camion: "Camión Hino C-208",
    piloto: "Byron Castellanos",
    telefonoPiloto: "5890-2144",
    capacidadCajas: 160,
  },
  {
    id: "r3",
    codigo: "Ruta 3",
    nombreCorto: "Ruta 3 (Carretera a El Salvador)",
    sectores: "Carretera a El Salvador y Zona 15/16",
    dias: "Miércoles y Sábado",
    camion: "Panel Isuzu P-312",
    piloto: "Héctor Samayoa",
    telefonoPiloto: "4215-6670",
    capacidadCajas: 110,
  },
];

export type Comercio = {
  id: string;
  nombre: string;
  sector: string;
  direccion: string;
  rutaId: string;
  limiteCredito: number;
  saldoActual: number;
  contacto: string;
};

export const COMERCIOS_INICIALES: Comercio[] = [
  {
    id: "la-bendicion",
    nombre: "Tienda La Bendición · Villa Nueva",
    sector: "Villa Nueva",
    direccion: "4a Calle 8-42, Zona 1, Villa Nueva",
    rutaId: "r2",
    limiteCredito: 12000,
    saldoActual: 2480,
    contacto: "Rosa Xitumul",
  },
  {
    id: "minimarket-roble",
    nombre: "Minimarket El Roble · Zona 11",
    sector: "Zona 11, Capital",
    direccion: "Calzada Roosevelt 14-20, Zona 11",
    rutaId: "r1",
    limiteCredito: 18000,
    saldoActual: 3120,
    contacto: "Marco Tulio Pérez",
  },
  {
    id: "comedor-tere",
    nombre: "Comedor Doña Tere · Mixco",
    sector: "Mixco",
    direccion: "Colonia Primero de Julio, 5a Av. 11-18, Mixco",
    rutaId: "r1",
    limiteCredito: 8000,
    saldoActual: 0,
    contacto: "Teresa de León",
  },
  {
    id: "san-jose",
    nombre: "Abarrotería San José · Amatitlán",
    sector: "Amatitlán",
    direccion: "Barrio San Antonio, 3a Av. 4-15, Amatitlán",
    rutaId: "r2",
    limiteCredito: 10000,
    saldoActual: 1750,
    contacto: "Walter Gómez",
  },
  {
    id: "brasa-urbana",
    nombre: "Restaurante Brasa Urbana · Zona 15",
    sector: "Zona 15, Vista Hermosa",
    direccion: "Boulevard Vista Hermosa 18-45, Zona 15",
    rutaId: "r3",
    limiteCredito: 25000,
    saldoActual: 4200,
    contacto: "Andrea Archila",
  },
];

export type MetodoPago =
  | "Contra entrega en efectivo"
  | "Transferencia BI / BAC"
  | "Crédito 15 días";

export type EstadoOrden = "recibida" | "armado" | "en-ruta" | "entregada";

export type LineaOrden = {
  productoId: string;
  cajas: number;
  precioUnitario: number;
};

export type Orden = {
  id: string;
  comercioId: string;
  comercioNombre: string;
  direccion: string;
  rutaId: string;
  lineas: LineaOrden[];
  subtotal: number;
  flete: number;
  total: number;
  metodoPago: MetodoPago;
  estado: EstadoOrden;
  fechaTexto: string;
  nota?: string;
  nueva?: boolean;
};

export type Factura = {
  id: string;
  comercioId: string;
  ordenId: string;
  fecha: string;
  monto: number;
  metodoPago: MetodoPago;
  estado: "Pagada" | "Pendiente" | "Boleta en revisión";
  boleta?: string;
};

export type IngresoProveedor = {
  id: string;
  productoId: string;
  cajas: number;
  proveedor: string;
  referencia: string;
  hora: string;
};

export const precioPorCantidad = (p: Producto, cajas: number) =>
  cajas >= UMBRAL_ESCALA ? p.precioEscala : p.precioRegular;

export function calcularLineas(
  carrito: Record<string, number>,
  productos: Producto[],
): {
  lineas: LineaOrden[];
  totalCajas: number;
  subtotal: number;
  ahorroEscala: number;
  flete: number;
  total: number;
} {
  const lineas: LineaOrden[] = [];
  let totalCajas = 0;
  let subtotal = 0;
  let ahorroEscala = 0;

  for (const p of productos) {
    const cajas = carrito[p.id] ?? 0;
    if (cajas <= 0) continue;
    const unitario = precioPorCantidad(p, cajas);
    lineas.push({ productoId: p.id, cajas, precioUnitario: unitario });
    totalCajas += cajas;
    subtotal += unitario * cajas;
    if (cajas >= UMBRAL_ESCALA) {
      ahorroEscala += (p.precioRegular - p.precioEscala) * cajas;
    }
  }

  const flete = subtotal === 0 || subtotal > ENVIO_GRATIS_DESDE ? 0 : COSTO_FLETE;
  return { lineas, totalCajas, subtotal, ahorroEscala, flete, total: subtotal + flete };
}

const ORDENES_INICIALES: Orden[] = [
  {
    id: "#DIS-412",
    comercioId: "la-bendicion",
    comercioNombre: "Tienda La Bendición · Villa Nueva",
    direccion: "4a Calle 8-42, Zona 1, Villa Nueva",
    rutaId: "r2",
    lineas: [
      { productoId: "aceite-vegetal", cajas: 5, precioUnitario: 212 },
      { productoId: "agua-pura", cajas: 6, precioUnitario: 42 },
      { productoId: "detergente-polvo", cajas: 3, precioUnitario: 216 },
    ],
    subtotal: 1960,
    flete: 0,
    total: 1960,
    metodoPago: "Crédito 15 días",
    estado: "en-ruta",
    fechaTexto: "Hoy · 08:15",
  },
  {
    id: "#DIS-411",
    comercioId: "minimarket-roble",
    comercioNombre: "Minimarket El Roble · Zona 11",
    direccion: "Calzada Roosevelt 14-20, Zona 11",
    rutaId: "r1",
    lineas: [
      { productoId: "arroz-oro", cajas: 2, precioUnitario: 445 },
      { productoId: "gaseosa-cola", cajas: 8, precioUnitario: 102 },
      { productoId: "papel-higienico", cajas: 4, precioUnitario: 186 },
    ],
    subtotal: 2450,
    flete: 0,
    total: 2450,
    metodoPago: "Transferencia BI / BAC",
    estado: "recibida",
    fechaTexto: "Hoy · 09:10",
  },
  {
    id: "#DIS-410",
    comercioId: "comedor-tere",
    comercioNombre: "Comedor Doña Tere · Mixco",
    direccion: "Colonia Primero de Julio, 5a Av. 11-18, Mixco",
    rutaId: "r1",
    lineas: [
      { productoId: "frijol-negro", cajas: 2, precioUnitario: 560 },
      { productoId: "harina-maiz", cajas: 5, precioUnitario: 178 },
      { productoId: "contenedores-comida", cajas: 4, precioUnitario: 215 },
    ],
    subtotal: 2870,
    flete: 0,
    total: 2870,
    metodoPago: "Contra entrega en efectivo",
    estado: "armado",
    fechaTexto: "Hoy · 07:45",
  },
  {
    id: "#DIS-409",
    comercioId: "san-jose",
    comercioNombre: "Abarrotería San José · Amatitlán",
    direccion: "Barrio San Antonio, 3a Av. 4-15, Amatitlán",
    rutaId: "r2",
    lineas: [
      { productoId: "agua-pura", cajas: 10, precioUnitario: 42 },
      { productoId: "cloro-concentrado", cajas: 5, precioUnitario: 92 },
      { productoId: "pasta-surtida", cajas: 6, precioUnitario: 96 },
    ],
    subtotal: 1456,
    flete: 0,
    total: 1456,
    metodoPago: "Contra entrega en efectivo",
    estado: "en-ruta",
    fechaTexto: "Hoy · 07:20",
  },
  {
    id: "#DIS-408",
    comercioId: "brasa-urbana",
    comercioNombre: "Restaurante Brasa Urbana · Zona 15",
    direccion: "Boulevard Vista Hermosa 18-45, Zona 15",
    rutaId: "r3",
    lineas: [
      { productoId: "vaso-termico", cajas: 6, precioUnitario: 242 },
      { productoId: "bolsas-kraft", cajas: 5, precioUnitario: 158 },
      { productoId: "cafe-tostado", cajas: 3, precioUnitario: 384 },
    ],
    subtotal: 3394,
    flete: 0,
    total: 3394,
    metodoPago: "Crédito 15 días",
    estado: "entregada",
    fechaTexto: "Hoy · 06:50",
  },
];

const FACTURAS_INICIALES: Factura[] = [
  {
    id: "FEL-94821",
    comercioId: "la-bendicion",
    ordenId: "#DIS-396",
    fecha: "Hace 4 días",
    monto: 2480,
    metodoPago: "Crédito 15 días",
    estado: "Pendiente",
  },
  {
    id: "FEL-94510",
    comercioId: "la-bendicion",
    ordenId: "#DIS-381",
    fecha: "Hace 12 días",
    monto: 1840,
    metodoPago: "Transferencia BI / BAC",
    estado: "Pagada",
    boleta: "BI-884120",
  },
  {
    id: "FEL-94788",
    comercioId: "minimarket-roble",
    ordenId: "#DIS-391",
    fecha: "Hace 6 días",
    monto: 3120,
    metodoPago: "Crédito 15 días",
    estado: "Pendiente",
  },
  {
    id: "FEL-94702",
    comercioId: "san-jose",
    ordenId: "#DIS-389",
    fecha: "Hace 9 días",
    monto: 1750,
    metodoPago: "Crédito 15 días",
    estado: "Pendiente",
  },
  {
    id: "FEL-94905",
    comercioId: "brasa-urbana",
    ordenId: "#DIS-408",
    fecha: "Hoy",
    monto: 3394,
    metodoPago: "Crédito 15 días",
    estado: "Pendiente",
  },
];

type EstadoPersistido = {
  productos: Producto[];
  comercios: Comercio[];
  ordenes: Orden[];
  facturas: Factura[];
  ingresos: IngresoProveedor[];
};

const CLAVE = "jz-distribuidora-progreso-v1";

function estadoInicial(): EstadoPersistido {
  return {
    productos: PRODUCTOS_INICIALES,
    comercios: COMERCIOS_INICIALES,
    ordenes: ORDENES_INICIALES,
    facturas: FACTURAS_INICIALES,
    ingresos: [],
  };
}

export const SIGUIENTE_ESTADO: Record<EstadoOrden, EstadoOrden | null> = {
  recibida: "armado",
  armado: "en-ruta",
  "en-ruta": "entregada",
  entregada: null,
};

export const ETIQUETA_AVANCE: Record<Exclude<EstadoOrden, "entregada">, string> = {
  recibida: "Marcar armado",
  armado: "Subir a ruta",
  "en-ruta": "Entregado",
};

export function useDistribuidora() {
  const [estado, setEstado] = useState<EstadoPersistido>(() => {
    try {
      const guardado = localStorage.getItem(CLAVE);
      if (guardado) return JSON.parse(guardado) as EstadoPersistido;
    } catch (error) {
      void error;
    }
    return estadoInicial();
  });

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch (error) {
      void error;
    }
  }, [estado]);

  const horaActual = () => {
    const d = new Date();
    return `Hoy · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  function crearOrden(params: {
    comercioId: string;
    comercioNombreCustom?: string;
    direccion: string;
    rutaId: string;
    carrito: Record<string, number>;
    metodoPago: MetodoPago;
    nota?: string;
  }): Orden | null {
    const calculo = calcularLineas(params.carrito, estado.productos);
    if (calculo.lineas.length === 0) return null;

    const maxNum = estado.ordenes.reduce((m, o) => {
      const n = Number(o.id.replace("#DIS-", ""));
      return Number.isFinite(n) ? Math.max(m, n) : m;
    }, 412);
    const id = `#DIS-${maxNum + 1}`;

    let comercioId = params.comercioId;
    let comercioNombre = "";
    let comerciosActualizados = estado.comercios;

    const existente = estado.comercios.find((c) => c.id === comercioId);
    if (existente && !params.comercioNombreCustom?.trim()) {
      comercioNombre = existente.nombre;
    } else {
      const nombreNuevo = params.comercioNombreCustom?.trim() || "Comercio Nuevo";
      const nuevoId = `cli-${maxNum + 1}`;
      comercioId = nuevoId;
      comercioNombre = nombreNuevo;
      comerciosActualizados = [
        {
          id: nuevoId,
          nombre: nombreNuevo,
          sector: RUTAS.find((r) => r.id === params.rutaId)?.sectores ?? "Ciudad de Guatemala",
          direccion: params.direccion,
          rutaId: params.rutaId,
          limiteCredito: 5000,
          saldoActual: params.metodoPago === "Crédito 15 días" ? calculo.total : 0,
          contacto: "Encargado de compras",
        },
        ...estado.comercios,
      ];
    }

    const nuevaOrden: Orden = {
      id,
      comercioId,
      comercioNombre,
      direccion: params.direccion,
      rutaId: params.rutaId,
      lineas: calculo.lineas,
      subtotal: calculo.subtotal,
      flete: calculo.flete,
      total: calculo.total,
      metodoPago: params.metodoPago,
      estado: "recibida",
      fechaTexto: horaActual(),
      nota: params.nota?.trim() || undefined,
      nueva: true,
    };

    const nuevaFactura: Factura = {
      id: `FEL-${95000 + maxNum}`,
      comercioId,
      ordenId: id,
      fecha: "Hoy",
      monto: calculo.total,
      metodoPago: params.metodoPago,
      estado: params.metodoPago === "Contra entrega en efectivo" ? "Pendiente" : "Pendiente",
    };

    setEstado((prev) => ({
      ...prev,
      comercios: comerciosActualizados.map((c) =>
        c.id === comercioId && existente && params.metodoPago === "Crédito 15 días"
          ? { ...c, saldoActual: c.saldoActual + calculo.total }
          : c,
      ),
      productos: prev.productos.map((p) => {
        const cant = params.carrito[p.id] ?? 0;
        return cant > 0 ? { ...p, stock: Math.max(0, p.stock - cant) } : p;
      }),
      ordenes: [nuevaOrden, ...prev.ordenes],
      facturas: [nuevaFactura, ...prev.facturas],
    }));

    return nuevaOrden;
  }

  function avanzarOrden(ordenId: string) {
    setEstado((prev) => ({
      ...prev,
      ordenes: prev.ordenes.map((o) => {
        if (o.id !== ordenId) return o;
        const sig = SIGUIENTE_ESTADO[o.estado];
        return sig ? { ...o, estado: sig, nueva: false } : o;
      }),
    }));
  }

  function reabastecerProducto(productoId: string, cajas = 50, proveedor = "Ingreso directo a bodega", referencia = "REM-2026") {
    setEstado((prev) => ({
      ...prev,
      productos: prev.productos.map((p) =>
        p.id === productoId ? { ...p, stock: p.stock + cajas } : p,
      ),
      ingresos: [
        {
          id: `ING-${Date.now()}`,
          productoId,
          cajas,
          proveedor,
          referencia,
          hora: horaActual(),
        },
        ...prev.ingresos,
      ],
    }));
  }

  function reportarBoleta(comercioId: string, facturaId: string, banco: "BI" | "BAC", boleta: string) {
    setEstado((prev) => ({
      ...prev,
      facturas: prev.facturas.map((f) =>
        f.id === facturaId
          ? { ...f, estado: "Boleta en revisión", boleta: `${banco}-${boleta.trim()}` }
          : f,
      ),
      comercios: prev.comercios.map((c) => {
        if (c.id !== comercioId) return c;
        const fac = prev.facturas.find((f) => f.id === facturaId);
        return fac ? { ...c, saldoActual: Math.max(0, c.saldoActual - fac.monto) } : c;
      }),
    }));
  }

  return {
    ...estado,
    crearOrden,
    avanzarOrden,
    reabastecerProducto,
    reportarBoleta,
  };
}

export type DistStore = ReturnType<typeof useDistribuidora>;
