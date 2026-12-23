import { useEffect, useState } from "react";
import obra from "@/assets/sistema/obra-cuadrilla.jpg";
import banco from "@/assets/demo-celulares/tecnico.jpg";
import perimetro from "@/assets/demo-hotel/corredor.jpg";
import type { TemaPanel } from "../panel";
import { CATALOGO, LUGARES_TRANSITO, PROVEEDORES, construirFlota, construirIncidentes, construirMateriales, ubicacionInicial } from "./datos";
import {
  ALERTA_KM,
  BODEGA,
  BONO_CUMPLIMIENTO,
  BONO_EVIDENCIA,
  BONO_PUNTUALIDAD,
  DESCUENTO_TARDANZA,
  EVIDENCIAS_PARA_META,
  HORA_LIMITE,
  IGSS_LABORAL,
  INCENTIVO_LEY,
  IGSS_PATRONAL,
  ISR_DEDUCCION_PERSONAL,
  JORNADA_HORAS,
  PROVISION_MENSUAL,
  MONTO_ADELANTO_DUENO,
  UMBRAL_FIRMA,
  hoyIso,
  inicioDelDia,
  q,
  stockTotal,
  type CargaCombustible,
  type Cotizacion,
  type CierreObra,
  type ConsultaCliente,
  type GestionAlerta,
  type RegistroIndumentaria,
  EQUIPO_OBLIGATORIO,
  type NotaBitacora,
  type PagoPendiente,
  type Prestamo,
  type Proveedor,
  type Viatico,
  type ConceptoViatico,
  type Encargo,
  type EstadoCotizacion,
  type LineaCotizacion,
  type Mensaje,
  type OrdenTaller,
  type Solicitud,
  type TipoSolicitud,
  type TipoChecklist,
  type ClavePermiso,
  type Empleado,
  type EstadoIncidente,
  type EvidenciaTrabajo,
  type Incidente,
  type MarcajeTiempo,
  type Material,
  type MaterialUtilizado,
  type MovimientoNomina,
  type NotificacionDirecta,
  type PedidoMaterial,
  type TareaObra,
  type OrigenMarcaje,
  type PermisosAdmin,
  type Proyecto,
  type Rol,
  type ServicioVehiculo,
  type TipoAlerta,
  type TipoIncidente,
  type TipoMovimiento,
  type TipoServicio,
  type VehiculoAsignado,
} from "./modelos";

export const TEMA: TemaPanel = { tinta: "#14171a", linea: "#e5e2dc", fondo: "#ffffff", radio: "0.375rem" };

export const PROYECTOS: Proyecto[] = [
  { id: "p1", codigo: "PRJ-01", nombre: "CCTV Torre Zona 10", cliente: "Torre Corporativa Zona 10", direccion: "12 Calle 1-25, Zona 10", lat: 14.5982, lon: -90.5134 },
  { id: "p2", codigo: "PRJ-02", nombre: "Cableado Bodega Mixco", cliente: "Bodega Mixco", direccion: "Calzada San Juan 30-15, Mixco", lat: 14.6349, lon: -90.6064 },
  { id: "p3", codigo: "PRJ-03", nombre: "Control Acceso Cayalá", cliente: "Plaza Cayalá", direccion: "Ciudad Cayalá, Zona 16", lat: 14.587, lon: -90.503 },
];

export const BODEGA_CENTRAL = { lat: 14.58, lon: -90.543, direccion: "Bodega Central, Calzada Aguilar Batres 28-10, Zona 12" };

export const FOTOS_MUESTRA = [
  { id: "cableado", nombre: "Tendido de cableado en obra", foto: obra },
  { id: "banco", nombre: "Prueba de equipo en banco", foto: banco },
  { id: "perimetro", nombre: "Revisión del perímetro exterior", foto: perimetro },
] as const;

export const ROLES: { id: Rol; nombre: string }[] = [
  { id: "dueno", nombre: "Dueño (Resumen por Excepciones)" },
  { id: "supervisor", nombre: "Supervisor (Bandeja Operativa)" },
  { id: "colaborador", nombre: "Empleado (App de Campo Móvil)" },
];

export const PERMISOS: { id: ClavePermiso; nombre: string }[] = [
  { id: "personal", nombre: "Agregar y quitar personal" },
  { id: "marcar", nombre: "Marcar asistencia por otros" },
  { id: "bonos", nombre: "Aplicar bonos y descuentos" },
  { id: "ubicaciones", nombre: "Ver ubicaciones y enviar alertas" },
  { id: "finanzas", nombre: "Ver y editar sueldos, bancos y préstamos" },
];

export const BANCOS = ["Banco Industrial", "BAC Credomatic", "Banrural", "G&T Continental"];

export const buscarProyecto = (id: string) => PROYECTOS.find((p) => p.id === id)!;

type Datos = {
  sembrado: string;
  empleados: Empleado[];
  marcajes: MarcajeTiempo[];
  evidencias: EvidenciaTrabajo[];
  vehiculos: VehiculoAsignado[];
  incidentes: Incidente[];
  inventario: Material[];
  usos: MaterialUtilizado[];
  tareas: TareaObra[];
  pedidos: PedidoMaterial[];
  encargos: Encargo[];
  solicitudes: Solicitud[];
  mensajes: Mensaje[];
  cotizaciones: Cotizacion[];
  ordenes: OrdenTaller[];
  indumentaria: RegistroIndumentaria[];
  cierres: CierreObra[];
  consultas: ConsultaCliente[];
  viaticos: Viatico[];
  prestamos: Prestamo[];
  pendientes: PagoPendiente[];
  bitacora: NotaBitacora[];
  gestion: Record<string, GestionAlerta>;
  catalogo: Record<string, number>;
  proveedores: Proveedor[];
  movimientos: MovimientoNomina[];
  notificaciones: NotificacionDirecta[];
  permisosSupervisor: PermisosAdmin;
};

// Solo el turno de mañana (hasta las 12:00) se compara contra la hora límite de entrada.
const esTardia = (ms: number) => {
  const d = new Date(ms);
  return d.getHours() < 12 && d.getHours() * 60 + d.getMinutes() > HORA_LIMITE * 60;
};

export const horasDe = (m: MarcajeTiempo, ahora: number) => Math.max(0, ((m.salida ?? ahora) - m.entrada) / 3_600_000);

