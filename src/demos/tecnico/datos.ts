import type { CargaCombustible, Incidente, Material, Proveedor, ServicioVehiculo, TipoIncidente, TipoServicio, UbicacionVivo, VehiculoAsignado } from "./modelos";
import { BODEGA } from "./modelos";

type Fecha = (antes: number) => number;

export const LUGARES_TRANSITO = [
  { lat: 14.6258, lon: -90.5532, direccion: "Calzada Roosevelt y 7a Avenida, Zona 11", trafico: "Tráfico moderado" },
  { lat: 14.5905, lon: -90.529, direccion: "Blvd. Liberación 14-05, Zona 9", trafico: "Congestión" },
  { lat: 14.564, lon: -90.472, direccion: "Carretera a El Salvador km 9", trafico: "Tráfico fluido" },
  { lat: 14.58, lon: -90.543, direccion: "Calzada Aguilar Batres 28-10, Zona 12", trafico: "Tráfico moderado" },
  { lat: 14.6105, lon: -90.5155, direccion: "Avenida Reforma 9-55, Zona 10", trafico: "Tráfico fluido" },
] as const;

export const ubicacionInicial = (n: number): UbicacionVivo => {
  if (n === 10) return { estado: "parada", lat: 14.6262, lon: -90.5559, direccion: "Gasolinera Shell, Calzada Roosevelt 21-50, Zona 11", velocidad: 0, trafico: "Tráfico moderado", paradaLugar: "Gasolinera Shell Roosevelt", paradaMin: 14 };
  const l = LUGARES_TRANSITO[n === 1 ? 0 : n % LUGARES_TRANSITO.length];
  return { estado: "transito", lat: l.lat, lon: l.lon, direccion: l.direccion, velocidad: n === 1 ? 48 : 26 + ((n * 9) % 38), trafico: l.trafico, paradaLugar: "Gasolinera Puma Zona 10", paradaMin: 9 + (n % 7) };
};

const GASOLINERAS = ["Shell Roosevelt", "Puma Zona 10", "Texaco Mixco", "UNO Carretera a El Salvador", "Shell Cayalá"];
const TALLERES = ["Taller Aliado Zona 12", "Frenos y Suspensión Mixco", "Llantas y Alineación Roosevelt", "Electroautos Villa Nueva"];

const FLOTA: { id: string; nombre: string; placa: string; km: number; salida: number; proximo: number; combustible: number; ruta: string; encendido: string; velocidadMaxima: number; paradas: [string, number, string][] }[] = [
  { id: "v1", nombre: "Toyota Hilux", placa: "P-482JKL", km: 14820, salida: 14702, proximo: 15000, combustible: 62, ruta: "Bodega Zona 12, Calzada Roosevelt, Mixco", encendido: "06:42", velocidadMaxima: 82, paradas: [["Gasolinera Shell Roosevelt", 14, "07:05"], ["Bodega Mixco", 240, "07:41"]] },
  { id: "v2", nombre: "Panel Hyundai H100", placa: "C-819BTR", km: 41200, salida: 41132, proximo: 45000, combustible: 48, ruta: "Bodega Zona 12, Blvd. Liberación, Cayalá", encendido: "06:55", velocidadMaxima: 74, paradas: [["Ferretería Industrial Zona 9", 11, "07:20"], ["Plaza Cayalá", 230, "07:52"]] },
  { id: "v3", nombre: "Pickup Nissan NP300", placa: "P-215KLP", km: 24310, salida: 24310, proximo: 25000, combustible: 71, ruta: "Sin salida registrada hoy", encendido: "Apagado", velocidadMaxima: 0, paradas: [] },
  { id: "v4", nombre: "Toyota Hilux 4x4", placa: "P-774MNB", km: 52480, salida: 52401, proximo: 55000, combustible: 55, ruta: "Bodega Zona 12, Reforma, Zona 10", encendido: "06:30", velocidadMaxima: 79, paradas: [["Café Zona 10", 9, "07:00"], ["Torre Corporativa Zona 10", 300, "07:25"]] },
  { id: "v5", nombre: "Suzuki Ertiga", placa: "P-903MNV", km: 18950, salida: 18902, proximo: 20000, combustible: 80, ruta: "Zona 15, Calzada Roosevelt, Mixco", encendido: "06:50", velocidadMaxima: 68, paradas: [["Bodega Mixco", 280, "07:05"]] },
  { id: "v6", nombre: "Kia K2700", placa: "C-441JKL", km: 67300, salida: 67218, proximo: 70000, combustible: 38, ruta: "Bodega Zona 12, Calzada Aguilar Batres, Mixco", encendido: "06:35", velocidadMaxima: 66, paradas: [["Almacén Digital Zona 4", 18, "06:58"], ["Bodega Mixco", 200, "07:18"]] },
  { id: "v7", nombre: "Mitsubishi L200", placa: "P-618RST", km: 33720, salida: 33655, proximo: 35000, combustible: 66, ruta: "Villa Nueva, Calzada Roosevelt, Mixco", encendido: "06:48", velocidadMaxima: 88, paradas: [["Gasolinera Texaco Mixco", 10, "07:22"], ["Bodega Mixco", 260, "07:32"]] },
  { id: "v8", nombre: "Panel Peugeot Partner", placa: "C-112XYZ", km: 29480, salida: 29480, proximo: 30000, combustible: 90, ruta: "Sin salida registrada hoy", encendido: "Apagado", velocidadMaxima: 0, paradas: [] },
];

