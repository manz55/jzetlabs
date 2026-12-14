import { buscarProyecto, estadoVehiculo, restantes, type Almacen } from "./store";
import { fechaDe, hora, hoyIso } from "./modelos";
import { calcularBono } from "./store";

const celda = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
const fila = (...v: (string | number)[]) => v.map(celda).join(",");

export function descargarReporte(a: Almacen) {
  const lineas = [
    fila("Climatec, reporte ejecutivo", hoyIso()),
    "",
    fila("RESUMEN (Q)"),
    fila("Proyección cierre de mes", a.resumen.proyeccion),
    fila("Cotizaciones activas", a.resumen.montoActivas),
    fila("Costo de flota y taller a 30 días", a.resumen.costoFlota),
    "",
    fila("COTIZACIONES"),
    fila("Código", "Cliente", "Proyecto", "Monto (Q)", "Estado"),
    ...a.cotizaciones.map((c) => fila(c.codigo, c.cliente, c.proyecto, c.monto, c.estado)),
    "",
    fila("PROVEEDORES"),
    fila("Proveedor", "Material", "Fecha comprometida", "Estado"),
    ...a.proveedores.map((p) => fila(p.proveedor, p.material, fechaDe(p.fecha), p.estado)),
    "",
    fila("VEHICULOS"),
    fila("Vehículo", "Placa", "Piloto", "Km actual", "Próximo servicio", "Km restantes", "Estado"),
    ...a.vehiculos.map((v) => fila(v.nombre, v.placa, a.colaboradores.find((c) => c.id === v.pilotoId)?.nombre ?? "", v.km, v.proximo, restantes(v), estadoVehiculo(v))),
    "",
    fila("PERSONAL EN CAMPO"),
    fila("Colaborador", "Proyecto", "Entrada", "Estado GPS", "Bono o descuento (Q)"),
    ...a.colaboradores.map((c) => fila(c.nombre, buscarProyecto(c.proyectoId).nombre, c.entrada ? hora(c.entrada) : "", c.entrada ? "En sitio" : "En ruta", calcularBono(c, a.evidencias).neto)),
  ];
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob(["﻿" + lineas.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  enlace.download = `climatec-reporte-${hoyIso()}.csv`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