function semillas(): Datos {
  const inicio = inicioDelDia();
  const ahora = Date.now();
  const minutos = (n: number) => n * 60_000;
  const reloj = (h: number, m: number, k: number) => Math.min(Math.max(inicio + minutos(h * 60 + m), ahora - minutos(540)), ahora - minutos(k));
  const evento = (h: number, m: number) => Math.min(inicio + minutos(h * 60 + m), ahora - minutos(5));
  const dias = (n: number) => inicio - n * 86_400_000 + 9 * 3_600_000;
  const emp = (n: number, nombre: string, puesto: string, proyectoId: string, salario: number, ingreso: string, vehiculoId?: string): Empleado => ({
    id: `e${n}`, nombre, puesto, proyectoId, salario, ingreso, vehiculoId, activo: true,
    pin: String(((n * 2713 + 1234) % 9000) + 1000),
    dispositivo: ["SM-A546E", "SM-A236M", "SM-A155M", "Redmi 12", "SM-A346M", "Moto G54", "SM-A057M", "Redmi 13C", "SM-A245M", "Moto E14"][n - 1],
    gps: true,
    telefono: `+502 4${100 + n * 37}-0${180 + n * 11}`,
    dpi: `2${950 + n * 13} ${40000 + n * 1317} 010${n % 10}`,
    nit: `${1840000 + n * 7311}-${n % 9 + 1}`,
    direccion: ["6a Avenida 12-40, Zona 1", "Colonia El Naranjo, Mixco", "Villa Nueva, Residenciales Bárcenas", "Zona 18, Colonia Atlántida", "Zona 7, Colonia Quinta Samayoa", "San Miguel Petapa", "Mixco, Lomas de San Cristóbal", "Zona 11, Mariscal", "Zona 21, Villas de San José", "Chinautla, Colonia Lomas del Norte"][n - 1],
    banco: BANCOS[n % 4],
    cuenta: `${30 + n}-${4000 + n * 281}-${n * 7 % 10}`,
    tipoCuenta: n % 3 === 0 ? "Ahorro" : "Monetaria",
    igssAfiliacion: `10${n}${8200 + n * 313}${n}4`,
    igssActivo: true,
    igssPct: IGSS_LABORAL,
    isrActivo: true,
    ubicacion: ubicacionInicial(n),
    emergencia: `${["María", "José", "Ana", "Pedro", "Rosa"][n % 5]} ${nombre.split(" ")[1]}, +502 5${200 + n * 29}-0${300 + n * 7}`,
  });
  const empleados = [
    emp(1, "Carlos Ruiz", "Técnico Senior CCTV", "p1", 5200, "2021-03-15", "v3"),
    emp(2, "Luis Morales", "Instalador de Redes", "p2", 4300, "2022-06-01", "v1"),
    emp(3, "Jorge Castro", "Soporte y Fibra", "p3", 4600, "2022-01-10", "v2"),
    emp(4, "Byron Ajanel", "Técnico CCTV", "p1", 4100, "2023-02-20", "v4"),
    emp(5, "Silvia Cabrera", "Coordinadora de Obra", "p2", 5600, "2020-09-07", "v5"),
    emp(6, "Wilfredo Chávez", "Bodeguero", "p2", 3400, "2021-11-02", "v6"),
    emp(7, "Josué Tzul", "Instalador de Redes", "p2", 3900, "2023-05-15", "v7"),
    emp(8, "Marlon Gómez", "Técnico de Control de Acceso", "p3", 4400, "2022-08-22", "v8"),
    emp(9, "Daniela Ramírez", "Instaladora", "p3", 3800, "2024-01-08"),
    emp(10, "Estuardo López", "Auxiliar de Campo", "p1", 3300, "2024-04-29"),
  ];
  const marca = (n: number, h: number, m: number, k: number, origen: OrigenMarcaje = "Llegada automática por geocerca", tarde = false): MarcajeTiempo => {
    const e = empleados[n - 1];
    const p = buscarProyecto(e.proyectoId);
    return { empleadoId: e.id, proyectoId: p.id, entrada: reloj(h, m, k), lat: p.lat + (n % 5) * 0.00007, lon: p.lon - (n % 4) * 0.00008, origen, tarde };
  };
  const ev = (n: number, e: number, h: number, m: number, nota: string, f: (typeof FOTOS_MUESTRA)[number]): EvidenciaTrabajo => ({ id: `ev${n}`, empleadoId: `e${e}`, proyectoId: empleados[e - 1].proyectoId, ts: evento(h, m), nota, foto: f.foto, tipo: f.nombre });
  const uso = (n: number, e: number, materialId: string, cantidad: number, h: number, m: number): MaterialUtilizado => ({ id: `u${n}`, empleadoId: `e${e}`, proyectoId: empleados[e - 1].proyectoId, materialId, cantidad, ts: evento(h, m) });
  const mov = (n: number, e: number, tipo: TipoMovimiento, monto: number, motivo: string, antes: number, autor: string, horas?: number): MovimientoNomina => ({ id: `mv${n}`, empleadoId: `e${e}`, tipo, monto, motivo, ts: dias(antes), autor, horas });
  const alerta = (n: number, tipo: TipoAlerta, texto: string, ts: number, leida: boolean): NotificacionDirecta => ({ id: `n${n}`, destino: "admin", tipo, texto, ts, leida });
  return {
    sembrado: hoyIso(),
    empleados,
    marcajes: [
      marca(2, 7, 41, 130), marca(3, 7, 52, 118), marca(4, 7, 25, 150), marca(5, 7, 5, 170),
      marca(6, 7, 18, 160), marca(7, 7, 32, 140), marca(8, 8, 24, 100, "Entrada manual", true), marca(9, 7, 40, 125),
    ],
    evidencias: [
      ev(1, 4, 7, 48, "Cámaras bala del perímetro norte instaladas y orientadas.", FOTOS_MUESTRA[2]),
      ev(2, 4, 10, 22, "Pruebas de enlace de 12 cámaras aprobadas.", FOTOS_MUESTRA[1]),
      ev(3, 2, 8, 35, "Ponchado de 24 puntos del patch panel principal.", FOTOS_MUESTRA[1]),
      ev(4, 2, 10, 10, "Rack de 42U ordenado y etiquetado.", FOTOS_MUESTRA[0]),
      ev(5, 7, 9, 15, "Tendido de cable en el pasillo oeste.", FOTOS_MUESTRA[0]),
      ev(6, 9, 8, 25, "Canaleta lista para los lectores de la entrada principal.", FOTOS_MUESTRA[2]),
      ev(7, 3, 9, 40, "Empalme de fibra monomodo, 6 hilos probados.", FOTOS_MUESTRA[1]),
    ],
    vehiculos: construirFlota(dias),
    incidentes: construirIncidentes(dias),
    inventario: construirMateriales(),
    usos: [uso(1, 4, "domo", 4, 9, 30), uso(2, 2, "utp", 2, 9, 5), uso(3, 7, "rj45", 12, 9, 50), uso(4, 3, "rj45", 6, 10, 15)],
    tareas: [
      { id: "t1", proyectoId: "p1", tipo: "instalacion", titulo: "Montaje de 8 cámaras domo PoE 4MP", hechaTs: evento(8, 40), hechaPor: "Byron Ajanel" },
      { id: "t2", proyectoId: "p1", tipo: "instalacion", titulo: "Cableado estructurado UTP Cat6A y etiquetado" },
      { id: "t3", proyectoId: "p1", tipo: "instalacion", titulo: "Ponchado de patch panel y ordenamiento de rack" },
      { id: "t4", proyectoId: "p1", tipo: "instalacion", titulo: "Configuración de NVR y pruebas de enlace" },
      { id: "t5", proyectoId: "p2", tipo: "instalacion", titulo: "Tendido de UTP Cat6 en pasillo oeste", hechaTs: evento(9, 30), hechaPor: "Luis Morales" },
      { id: "t6", proyectoId: "p2", tipo: "instalacion", titulo: "Certificación de 48 puntos de red" },
      { id: "t7", proyectoId: "p2", tipo: "instalacion", titulo: "Instalación de rack de 42U" },
      { id: "t8", proyectoId: "p3", tipo: "instalacion", titulo: "Montaje de lectores en entrada principal", hechaTs: evento(9, 50), hechaPor: "Jorge Castro" },
      { id: "t9", proyectoId: "p3", tipo: "instalacion", titulo: "Configuración de controladora y tarjetas" },
      { id: "t10", proyectoId: "p1", tipo: "migracion", titulo: "Respaldo completo verificado" },
      { id: "t11", proyectoId: "p1", tipo: "migracion", titulo: "Ventana de mantenimiento autorizada" },
      { id: "t12", proyectoId: "p1", tipo: "migracion", titulo: "Migración y pruebas de conectividad" },
      { id: "t13", proyectoId: "p1", tipo: "migracion", titulo: "Firma digital de conformidad del cliente" },
      { id: "t14", proyectoId: "p2", tipo: "migracion", titulo: "Respaldo completo verificado" },
      { id: "t15", proyectoId: "p2", tipo: "migracion", titulo: "Ventana de mantenimiento autorizada" },
      { id: "t16", proyectoId: "p2", tipo: "migracion", titulo: "Migración y pruebas de conectividad" },
      { id: "t17", proyectoId: "p2", tipo: "migracion", titulo: "Firma digital de conformidad del cliente" },
    ],
    pedidos: [
      { id: "pd1", empleadoId: "e5", proyectoId: "p2", materialId: "utp", cantidad: 2, ts: evento(10, 5), atendido: false },
    ],
    encargos: [
      { id: "en1", descripcion: "Llevar 2 bobinas Cat6 de Bodega San Cristóbal a Torre Zona 10", responsableId: "e1", origen: "Bodega San Cristóbal", destino: "Torre Corporativa, Zona 10", creado: ahora - minutos(20), limite: ahora + minutos(40), estado: "pendiente", validado: false },
      { id: "en2", descripcion: "Traslado de 2 bobinas Cat6 de San Cristóbal a Zona 10", responsableId: "e2", origen: "Bodega San Cristóbal", destino: "Torre Corporativa, Zona 10", creado: ahora - minutos(85), limite: ahora - minutos(25), estado: "pendiente", validado: false },
      { id: "en3", descripcion: "Entregar 12 conectores RJ45 y 1 switch PoE en Plaza Cayalá", responsableId: "e7", origen: "Bodega Central, Zona 12", destino: "Plaza Cayalá, Zona 16", creado: ahora - minutos(50), limite: ahora + minutos(90), estado: "en_ruta", confirmadoTs: ahora - minutos(40), validado: false },
      { id: "en4", descripcion: "Retirar 4 discos duros de 4 TB y llevarlos a Torre Zona 10", responsableId: "e4", origen: "Almacén Digital, Zona 4", destino: "Torre Corporativa, Zona 10", creado: ahora - minutos(150), limite: ahora - minutos(60), estado: "completado", confirmadoTs: ahora - minutos(120), completadoTs: ahora - minutos(75), validado: false },
    ],
    solicitudes: [
      { id: "so1", empleadoId: "e2", tipo: "Adelanto de sueldo", detalle: "Gastos médicos de la familia", monto: 800, ts: ahora - minutos(55), estado: "Pendiente" },
      { id: "so2", empleadoId: "e3", tipo: "Permiso", detalle: "Cita en el IGSS de Zona 9, mañana de 8:00 a 11:00", ts: ahora - minutos(42), estado: "Pendiente" },
      { id: "so3", empleadoId: "e4", tipo: "Falla de vehículo", detalle: "Toyota Hilux 4x4 P-774MNB con la luz de check engine encendida", ts: ahora - minutos(30), estado: "Pendiente" },
      { id: "so4", empleadoId: "e5", tipo: "Material urgente", detalle: "2 bobinas UTP Cat6 para PRJ-02", ts: ahora - minutos(18), estado: "Pendiente" },
      { id: "so5", empleadoId: "e1", tipo: "Permiso", detalle: "Salir 30 minutos por trámite de DPI en el RENAP", ts: dias(1), estado: "Aprobada", resueltaPor: "Supervisor" },
    ],
    mensajes: [
      { id: "m1", empleadoId: "e1", de: "oficina", texto: "Carlos, confirma por favor cuando llegues a la Torre de Zona 10.", ts: evento(7, 40) },
      { id: "m2", empleadoId: "e1", de: "empleado", texto: "Buenos días, ya voy en camino.", ts: evento(7, 46) },
      { id: "m3", empleadoId: "e1", de: "oficina", texto: "Perfecto, avísame al tener el rack listo.", ts: evento(8, 10) },
    ],
    cotizaciones: [
      { id: "ct1", numero: "COT-0147", cliente: "Colegio San Ignacio, 24 cámaras", lineas: [{ itemId: "domo", cantidad: 24 }, { itemId: "nvr", cantidad: 2 }, { itemId: "cable", cantidad: 4 }, { itemId: "obra", cantidad: 6 }], margen: 30, ...calcularCotizacion([{ itemId: "domo", cantidad: 24 }, { itemId: "nvr", cantidad: 2 }, { itemId: "cable", cantidad: 4 }, { itemId: "obra", cantidad: 6 }], 30), ts: ahora - minutos(95), estado: "Pendiente de firma" },
      { id: "ct2", numero: "COT-0146", cliente: "Clínica Dental Sonrisa, Zona 15", lineas: [{ itemId: "cable", cantidad: 3 }, { itemId: "obra", cantidad: 4 }], margen: 25, ...calcularCotizacion([{ itemId: "cable", cantidad: 3 }, { itemId: "obra", cantidad: 4 }], 25), ts: dias(1), estado: "Emitida" },
    ],
    ordenes: [],
    indumentaria: [2, 3, 4, 6, 7, 9].map((n) => ({ empleadoId: `e${n}`, items: ["Casco", "Chaleco reflectivo", "Botas de seguridad", "Guantes"], foto: FOTOS_MUESTRA[n % 3].foto, ts: evento(7, 10 + n) })).concat([{ empleadoId: "e5", items: ["Chaleco reflectivo", "Guantes"], foto: FOTOS_MUESTRA[0].foto, ts: evento(7, 25) }]),
    cierres: [],
    consultas: [
      { id: "cl1", cliente: "Colegio San Ignacio, Zona 15", contacto: "Licda. Mónica Estrada, +502 5512-3344", detalle: "Cotizar 24 cámaras domo con NVR de 32 canales", estimado: 38500, ts: ahora - minutos(150), estado: "Sin atender" },
      { id: "cl2", cliente: "Restaurante La Terraza, Zona 10", contacto: "Sr. Rodrigo Pérez, +502 4120-8891", detalle: "Red y 8 cámaras para 2 sucursales", estimado: 21800, ts: ahora - minutos(35), estado: "Sin atender" },
    ],
    viaticos: [
      { id: "vi1", empleadoId: "e2", concepto: "Combustible", destino: "Antigua Guatemala, instalación de cámaras en sucursal", monto: 350, tipo: "Reembolsable", estado: "Pendiente", ts: dias(1) },
      { id: "vi2", empleadoId: "e8", concepto: "Hospedaje", destino: "Quetzaltenango, control de acceso en planta", monto: 900, tipo: "Anticipo", estado: "Pendiente", ts: dias(2) },
      { id: "vi3", empleadoId: "e3", concepto: "Alimentación", destino: "Escuintla, migración de servidor", monto: 180, tipo: "Reembolsable", estado: "Liquidado", ts: dias(5) },
      { id: "vi4", empleadoId: "e4", concepto: "Combustible", destino: "Chimaltenango, revisión de cámaras", monto: 500, tipo: "Anticipo", estado: "Liquidado", ts: dias(7) },
    ],
    prestamos: [
      { id: "pr1", empleadoId: "e4", motivo: "Préstamo interno para equipo personal", monto: 2400, saldo: 1600, cuota: 400, ts: dias(40) },
      { id: "pr2", empleadoId: "e9", motivo: "Adelanto extraordinario por emergencia familiar", monto: 1500, saldo: 1200, cuota: 300, ts: dias(25) },
    ],
    pendientes: [
      { id: "pp1", empleadoId: "e6", concepto: "Pago de horas extra por cierre de proyecto", monto: 420, ts: dias(3), pagado: false },
      { id: "pp2", empleadoId: "e2", concepto: "Saldo de vacaciones", monto: 650, ts: dias(8), pagado: false },
    ],
    bitacora: [
      { id: "bt1", empleadoId: "e1", texto: "Se autorizó salir antes para retirar material en San Cristóbal.", autor: "Supervisor", ts: evento(7, 55) },
      { id: "bt2", empleadoId: "e2", texto: "Pendiente confirmar el traslado de bobinas a Zona 10.", autor: "Supervisor", ts: evento(8, 40) },
    ],
    gestion: {},
    catalogo: Object.fromEntries(CATALOGO.map((c) => [c.id, c.costo])),
    proveedores: PROVEEDORES,
    movimientos: [
      mov(1, 4, "bono", 150, "Bono por instalación extra", 6, "Dueño"),
      mov(2, 8, "descuento", 60, "Anticipo de salario", 4, "Dueño"),
      mov(3, 2, "bono", 100, "Bono por rack certificado sin observaciones", 2, "Supervisor"),
      mov(4, 7, "extra", Math.round(3 * (3900 / 240) * 1.5), "Horas extra por cierre de proyecto", 3, "Dueño", 3),
    ],
    notificaciones: [
      alerta(4, "flota", "Toyota Hilux P-482JKL: faltan 180 km para el servicio de 15,000 km.", ahora - minutos(35), false),
      alerta(3, "material", "Quedan 5 unidades de Switch PoE 16 puertos entre bodega y obras.", ahora - minutos(70), false),
      alerta(2, "tardanza", "Marlon Gómez registró entrada manual a las 08:24 en PRJ-03, después del límite de las 08:00.", evento(8, 24), true),
      alerta(1, "evidencia", "Byron Ajanel subió evidencia en PRJ-01.", evento(10, 22), true),
    ],
    permisosSupervisor: { personal: false, marcar: true, bonos: false, ubicaciones: true, finanzas: false },
  };
}

