import { buscarPunto, hora, hoyIso } from "./datos";
import { diasParaServicio, estadoVehiculo, restantes, type Controles } from "./estado";

const celda = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
const fila = (...v: (string | number)[]) => v.map(celda).join(",");

export function descargarReporte(b: Controles) {
  const lineas = [
    fila("ControlOp, reporte ejecutivo", hoyIso()),
    "",
    fila("ASISTENCIA"),
    fila("Colaborador", "Cargo", "Punto asignado", "Entrada", "Estado GPS", "Tardanza"),
    ...b.colaboradores.map((c) => fila(c.nombre, c.cargo, buscarPunto(c.puntoId).nombre, c.entrada ? hora(c.entrada) : "", c.entrada ? "En sitio (GPS verificado)" : "En ruta / Fuera de geocerca", c.tarde ? "Sí" : "No")),
    "",
    fila("VEHICULOS"),
    fila("Vehículo", "Placa", "Piloto hoy", "Kilometraje actual", "Próximo servicio", "Km restantes", "Estado", "Días para servicio"),
    ...b.vehiculos.map((v) => fila(v.nombre, v.placa, b.colaboradores.find((c) => c.id === v.pilotoId)?.nombre ?? "", v.km, v.proximo, restantes(v), estadoVehiculo(v), diasParaServicio(v))),
    "",
    fila("BONOS Y DESCUENTOS (Q)"),
    fila("Colaborador", "Evidencias", "Bono puntualidad", "Bono ruta", "Bono evidencias", "Descuento", "Neto"),
    ...b.personas.map((p) => fila(p.c.nombre, p.propias, p.puntualidad, p.ruta, p.porEvidencia, -p.descuento, p.neto)),
    "",
    fila("RESUMEN"),
    fila("Nómina base", b.resumen.nomina),
    fila("Bonos", b.resumen.bonos),
    fila("Descuentos", -b.resumen.descuentos),
    fila("Proyección cierre de mes", b.resumen.proyeccion),
  ];
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob(["﻿" + lineas.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  enlace.download = `controlop-reporte-${hoyIso()}.csv`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
