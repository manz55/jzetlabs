import { INCENTIVO_LEY, JORNADA_HORAS, hoyIso, hora, stockTotal } from "./modelos";
import { buscarProyecto, estadoVehiculo, horasDe, proyeccionEmpleado, type Almacen } from "./store";

const celda = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export function exportarPlanilla(a: Almacen) {
  const filas = [
    ["Empleado", "DPI", "Puesto", "Proyecto", "Entrada", "Salida", "Horas regulares", "Horas extra", "Salario base", "Bonos automáticos", "Bonos manuales", "Descuentos", "Total neto"],
    ...a.pagos.map((p) => {
      const h = p.marcaje ? horasDe(p.marcaje, a.ahora) : 0;
      return [
        p.e.nombre, p.e.dpi, p.e.puesto, buscarProyecto(p.e.proyectoId).codigo,
        p.marcaje ? hora(p.marcaje.entrada) : "Sin marcar", p.marcaje?.salida ? hora(p.marcaje.salida) : "",
        Math.min(JORNADA_HORAS, h).toFixed(2), Math.max(0, h - 8).toFixed(2),
        p.e.salario, p.bonosAuto, p.bonosManuales, p.descuentos, p.total,
      ];
    }),
  ];
  const csv = "﻿" + filas.map((f) => f.map(celda).join(",")).join("\r\n");
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  enlace.download = `climatec-planilla-${hoyIso()}.csv`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

const descargar = (filas: (string | number)[][], nombre: string) => {
  const csv = "﻿" + filas.map((f) => f.map(celda).join(",")).join("\r\n");
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  enlace.download = `${nombre}-${hoyIso()}.csv`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
};

export function descargarInforme(cual: "flota" | "materiales", a: Almacen) {
  if (cual === "flota") {
    descargar(
      [
        ["Vehículo", "Placa", "Estado", "Km hoy", "Odómetro", "Gasolina acumulada Q", "Mantenimiento Q", "Incidentes"],
        ...a.vehiculos.map((v) => [v.nombre, v.placa, estadoVehiculo(a.incidentes, v), v.km - v.kmSalida, v.km, v.cargas.reduce((s, c) => s + c.monto, 0), v.historial.reduce((s, x) => s + x.costo, 0), a.incidentes.filter((i) => i.vehiculoId === v.id).length]),
      ],
      "climatec-informe-flota",
    );
    return;
  }
  descargar(
    [
      ["Material", "Stock total", "Unidad", "Ubicación", "Cantidad en ubicación"],
      ...a.inventario.flatMap((m) => m.ubicaciones.map((u) => [m.nombre, stockTotal(m), m.unidad, u.lugar, u.cantidad])),
    ],
    "climatec-informe-materiales",
  );
}

export function exportarProyecciones(a: Almacen) {
  descargar(
    [
      ["Colaborador", "Salario base", "Incentivo Decreto 37-2001", "IGSS patronal 12.67%", "Provisión Bono 14", "Provisión Aguinaldo", "Costo 1 mes", "Costo 3 meses", "Costo 1 año"],
      ...a.activos.map((e) => {
        const r = proyeccionEmpleado(e);
        return [e.nombre, e.salario, INCENTIVO_LEY, r.igssPatronal, r.bono14, r.aguinaldo, r.mensual, r.trimestre, r.anual];
      }),
    ],
    "climatec-proyecciones-planilla",
  );
}