const LLAVE = "jzet-climatec-10";

function leer(): Datos {
  try {
    const guardado = JSON.parse(localStorage.getItem(LLAVE) ?? "null") as Datos | null;
    if (guardado?.sembrado === hoyIso()) return guardado;
  } catch {
    return semillas();
  }
  return semillas();
}

export const restantes = (v: VehiculoAsignado) => v.proximo - v.km;
export const proximoAServicio = (v: VehiculoAsignado) => restantes(v) < ALERTA_KM;

export const posicionEmpleado = (e: Empleado, m: MarcajeTiempo | undefined) => {
  if (m && !m.salida) {
    const p = buscarProyecto(e.proyectoId);
    return { estado: "sitio" as const, lat: m.lat, lon: m.lon, direccion: `${p.cliente}, ${p.direccion}`, velocidad: 0, trafico: null, parada: "" };
  }
  const u = e.ubicacion;
  return { estado: u.estado, lat: u.lat, lon: u.lon, direccion: u.direccion, velocidad: u.velocidad, trafico: u.trafico, parada: `Parada de ${u.paradaMin} min en ${u.paradaLugar}` };
};

export const estadoVehiculo = (incidentes: Incidente[], v: VehiculoAsignado) => (incidentes.some((i) => i.vehiculoId === v.id && i.estado !== "Resuelto") ? "Con incidente" : "Operativo");