export const construirFlota = (dias: Fecha): VehiculoAsignado[] =>
  FLOTA.map((f, i) => {
    const servicio = (n: number, tipo: TipoServicio, descripcion: string, costo: number, antes: number, kmAntes: number): ServicioVehiculo => ({ id: `s${i}${n}`, tipo, descripcion, taller: TALLERES[(i + n) % TALLERES.length], costo, ts: dias(antes), km: f.km - kmAntes });
    const carga = (n: number, galones: number, antes: number, kmAntes: number): CargaCombustible => ({ id: `c${i}${n}`, gasolinera: GASOLINERAS[(i + n) % GASOLINERAS.length], galones, monto: Math.round(galones * 32), odometro: f.km - kmAntes, ts: dias(antes) });
    return {
      id: f.id,
      nombre: f.nombre,
      placa: f.placa,
      km: f.km,
      kmSalida: f.salida,
      proximo: f.proximo,
      intervalo: 5000,
      combustible: f.combustible,
      ultimoMantenimiento: dias(30 + i * 9),
      recorrido: { encendido: f.encendido, ruta: f.ruta, velocidadMaxima: f.velocidadMaxima, paradas: f.paradas.map(([lugar, minutos, hora]) => ({ lugar, minutos, hora })) },
      historial: [
        servicio(1, "Cambio de aceite", "Aceite sintético y filtro", 480 + i * 35, 30 + i * 9, 2600),
        servicio(2, i % 2 ? "Frenos" : "Llantas", i % 2 ? "Cambio de pastillas y rectificado de discos" : "Alineación, balanceo y rotación de llantas", 650 + i * 60, 80 + i * 8, 6100),
      ],
      cargas: [carga(1, 14 + i, 18, 640), carga(2, 12 + (i % 4) * 2, 9, 330), carga(3, 10 + (i % 3) * 3, 2, 90)],
    };
  });

export const construirIncidentes = (dias: Fecha): Incidente[] => {
  const i = (n: number, vehiculoId: string, tipo: TipoIncidente, descripcion: string, responsable: string, estado: Incidente["estado"], antes: number): Incidente => ({ id: `i${n}`, vehiculoId, tipo, descripcion, responsable, estado, ts: dias(antes) });
  return [
    i(1, "v3", "Pinchazo", "Llanta trasera derecha pinchada en Calzada Roosevelt", "Carlos Ruiz", "Resuelto", 12),
    i(2, "v1", "Multa EMETRA", "Multa por estacionar en vía pública en Zona 10, Q300", "Luis Morales", "En proceso", 5),
    i(3, "v6", "Rayón", "Rayón en puerta lateral al maniobrar en bodega", "Wilfredo Chávez", "Abierto", 2),
    i(4, "v2", "Falla mecánica", "Vibración al arrancar, revisión de embrague", "Jorge Castro", "En proceso", 3),
  ];
};

