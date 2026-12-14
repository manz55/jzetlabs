import { JORNADA_HORAS, hoyIso, hora } from "./modelos";
import { buscarProyecto, horasDe, type Almacen } from "./store";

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