export const isrMensual = (e: Empleado) => {
  if (!e.isrActivo) return 0;
  const igssAnual = e.igssActivo ? ((e.salario * e.igssPct) / 100) * 12 : 0;
  const imponible = e.salario * 14 - ISR_DEDUCCION_PERSONAL - igssAnual;
  if (imponible <= 0) return 0;
  const anual = imponible <= 300_000 ? imponible * 0.05 : 15_000 + (imponible - 300_000) * 0.07;
  return Math.round((anual / 12) * 100) / 100;
};

export const costoHora = (e: Empleado) => e.salario / 240;

export const proyeccionEmpleado = (e: Empleado) => {
  const igssPatronal = Math.round(e.salario * IGSS_PATRONAL) / 100;
  const bono14 = Math.round(e.salario * PROVISION_MENSUAL) / 100;
  const aguinaldo = Math.round(e.salario * PROVISION_MENSUAL) / 100;
  const mensual = Math.round((e.salario + INCENTIVO_LEY + igssPatronal + bono14 + aguinaldo) * 100) / 100;
  return { igssPatronal, bono14, aguinaldo, mensual, trimestre: Math.round(mensual * 3 * 100) / 100, anual: Math.round(mensual * 12 * 100) / 100 };
};

export const calcularPago = (e: Empleado, m: MarcajeTiempo | undefined, evidencias: EvidenciaTrabajo[], movimientos: MovimientoNomina[], prestamos: Prestamo[] = [], viaticos: Viatico[] = []) => {
  const propias = evidencias.filter((x) => x.empleadoId === e.id).length;
  const manuales = movimientos.filter((x) => x.empleadoId === e.id);
  const cumple = !!m && !m.tarde && (!m.salida || (m.salida - m.entrada) / 3_600_000 >= JORNADA_HORAS);
  const incentivo = cumple ? INCENTIVO_LEY : 0;
  const puntualidad = m && m.origen === "Llegada automática por geocerca" && !m.tarde ? BONO_PUNTUALIDAD : 0;
  const porEvidencia = propias * BONO_EVIDENCIA + (propias >= EVIDENCIAS_PARA_META ? BONO_CUMPLIMIENTO : 0);
  const bonosManuales = manuales.filter((x) => x.tipo === "bono").reduce((s, x) => s + x.monto, 0);
  const extras = manuales.filter((x) => x.tipo === "extra").reduce((s, x) => s + x.monto, 0);
  const igss = e.igssActivo ? Math.round(e.salario * e.igssPct) / 100 : 0;
  const isr = isrMensual(e);
  const cuotaPrestamo = prestamos.filter((x) => x.empleadoId === e.id && x.saldo > 0).reduce((s, x) => s + Math.min(x.cuota, x.saldo), 0);
  const reembolsos = viaticos.filter((x) => x.empleadoId === e.id && x.tipo === "Reembolsable" && x.estado === "Pendiente").reduce((s, x) => s + x.monto, 0);
  const descuentoTardanza = m?.tarde ? DESCUENTO_TARDANZA : 0;
  const descuentosManuales = manuales.filter((x) => x.tipo === "descuento").reduce((s, x) => s + x.monto, 0);
  const bonosAuto = puntualidad + porEvidencia;
  const descuentos = descuentoTardanza + descuentosManuales;
  const total = Math.round((e.salario + incentivo + bonosAuto + bonosManuales + extras + reembolsos - igss - isr - cuotaPrestamo - descuentos) * 100) / 100;
  return { propias, cumple, incentivo, puntualidad, porEvidencia, bonosAuto, bonosManuales, extras, igss, isr, cuotaPrestamo, reembolsos, descuentoTardanza, descuentosManuales, descuentos, total };
};

export const telemetriaDe = (e: Empleado, m: MarcajeTiempo | undefined, ahora: number) => {
  const n = Number(e.id.slice(1));
  const horas = m ? horasDe(m, ahora) : 0;
  const total = m ? Math.max(1, Math.round(horas * 60)) : 0;
  const movimiento = m ? Math.round(total * (0.18 + (n % 4) * 0.04)) : 0;
  const senales = ["Excelente, 4G", "Buena, 4G", "Regular, 3G"];
  return {
    modelo: e.dispositivo,
    precision: !e.gps ? null : e.id === "e1" ? 6 : 4 + ((n * 3) % 9),
    bateria: e.id === "e1" ? 78 : Math.max(12, 94 - Math.round(horas * 6) - ((n * 7) % 18)),
    senal: e.gps ? senales[n % 3] : "Sin datos",
    detenido: total - movimiento,
    movimiento,
  };
};

export const actividadDe = (a: { tareas: TareaObra[]; encargos: Encargo[]; marcajeDe: (id: string) => MarcajeTiempo | undefined }, e: Empleado) => {
  const m = a.marcajeDe(e.id);
  const avance = avanceObra(a.tareas, e.proyectoId);
  const activo = a.encargos.find((x) => x.responsableId === e.id && x.estado !== "completado");
  if (m && !m.salida) {
    const pendiente = avance.propias.find((x) => !x.hechaTs);
    return { texto: pendiente ? pendiente.titulo : "Instalación completada, cierre de obra", avance: avance.porcentaje };
  }
  if (activo) return { texto: `Encargo: ${activo.descripcion}`, avance: null };
  return { texto: m?.salida ? "Jornada terminada" : "Aún sin marcar entrada", avance: null };
};

const COSTOS_BASE: Record<string, number> = Object.fromEntries(CATALOGO.map((c) => [c.id, c.costo]));

export const precioUnitario = (itemId: string, margen: number, catalogo: Record<string, number> = COSTOS_BASE) => {
  const costo = catalogo[itemId] ?? 0;
  return margen >= 100 ? costo : Math.round((costo / (1 - margen / 100)) * 100) / 100;
};

export const calcularCotizacion = (lineas: LineaCotizacion[], margen: number, catalogo: Record<string, number> = COSTOS_BASE) => {
  const costo = lineas.reduce((s, l) => s + (catalogo[l.itemId] ?? 0) * l.cantidad, 0);
  const subtotal = Math.round(lineas.reduce((s, l) => s + precioUnitario(l.itemId, margen, catalogo) * l.cantidad, 0) * 100) / 100;
  return { costo, subtotal };
};

export const encargoAtrasado = (x: Encargo, ahora: number) => x.estado !== "completado" && ahora > x.limite;
export const minutosAtraso = (x: Encargo, ahora: number) => Math.max(0, Math.round((ahora - x.limite) / 60_000));
export const requiereDueno = (s: Solicitud) => (s.tipo === "Adelanto de sueldo" && (s.monto ?? 0) > MONTO_ADELANTO_DUENO) || (s.tipo === "Viáticos" && (s.monto ?? 0) > 1000);
export const estadoEncargoTexto = (x: Encargo, ahora: number) =>
  x.estado === "completado" ? (x.validado ? "Entrega validada" : "Completado, por validar") : encargoAtrasado(x, ahora) ? "ATRASADO, escalado" : x.estado === "en_ruta" ? "En ruta" : "Pendiente de confirmar";

export const COSTO_TALLER: Record<string, number> = { Servicio: 650, "Falla mecánica": 1800, Rayón: 900, Pinchazo: 250, "Percance vial": 2200 };

const PERMISOS_TOTALES: PermisosAdmin = { personal: true, marcar: true, bonos: true, ubicaciones: true, finanzas: true };
const SIN_PERMISOS: PermisosAdmin = { personal: false, marcar: false, bonos: false, ubicaciones: false, finanzas: false };

const consumir = (m: Material, preferido: string, cantidad: number) => {
  let falta = cantidad;
  const orden = [...m.ubicaciones].sort((a, b) => Number(b.lugar === preferido) - Number(a.lugar === preferido) || Number(b.lugar === BODEGA) - Number(a.lugar === BODEGA));
  const descuentos = new Map<string, number>();
  for (const u of orden) {
    const toma = Math.min(falta, u.cantidad);
    if (toma > 0) descuentos.set(u.lugar, toma);
    falta -= toma;
  }
  return { usado: cantidad - falta, ubicaciones: m.ubicaciones.map((u) => ({ ...u, cantidad: u.cantidad - (descuentos.get(u.lugar) ?? 0) })) };
};