export const construirMateriales = (): Material[] => {
  const obra = (cod: string, nombre: string) => `En Obra: ${nombre} (${cod})`;
  const m = (id: string, nombre: string, unidad: string, minimo: number, ubicaciones: [string, number][]): Material => ({ id, nombre, unidad, minimo, ubicaciones: ubicaciones.map(([lugar, cantidad]) => ({ lugar, cantidad })) });
  return [
    m("domo", "Cámara IP domo PoE 4MP", "unidades", 6, [[BODEGA, 12], [obra("PRJ-01", "Torre Zona 10"), 8], ["En unidad Toyota Hilux P-482JKL", 2]]),
    m("utp", "Bobina cable UTP Cat6", "bobinas", 4, [[BODEGA, 8], [obra("PRJ-02", "Bodega Mixco"), 5], ["En unidad Pickup Nissan NP300 P-215KLP", 1]]),
    m("rj45", "Conector RJ45 blindado", "unidades", 100, [[BODEGA, 300], [obra("PRJ-02", "Bodega Mixco"), 60], ["En unidad Toyota Hilux P-482JKL", 20]]),
    m("switch", "Switch PoE 16 puertos", "unidades", 2, [[BODEGA, 3], [obra("PRJ-03", "Acceso Cayalá"), 2]]),
    m("canaleta", "Canaleta plástica 2 m", "tramos", 40, [[BODEGA, 120], [obra("PRJ-02", "Bodega Mixco"), 80]]),
    m("emt", "Tubería EMT 3/4 pulgada", "tramos", 20, [[BODEGA, 60], [obra("PRJ-01", "Torre Zona 10"), 40]]),
    m("fuente", "Fuente de poder 12V 5A", "unidades", 5, [[BODEGA, 14], [obra("PRJ-03", "Acceso Cayalá"), 6]]),
    m("disco", "Disco duro vigilancia 4 TB", "unidades", 3, [[BODEGA, 6], [obra("PRJ-01", "Torre Zona 10"), 4]]),
  ];
};

export const PROVEEDORES: Proveedor[] = [
  { id: "pv1", nombre: "Distribuidora de Redes y Seguridad GT", contacto: "Ing. Marvin Estrada", telefono: "+502 2334-1180", credito: 30, entrega: 2, ordenes: 2, rubro: "Switches, racks y patch panels" },
  { id: "pv2", nombre: "Mayorista CCTV Centroamérica", contacto: "Licda. Karla Pineda", telefono: "+502 2420-5566", credito: 15, entrega: 3, ordenes: 1, rubro: "Cámaras IP, NVR y discos" },
  { id: "pv3", nombre: "Cableado y Fibra del Sur", contacto: "Sr. Otto Barrios", telefono: "+502 6633-0912", credito: 0, entrega: 1, ordenes: 1, rubro: "UTP Cat6, Cat6A y fibra óptica" },
  { id: "pv4", nombre: "Eléctricos Mixco", contacto: "Don Rolando Sagastume", telefono: "+502 5844-2210", credito: 8, entrega: 1, ordenes: 0, rubro: "Canaleta, tubería EMT y fuentes" },
  { id: "pv5", nombre: "Almacén Digital Zona 4", contacto: "Brenda Lemus", telefono: "+502 2331-7700", credito: 30, entrega: 2, ordenes: 0, rubro: "Accesorios y herramienta" },
];

export const PROYECTOS_PROXIMOS = [
  { id: "x1", nombre: "CCTV Colegio San Ignacio, 24 cámaras", inicio: 10, consumo: { domo: 24, utp: 4, rj45: 60, switch: 2, fuente: 3, disco: 2 } },
  { id: "x2", nombre: "Red y cámaras Restaurante La Terraza, 2 sucursales", inicio: 18, consumo: { domo: 8, utp: 2, rj45: 40, switch: 1, canaleta: 60 } },
  { id: "x3", nombre: "Cableado Clínica Dental Sonrisa, Zona 15", inicio: 26, consumo: { utp: 3, rj45: 80, canaleta: 90, emt: 20 } },
] as { id: string; nombre: string; inicio: number; consumo: Record<string, number> }[];

export const CATALOGO = [
  { id: "domo", nombre: "Cámara Domo IP 4MP", unidad: "unidad", costo: 620 },
  { id: "nvr", nombre: "NVR 16 canales", unidad: "unidad", costo: 2450 },
  { id: "cable", nombre: "Bobina cable Cat6A", unidad: "bobina", costo: 1350 },
  { id: "migracion", nombre: "Servicio de migración de servidor", unidad: "servicio", costo: 3200 },
  { id: "obra", nombre: "Mano de obra de técnico", unidad: "día", costo: 450 },
];

export const LUGARES_ENCARGO = [
  "Bodega Central, Zona 12",
  "Bodega San Cristóbal",
  "Torre Corporativa, Zona 10",
  "Bodega Mixco",
  "Plaza Cayalá, Zona 16",
  "Almacén Digital, Zona 4",
  "Oficina Zona 9",
];

export const COSTO_MATERIAL: Record<string, number> = { domo: 620, utp: 1350, rj45: 4, switch: 2800, canaleta: 18, emt: 24, fuente: 160, disco: 780 };
