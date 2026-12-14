import { hoyIso, hora } from "./modelos";
import type { Almacen } from "./store";

const celda = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export function exportarReporte(a: Almacen) {
  const filas = [
    ["Colaborador", "Cargo", "Proyecto", "Entrada", "Origen", "Salario base", "Bonos", "Horas extra", "Pago horas extra", "Descuentos", "Total proyectado"],
    ...a.pagos.map((p) => [
      p.c.nombre, p.c.cargo, p.c.proyectoId.replace("p", "PRJ-0"), p.marcaje ? hora(p.marcaje.entrada) : "Sin marcaje", p.marcaje?.origen ?? "",
      p.c.salario, p.bonos, p.horasExtra, p.extras, p.descuento, p.total,
    ]),
  ];
  const csv = "﻿" + filas.map((f) => f.map(celda).join(",")).join("\r\n");
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  enlace.download = `climatec-reporte-${hoyIso()}.csv`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