const sumarEn = (m: Material, lugar: string, cantidad: number) =>
  m.ubicaciones.some((u) => u.lugar === lugar) ? m.ubicaciones.map((u) => (u.lugar === lugar ? { ...u, cantidad: u.cantidad + cantidad } : u)) : [...m.ubicaciones, { lugar, cantidad }];

export const lugaresMaterial = (vehiculos: VehiculoAsignado[]) => [BODEGA, ...PROYECTOS.map((p) => `En Obra: ${p.nombre.replace(/^\S+ /, "")} (${p.codigo})`), ...vehiculos.map((v) => `En unidad ${v.nombre} ${v.placa}`)];

export function useClimatec(rol: Rol) {
  const [t, setT] = useState(leer);
  const [ahora, setAhora] = useState(Date.now);

  useEffect(() => {
    try {
      localStorage.setItem(LLAVE, JSON.stringify(t));
    } catch {
      return;
    }
  }, [t]);

  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const autor = rol === "dueno" ? "Dueño" : "Supervisor";
  const puede = rol === "dueno" ? PERMISOS_TOTALES : rol === "supervisor" ? t.permisosSupervisor : SIN_PERMISOS;
  const activos = t.empleados.filter((e) => e.activo);
  const aviso = (tipo: TipoAlerta, texto: string): NotificacionDirecta => ({ id: `n${Date.now()}${Math.random().toString(36).slice(2, 5)}`, destino: "admin", tipo, texto, ts: Date.now(), leida: false });
  const paraEmpleado = (empleadoId: string, texto: string): NotificacionDirecta => ({ id: `n${Date.now()}${Math.random().toString(36).slice(2, 5)}`, destino: "empleado", empleadoId, tipo: "aviso", texto, ts: Date.now(), leida: false });
  const conAvisos = (x: Datos, n: NotificacionDirecta[]): Datos => ({ ...x, notificaciones: [...n, ...x.notificaciones] });
  const nombreDe = (id: string) => t.empleados.find((e) => e.id === id)!.nombre;
  const marcajeDe = (id: string) => t.marcajes.find((m) => m.empleadoId === id);
  const vehiculoDe = (e: Empleado) => t.vehiculos.find((v) => v.id === e.vehiculoId);
  const pilotoDe = (vehiculoId: string) => activos.find((e) => e.vehiculoId === vehiculoId);
  const ultimaEvidencia = (id: string) => t.evidencias.filter((x) => x.empleadoId === id).sort((a, b) => b.ts - a.ts)[0];
  const usosDe = (id: string) => t.usos.filter((u) => u.empleadoId === id);

  const pagos = activos.map((e) => ({ e, marcaje: marcajeDe(e.id), ...calcularPago(e, marcajeDe(e.id), t.evidencias, t.movimientos, t.prestamos, t.viaticos) }));
  const enSitio = activos.filter((e) => {
    const m = marcajeDe(e.id);
    return m && !m.salida;
  });

  const resumen = { enSitio: enSitio.length, total: activos.length, alertasFlota: t.vehiculos.filter(proximoAServicio).length };

  const alMarcarEntrada = (empleadoId: string, origen: OrigenMarcaje) => {
    const e = t.empleados.find((x) => x.id === empleadoId)!;
    const p = buscarProyecto(e.proyectoId);
    const entrada = Date.now();
    const nuevo: MarcajeTiempo = {
      empleadoId, proyectoId: p.id, entrada, origen, tarde: esTardia(entrada),
      lat: p.lat + (Math.random() - 0.5) * 0.0006, lon: p.lon + (Math.random() - 0.5) * 0.0006,
    };
    const avisos = [aviso("llegada", `${e.nombre} llegó a ${p.codigo}, ${p.cliente}. ${origen}.`)];
    if (nuevo.tarde) avisos.unshift(aviso("tardanza", `${e.nombre} marcó después de las 0${HORA_LIMITE}:00 en ${p.codigo}.`));
    setT((x) => conAvisos({ ...x, marcajes: [...x.marcajes.filter((m) => m.empleadoId !== empleadoId), nuevo] }, avisos));
    return nuevo;
  };

  const editarVehiculo = (id: string, cambio: (v: VehiculoAsignado) => VehiculoAsignado) => (x: Datos): Datos => ({ ...x, vehiculos: x.vehiculos.map((v) => (v.id === id ? cambio(v) : v)) });

  return {
    ...t,
    ahora,
    rol,
    puede,
    autor,
    activos,
    pagos,
    resumen,
    marcajeDe,
    vehiculoDe,
    pilotoDe,
    ultimaEvidencia,
    usosDe,
    nombreDe,
    marcarEntrada: alMarcarEntrada,
    marcarSalida(empleadoId: string) {
      const m = marcajeDe(empleadoId);
      if (!m || m.salida) return null;
      const salida = Date.now();
      setT((x) => ({ ...x, marcajes: x.marcajes.map((y) => (y.empleadoId === empleadoId ? { ...y, salida } : y)) }));
      return horasDe({ ...m, salida }, salida);
    },
    enviarEvidencia(empleadoId: string, nota: string, foto: string, tipo: string) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const ev: EvidenciaTrabajo = { id: `ev${Date.now()}`, empleadoId, proyectoId: e.proyectoId, ts: Date.now(), nota, foto, tipo };
      setT((x) => conAvisos({ ...x, evidencias: [...x.evidencias, ev] }, [aviso("evidencia", `${e.nombre} subió evidencia en ${buscarProyecto(e.proyectoId).codigo}.`)]));
    },
    registrarVehiculo(empleadoId: string, vehiculoId: string, kmFinal: number | null) {
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      const despues = { ...v, km: Math.max(v.km, kmFinal ?? v.km) };
      const cruza = !proximoAServicio(v) && proximoAServicio(despues);
      const avisos = cruza ? [aviso("flota", `${v.nombre} ${v.placa}: faltan ${Math.max(0, restantes(despues)).toLocaleString("en-US")} km para el servicio de ${v.proximo.toLocaleString("en-US")} km.`)] : [];
      setT((x) => conAvisos({ ...x, vehiculos: x.vehiculos.map((y) => (y.id === vehiculoId ? despues : y)), empleados: x.empleados.map((e) => (e.id === empleadoId ? { ...e, vehiculoId } : e.vehiculoId === vehiculoId ? { ...e, vehiculoId: undefined } : e)) }, avisos));
      return cruza;
    },
    registrarMaterial(empleadoId: string, materialId: string, cantidad: number) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const m = t.inventario.find((y) => y.id === materialId)!;
      const p = buscarProyecto(e.proyectoId);
      const { usado, ubicaciones } = consumir(m, `En Obra: ${p.nombre.replace(/^\S+ /, "")} (${p.codigo})`, cantidad);
      const u: MaterialUtilizado = { id: `u${Date.now()}`, empleadoId, proyectoId: e.proyectoId, materialId, cantidad: usado, ts: Date.now() };
      const antes = stockTotal(m);
      const despues = antes - usado;
      const avisos = despues <= m.minimo && antes > m.minimo ? [aviso("material", `Quedan ${despues} ${m.unidad} de ${m.nombre} entre bodega y obras.`)] : [];
      setT((x) => conAvisos({ ...x, usos: [...x.usos, u], inventario: x.inventario.map((y) => (y.id === materialId ? { ...y, ubicaciones } : y)) }, avisos));
      return usado;
    },
    completarTarea(id: string, empleadoId: string, hecha: boolean, firmante?: string) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const tarea = t.tareas.find((y) => y.id === id)!;
      const avisos = hecha ? [aviso("aviso", `${e.nombre} completó la tarea "${tarea.titulo}" en ${buscarProyecto(tarea.proyectoId).codigo}.`)] : [];
      setT((x) => conAvisos({ ...x, tareas: x.tareas.map((y) => (y.id === id ? { ...y, hechaTs: hecha ? Date.now() : undefined, hechaPor: hecha ? e.nombre : undefined, firmante: hecha ? firmante : undefined } : y)) }, avisos));
    },
    pedirMaterial(empleadoId: string, materialId: string, cantidad: number) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const m = t.inventario.find((y) => y.id === materialId)!;
      const p = buscarProyecto(e.proyectoId);
      const pedido: PedidoMaterial = { id: `pd${Date.now()}`, empleadoId, proyectoId: p.id, materialId, cantidad, ts: Date.now(), atendido: false };
      setT((x) => conAvisos({ ...x, pedidos: [pedido, ...x.pedidos] }, [aviso("material", `Pedido urgente de ${e.nombre} en ${p.codigo}: ${cantidad} ${m.unidad} de ${m.nombre}.`)]));
    },
    atenderPedido(id: string) {
      const pd = t.pedidos.find((y) => y.id === id)!;
      const p = buscarProyecto(pd.proyectoId);
      const destino = `En Obra: ${p.nombre.replace(/^\S+ /, "")} (${p.codigo})`;
      const m = t.inventario.find((y) => y.id === pd.materialId)!;
      const disponible = m.ubicaciones.find((u) => u.lugar === BODEGA)?.cantidad ?? 0;
      const mueve = Math.min(pd.cantidad, disponible);
      setT((x) => ({
        ...x,
        pedidos: x.pedidos.map((y) => (y.id === id ? { ...y, atendido: true } : y)),
        inventario: x.inventario.map((y) => {
          if (y.id !== pd.materialId || mueve < 1) return y;
          const restado = y.ubicaciones.map((u) => (u.lugar === BODEGA ? { ...u, cantidad: u.cantidad - mueve } : u));
          return { ...y, ubicaciones: sumarEn({ ...y, ubicaciones: restado }, destino, mueve) };
        }),
      }));
      return mueve;
    },
    cargarEnRuta(empleadoId: string, vehiculoId: string, gasolinera: string, galones: number, monto: number) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      const c: CargaCombustible = { id: `c${Date.now()}`, gasolinera, galones, monto, odometro: v.km, ts: Date.now() };
      setT((x) => conAvisos(editarVehiculo(vehiculoId, (y) => ({ ...y, combustible: Math.min(100, y.combustible + Math.round(galones * 3)), cargas: [c, ...y.cargas] }))(x), [aviso("flota", `${e.nombre} cargó ${galones} gal en ${gasolinera} (${q(monto)}) a ${v.nombre} ${v.placa}.`)]));
    },
    reportarFalla(empleadoId: string, vehiculoId: string, tipo: TipoIncidente, descripcion: string) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      const i: Incidente = { id: `i${Date.now()}`, vehiculoId, tipo, descripcion, responsable: e.nombre, estado: "Abierto", ts: Date.now() };
      setT((x) => conAvisos({ ...x, incidentes: [i, ...x.incidentes] }, [aviso("flota", `${e.nombre} reportó ${tipo.toLowerCase()} en ${v.nombre} ${v.placa}.`)]));
    },
    crearEncargo(descripcion: string, responsableId: string, origen: string, destino: string, limite: number) {
      const x: Encargo = { id: `en${Date.now()}`, descripcion, responsableId, origen, destino, creado: Date.now(), limite, estado: "pendiente", validado: false };
      setT((y) => ({ ...y, encargos: [x, ...y.encargos], notificaciones: [paraEmpleado(responsableId, `Nuevo encargo: ${descripcion}, de ${origen} a ${destino}. Confirme que lo recibió.`), ...y.notificaciones] }));
    },
    confirmarEncargo(id: string) {
      const x = t.encargos.find((y) => y.id === id)!;
      setT((y) => conAvisos({ ...y, encargos: y.encargos.map((z) => (z.id === id ? { ...z, estado: "en_ruta", confirmadoTs: Date.now() } : z)) }, [aviso("aviso", `${nombreDe(x.responsableId)} confirmó el encargo y va en camino: ${x.descripcion}.`)]));
    },
    entregarEncargo(id: string) {
      const x = t.encargos.find((y) => y.id === id)!;
      setT((y) => conAvisos({ ...y, encargos: y.encargos.map((z) => (z.id === id ? { ...z, estado: "completado", confirmadoTs: z.confirmadoTs ?? Date.now(), completadoTs: Date.now() } : z)) }, [aviso("aviso", `${nombreDe(x.responsableId)} marcó como entregado: ${x.descripcion}. Falta validar.`)]));
    },
    validarEncargo: (id: string) => setT((y) => ({ ...y, encargos: y.encargos.map((z) => (z.id === id ? { ...z, validado: true } : z)) })),
    insistirEncargo(id: string) {
      const x = t.encargos.find((y) => y.id === id)!;
      setT((y) => ({ ...y, notificaciones: [paraEmpleado(x.responsableId, `URGENTE: ${x.descripcion}. Confirme ahora y avise cuando llegue a ${x.destino}.`), ...y.notificaciones] }));
    },
    reasignarEncargo(id: string, nuevoId: string) {
      const x = t.encargos.find((y) => y.id === id)!;
      setT((y) => ({ ...y, encargos: y.encargos.map((z) => (z.id === id ? { ...z, responsableId: nuevoId, estado: "pendiente", confirmadoTs: undefined, limite: Math.max(z.limite, Date.now() + 30 * 60_000) } : z)), notificaciones: [paraEmpleado(nuevoId, `Encargo reasignado a usted: ${x.descripcion}, de ${x.origen} a ${x.destino}. Confirme que lo recibió.`), ...y.notificaciones] }));
    },
    exigirReporte(id: string) {
      const x = t.encargos.find((y) => y.id === id)!;
      setT((y) => conAvisos({ ...y, encargos: y.encargos.map((z) => (z.id === id ? { ...z, exigidoTs: Date.now() } : z)) }, [aviso("aviso", `El dueño exige reporte al supervisor: ${x.descripcion}, responsable ${nombreDe(x.responsableId)}.`)]));
    },
    crearSolicitud(empleadoId: string, tipo: TipoSolicitud, detalle: string, monto?: number) {
      const s: Solicitud = { id: `so${Date.now()}`, empleadoId, tipo, detalle, monto, ts: Date.now(), estado: "Pendiente" };
      setT((y) => conAvisos({ ...y, solicitudes: [s, ...y.solicitudes] }, [aviso("aviso", `${nombreDe(empleadoId)} solicitó: ${tipo.toLowerCase()}, ${detalle}.`)]));
    },
    resolverSolicitud(id: string, aprobar: boolean, quien: string) {
      const s = t.solicitudes.find((y) => y.id === id)!;
      const estado = aprobar ? "Aprobada" : "Rechazada";
      const detalleLower = s.detalle.toLowerCase();
      const concepto: ConceptoViatico = detalleLower.includes("combustible") ? "Combustible" : detalleLower.includes("hospedaje") ? "Hospedaje" : "Alimentación";
      const nuevoViatico: Viatico[] = aprobar && s.tipo === "Viáticos" ? [{ id: `vi${Date.now()}`, empleadoId: s.empleadoId, concepto, destino: s.detalle, monto: s.monto ?? 0, tipo: "Anticipo", estado: "Pendiente", ts: Date.now() }] : [];
      setT((y) => ({ ...y, viaticos: [...nuevoViatico, ...y.viaticos], solicitudes: y.solicitudes.map((z) => (z.id === id ? { ...z, estado, resueltaPor: quien } : z)), notificaciones: [paraEmpleado(s.empleadoId, `Su solicitud de ${s.tipo.toLowerCase()} fue ${estado.toLowerCase()} por ${quien}.`), ...y.notificaciones] }));
    },
    enviarMensaje(empleadoId: string, de: "empleado" | "oficina", texto: string) {
      const m: Mensaje = { id: `m${Date.now()}`, empleadoId, de, texto, ts: Date.now() };
      setT((y) => {
        const base = { ...y, mensajes: [...y.mensajes, m] };
        return de === "oficina" ? { ...base, notificaciones: [paraEmpleado(empleadoId, `Mensaje de la oficina: ${texto}`), ...y.notificaciones] } : conAvisos(base, [aviso("aviso", `Mensaje de ${nombreDe(empleadoId)}: ${texto}`)]);
      });
    },
    guardarCotizacion(cliente: string, lineas: LineaCotizacion[], margen: number) {
      const calculo = calcularCotizacion(lineas, margen, t.catalogo);
      const estado: EstadoCotizacion = calculo.subtotal >= UMBRAL_FIRMA ? "Pendiente de firma" : "Emitida";
      const c: Cotizacion = { id: `ct${Date.now()}`, numero: `COT-${String(148 + t.cotizaciones.length - 2).padStart(4, "0")}`, cliente, lineas, margen, ...calculo, ts: Date.now(), estado };
      setT((y) => conAvisos({ ...y, cotizaciones: [c, ...y.cotizaciones] }, estado === "Pendiente de firma" ? [aviso("aviso", `${c.numero} de ${q(c.subtotal)} espera la firma del dueño.`)] : []));
      return c;
    },
    resolverCotizacion: (id: string, aprobar: boolean) => setT((y) => ({ ...y, cotizaciones: y.cotizaciones.map((z) => (z.id === id ? { ...z, estado: aprobar ? "Aprobada" : "Rechazada" } : z)) })),
    aprobarOrdenTaller(vehiculoId: string, motivo: string) {
      const v = t.vehiculos.find((y) => y.id === vehiculoId)!;
      const o: OrdenTaller = { id: `ot${Date.now()}`, vehiculoId, motivo, ts: Date.now() };
      setT((y) => conAvisos({ ...y, ordenes: [o, ...y.ordenes] }, [aviso("flota", `Orden de taller aprobada para ${v.nombre} ${v.placa}: ${motivo}.`)]));
    },
    registrarIndumentaria(empleadoId: string, items: string[], foto: string) {
      const r: RegistroIndumentaria = { empleadoId, items, foto, ts: Date.now() };
      const faltan = EQUIPO_OBLIGATORIO.filter((x) => !items.includes(x));
      setT((y) => conAvisos({ ...y, indumentaria: [...y.indumentaria.filter((x) => x.empleadoId !== empleadoId), r] }, faltan.length ? [aviso("aviso", `${nombreDe(empleadoId)} registró su indumentaria incompleta, falta: ${faltan.join(", ").toLowerCase()}.`)] : []));
    },
    registrarCierre(proyectoId: string, empleadoId: string, firmante: string) {
      const c: CierreObra = { id: `ci${Date.now()}`, proyectoId, empleadoId, firmante, ts: Date.now() };
      setT((y) => conAvisos({ ...y, cierres: [...y.cierres.filter((x) => x.proyectoId !== proyectoId), c] }, [aviso("aviso", `${nombreDe(empleadoId)} cerró ${buscarProyecto(proyectoId).codigo} con chequeo de seguridad firmado por ${firmante}.`)]));
    },
    registrarConsulta(cliente: string, contacto: string, detalle: string, estimado: number) {
      const c: ConsultaCliente = { id: `cl${Date.now()}`, cliente, contacto, detalle, estimado, ts: Date.now(), estado: "Sin atender" };
      setT((y) => conAvisos({ ...y, consultas: [c, ...y.consultas] }, [aviso("aviso", `Cliente nuevo pide cotización: ${cliente}, ${detalle}.`)]));
    },
    atenderConsulta: (id: string) => setT((y) => ({ ...y, consultas: y.consultas.map((c) => (c.id === id ? { ...c, estado: "Atendida" } : c)) })),
    reasignarProyecto(empleadoId: string, proyectoId: string) {
      const p = buscarProyecto(proyectoId);
      setT((y) => conAvisos({
        ...y,
        empleados: y.empleados.map((e) => (e.id === empleadoId ? { ...e, proyectoId } : e)),
        marcajes: y.marcajes.map((m) => (m.empleadoId === empleadoId && !m.salida ? { ...m, proyectoId, lat: p.lat + 0.00006, lon: p.lon - 0.00006 } : m)),
        notificaciones: [paraEmpleado(empleadoId, `Fue reasignado a ${p.codigo}, ${p.cliente}, ${p.direccion}.`), ...y.notificaciones],
      }, [aviso("aviso", `${nombreDe(empleadoId)} reasignado a ${p.codigo} por ${autor}.`)]));
    },
    cambiarRuta(empleadoId: string, indice: number) {
      const l = LUGARES_TRANSITO[indice];
      setT((y) => ({ ...y, empleados: y.empleados.map((e) => (e.id === empleadoId ? { ...e, ubicacion: { ...e.ubicacion, estado: "transito", lat: l.lat, lon: l.lon, direccion: l.direccion, trafico: l.trafico } } : e)), notificaciones: [paraEmpleado(empleadoId, `Nueva ruta indicada por la oficina: ${l.direccion}.`), ...y.notificaciones] }));
    },
    agregarNota(empleadoId: string, texto: string) {
      const n: NotaBitacora = { id: `bt${Date.now()}`, empleadoId, texto, autor, ts: Date.now() };
      setT((y) => ({ ...y, bitacora: [...y.bitacora, n] }));
    },
    quitarNota: (id: string) => setT((y) => ({ ...y, bitacora: y.bitacora.filter((n) => n.id !== id) })),
    gestionarAlerta(clave: string, estado: "resuelta" | "escalada", descripcion: string) {
      const g: GestionAlerta = { estado, autor, ts: Date.now() };
      setT((y) => conAvisos({ ...y, gestion: { ...y.gestion, [clave]: g } }, estado === "escalada" ? [aviso("aviso", `${autor} escaló una alerta a mayor prioridad: ${descripcion}.`)] : []));
    },
    registrarViatico(empleadoId: string, concepto: ConceptoViatico, destino: string, monto: number, tipo: Viatico["tipo"]) {
      const v: Viatico = { id: `vi${Date.now()}`, empleadoId, concepto, destino, monto, tipo, estado: "Pendiente", ts: Date.now() };
      setT((y) => ({ ...y, viaticos: [v, ...y.viaticos] }));
    },
    liquidarViatico: (id: string) => setT((y) => ({ ...y, viaticos: y.viaticos.map((v) => (v.id === id ? { ...v, estado: "Liquidado" } : v)) })),
    registrarPrestamo(empleadoId: string, motivo: string, monto: number, cuota: number) {
      const p: Prestamo = { id: `pr${Date.now()}`, empleadoId, motivo, monto, saldo: monto, cuota, ts: Date.now() };
      setT((y) => ({ ...y, prestamos: [p, ...y.prestamos] }));
    },
    editarPrestamo: (id: string, cambios: Partial<Prestamo>) => setT((y) => ({ ...y, prestamos: y.prestamos.map((p) => (p.id === id ? { ...p, ...cambios } : p)) })),
    abonarPrestamo: (id: string, monto: number) => setT((y) => ({ ...y, prestamos: y.prestamos.map((p) => (p.id === id ? { ...p, saldo: Math.max(0, p.saldo - monto) } : p)) })),
    registrarPendiente(empleadoId: string, concepto: string, monto: number) {
      const p: PagoPendiente = { id: `pp${Date.now()}`, empleadoId, concepto, monto, ts: Date.now(), pagado: false };
      setT((y) => ({ ...y, pendientes: [p, ...y.pendientes] }));
    },
    pagarPendiente: (id: string) => setT((y) => ({ ...y, pendientes: y.pendientes.map((p) => (p.id === id ? { ...p, pagado: true } : p)) })),
    editarCatalogo: (id: string, costo: number) => setT((y) => ({ ...y, catalogo: { ...y.catalogo, [id]: Math.max(0, costo) } })),
    editarProveedor: (id: string, cambios: Partial<Proveedor>) => setT((y) => ({ ...y, proveedores: y.proveedores.map((p) => (p.id === id ? { ...p, ...cambios } : p)) })),
    editarServicio: (vehiculoId: string, servicioId: string, cambios: Partial<ServicioVehiculo>) => setT(editarVehiculo(vehiculoId, (v) => ({ ...v, historial: v.historial.map((s) => (s.id === servicioId ? { ...s, ...cambios } : s)) }))),
    editarCarga: (vehiculoId: string, cargaId: string, cambios: Partial<CargaCombustible>) => setT(editarVehiculo(vehiculoId, (v) => ({ ...v, cargas: v.cargas.map((c) => (c.id === cargaId ? { ...c, ...cambios } : c)) }))),
    editarVehiculoCampos: (id: string, cambios: Partial<VehiculoAsignado>) => setT(editarVehiculo(id, (v) => ({ ...v, ...cambios }))),
    editarIncidente: (id: string, cambios: Partial<Incidente>) => setT((y) => ({ ...y, incidentes: y.incidentes.map((i) => (i.id === id ? { ...i, ...cambios } : i)) })),
    ajustarStock: (materialId: string, lugar: string, cantidad: number) => setT((y) => ({ ...y, inventario: y.inventario.map((m) => (m.id === materialId ? { ...m, ubicaciones: m.ubicaciones.map((u) => (u.lugar === lugar ? { ...u, cantidad: Math.max(0, cantidad) } : u)) } : m)) })),
    editarMaterial: (id: string, cambios: Partial<Material>) => setT((y) => ({ ...y, inventario: y.inventario.map((m) => (m.id === id ? { ...m, ...cambios } : m)) })),
    moverMaterial(materialId: string, desde: string, hacia: string, cantidad: number) {
      const m = t.inventario.find((y) => y.id === materialId)!;
      const origen = m.ubicaciones.find((u) => u.lugar === desde)?.cantidad ?? 0;
      const mueve = Math.min(cantidad, origen);
      if (mueve < 1 || desde === hacia) return 0;
      setT((x) => ({
        ...x,
        inventario: x.inventario.map((y) => {
          if (y.id !== materialId) return y;
          const restado = y.ubicaciones.map((u) => (u.lugar === desde ? { ...u, cantidad: u.cantidad - mueve } : u));
          return { ...y, ubicaciones: sumarEn({ ...y, ubicaciones: restado }, hacia, mueve).filter((u) => u.cantidad > 0 || u.lugar === BODEGA) };
        }),
      }));
      return mueve;
    },
    ingresarCompra: (id: string, cantidad: number) => setT((x) => ({ ...x, inventario: x.inventario.map((m) => (m.id === id ? { ...m, ubicaciones: sumarEn(m, BODEGA, cantidad) } : m)) })),
    aplicarMovimiento(empleadoId: string, tipo: TipoMovimiento, monto: number, motivo: string, horas?: number) {
      const e = t.empleados.find((y) => y.id === empleadoId)!;
      const valor = tipo === "extra" ? Math.round((horas ?? 0) * (e.salario / 240) * 1.5 * 100) / 100 : monto;
      const mv: MovimientoNomina = { id: `mv${Date.now()}`, empleadoId, tipo, monto: valor, motivo, ts: Date.now(), autor, horas };
      setT((x) => ({ ...x, movimientos: [mv, ...x.movimientos] }));
    },
    enviarAlerta(empleadoId: string, texto: string) {
      const n: NotificacionDirecta = { id: `n${Date.now()}`, destino: "empleado", empleadoId, tipo: "aviso", texto, ts: Date.now(), leida: false };
      setT((x) => ({ ...x, notificaciones: [n, ...x.notificaciones] }));
    },
    confirmarAlerta(id: string) {
      const n = t.notificaciones.find((y) => y.id === id);
      if (!n) return;
      setT((x) => conAvisos({ ...x, notificaciones: x.notificaciones.map((y) => (y.id === id ? { ...y, leida: true } : y)) }, [aviso("aviso", `${nombreDe(n.empleadoId!)} confirmó enterado: ${n.texto}`)]));
    },
    agregarEmpleado(datos: Omit<Empleado, "id" | "activo" | "ingreso" | "pin" | "dispositivo" | "gps" | "igssActivo" | "igssPct" | "ubicacion" | "isrActivo">) {
      const nuevo: Empleado = { ...datos, pin: String(1000 + Math.floor(Math.random() * 9000)), dispositivo: "Sin vincular", gps: true, igssActivo: true, igssPct: IGSS_LABORAL, isrActivo: true, ubicacion: ubicacionInicial(4), id: `e${Date.now()}`, activo: true, ingreso: hoyIso() };
      setT((x) => ({ ...x, empleados: [...x.empleados, nuevo] }));
    },
    editarEmpleado: (id: string, cambios: Partial<Empleado>) => setT((x) => ({ ...x, empleados: x.empleados.map((e) => (e.id === id ? { ...e, ...cambios } : e)) })),
    cambiarActivo: (id: string, activo: boolean) => setT((x) => ({ ...x, empleados: x.empleados.map((e) => (e.id === id ? { ...e, activo } : e)) })),
    cambiarPermiso: (clave: ClavePermiso, valor: boolean) => setT((x) => ({ ...x, permisosSupervisor: { ...x.permisosSupervisor, [clave]: valor } })),
    simularFraude(atacanteId: string, victimaId: string) {
      const atacante = t.empleados.find((e) => e.id === atacanteId)!;
      const ts = Date.now();
      setT((x) => conAvisos({ ...x, empleados: x.empleados.map((e) => (e.id === victimaId ? { ...e, intentoBloqueado: ts } : e)) }, [aviso("fraude", `Alerta: Intento de marcaje para ${nombreDe(victimaId)} desde dispositivo no autorizado (${atacante.dispositivo}).`)]));
    },
    cambiarGps(id: string, activo: boolean) {
      setT((x) => conAvisos({ ...x, empleados: x.empleados.map((e) => (e.id === id ? { ...e, gps: activo } : e)) }, [aviso(activo ? "aviso" : "gps", activo ? `${nombreDe(id)} reactivó su ubicación GPS.` : `Alerta: ${nombreDe(id)} desactivó su ubicación GPS.`)]));
    },
    editarVehiculoDatos: (id: string, km: number, combustible: number) => setT(editarVehiculo(id, (v) => ({ ...v, km: Math.max(0, km), combustible: Math.min(100, Math.max(0, combustible)) }))),
    asignarPiloto: (vehiculoId: string, empleadoId: string) =>
      setT((x) => ({ ...x, empleados: x.empleados.map((e) => (e.id === empleadoId ? { ...e, vehiculoId } : e.vehiculoId === vehiculoId ? { ...e, vehiculoId: undefined } : e)) })),
    registrarMantenimiento(id: string, tipo: TipoServicio, descripcion: string, taller: string, costo: number, kmActual: number) {
      const s: ServicioVehiculo = { id: `s${Date.now()}`, tipo, descripcion, taller, costo, ts: Date.now(), km: kmActual };
      setT(editarVehiculo(id, (v) => ({ ...v, km: Math.max(v.km, kmActual), historial: [s, ...v.historial], ultimoMantenimiento: s.ts, proximo: tipo === "Cambio de aceite" || tipo === "Servicio general" ? Math.max(v.km, kmActual) + v.intervalo : v.proximo })));
    },
    cargarCombustible(id: string, gasolinera: string, galones: number, monto: number, odometro: number) {
      const c: CargaCombustible = { id: `c${Date.now()}`, gasolinera, galones, monto, odometro, ts: Date.now() };
      setT(editarVehiculo(id, (v) => ({ ...v, km: Math.max(v.km, odometro), combustible: Math.min(100, v.combustible + Math.round(galones * 3)), cargas: [c, ...v.cargas] })));
    },
    reportarIncidente(vehiculoId: string, tipo: TipoIncidente, descripcion: string, responsable: string, estado: EstadoIncidente) {
      const i: Incidente = { id: `i${Date.now()}`, vehiculoId, tipo, descripcion, responsable, estado, ts: Date.now() };
      setT((x) => ({ ...x, incidentes: [i, ...x.incidentes] }));
    },
    cambiarEstadoIncidente: (id: string, estado: EstadoIncidente) => setT((x) => ({ ...x, incidentes: x.incidentes.map((i) => (i.id === id ? { ...i, estado } : i)) })),
    marcarLeida: (id: string) => setT((x) => ({ ...x, notificaciones: x.notificaciones.map((n) => (n.id === id ? { ...n, leida: true } : n)) })),
    marcarTodasAdmin: () => setT((x) => ({ ...x, notificaciones: x.notificaciones.map((n) => (n.destino === "admin" ? { ...n, leida: true } : n)) })),
    restablecer: () => setT(semillas()),
  };
}

export type Almacen = ReturnType<typeof useClimatec>;

export const ubicacionVehiculo = (a: { activos: Empleado[]; marcajeDe: (id: string) => MarcajeTiempo | undefined }, v: VehiculoAsignado) => {
  const piloto = a.activos.find((e) => e.vehiculoId === v.id);
  if (!piloto) return { texto: "En bodega central, Zona 12 · Motor apagado", lat: BODEGA_CENTRAL.lat, lon: BODEGA_CENTRAL.lon, piloto: undefined };
  const p = posicionEmpleado(piloto, a.marcajeDe(piloto.id));
  const texto = p.estado === "sitio" ? `En sitio: ${p.direccion.split(",")[0]} · Motor apagado` : p.estado === "parada" ? `Parada: ${piloto.ubicacion.paradaLugar} · Motor apagado` : `En ruta: ${p.direccion.split(",")[0]} · ${p.velocidad} km/h`;
  return { texto, lat: p.lat, lon: p.lon, piloto };
};

export const avanceObra = (tareas: TareaObra[], proyectoId: string, tipo: TipoChecklist = "instalacion") => {
  const propias = tareas.filter((x) => x.proyectoId === proyectoId && x.tipo === tipo);
  const hechas = propias.filter((x) => x.hechaTs).length;
  return { propias, hechas, total: propias.length, porcentaje: propias.length ? Math.round((hechas / propias.length) * 100) : 0 };
};
