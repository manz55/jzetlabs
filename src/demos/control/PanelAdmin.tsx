import { useState } from "react";
import { BellRing, FileDown, MapPin, RotateCcw, Wrench } from "lucide-react";
import { TARIFA_HORA_FACTURABLE, TECNICOS, TOLERANCIA_MINUTOS, sitioDe, usuarioDe } from "./catalogo";
import type { Control } from "./almacen";
import { AlertasAdmin } from "./AlertasAdmin";
import { Asistencia } from "./Asistencia";
import { EnVivo } from "./EnVivo";
import { DialogoServicio, Flota } from "./Flota";
import { TEMA_PANEL } from "./tema";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { alertasAbiertas, duracion, estadoServicio, fechaCorta, fechaHora, horaCorta, jornadasDeHoy, llegoTarde, minutosTarde, tiempoFacturable, tiempoTrabajado } from "./reglas";

type Modulo = "envivo" | "asistencia" | "flota" | "alertas";

const comillas = (texto: string) => `"${texto.replace(/"/g, '""')}"`;

function descargarAsistencia(control: Control) {
  const { estado, ahora } = control;
  const encabezado = ["Fecha", "Técnico", "Puesto", "Entrada", "Salida", "Trabajado", "Facturable", "Sitio", "Vehículo", "Km recorridos", "Llegada", "Ubicación de entrada"];
  const filas = [...estado.jornadas]
    .sort((a, b) => b.entrada.en - a.entrada.en)
    .map((j) => {
      const u = usuarioDe(j.usuarioId);
      const v = estado.vehiculos.find((x) => x.id === j.vehiculoId);
      return [
        fechaCorta(j.entrada.en),
        u.nombre,
        u.puesto,
        horaCorta(j.entrada.en),
        j.salida ? horaCorta(j.salida.en) : "Sin salida",
        duracion(tiempoTrabajado(j, ahora)),
        duracion(tiempoFacturable(j, ahora)),
        sitioDe(j.sitioId).nombre,
        v?.placa ?? "",
        j.kmInicio !== null && j.kmFin !== null ? String(j.kmFin - j.kmInicio) : "",
        llegoTarde(j) ? `Tarde ${minutosTarde(j)} min` : "Puntual",
        j.entrada.sinGps ? "Sin ubicación" : j.entrada.enZona ? "En zona" : "Fuera de zona",
      ];
    });
  const csv = [encabezado, ...filas].map((f) => f.map(comillas).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `asistencia-${fechaCorta(ahora).replaceAll("/", "-")}.csv`;
  enlace.click();
  URL.revokeObjectURL(url);
}

export function PanelAdmin({ control, administradorId }: { control: Control; administradorId: string }) {
  const { estado, ahora } = control;
  const administrador = usuarioDe(administradorId);
  const [modulo, setModulo] = useState<Modulo>("envivo");
  const [filtroAlertas, setFiltroAlertas] = useState<"abiertas" | "atendidas" | "todas">("abiertas");
  const [servicioDe, setServicioDe] = useState<string | null>(null);

  const hoy = jornadasDeHoy(estado, ahora);
  const enTurno = hoy.filter((j) => !j.salida).length;
  const abiertas = alertasAbiertas(estado, ahora);
  const criticas = abiertas.filter((a) => a.critica).length;
  const tarde = hoy.filter(llegoTarde).length;
  const trabajado = hoy.reduce((s, j) => s + tiempoTrabajado(j, ahora), 0);
  const facturable = hoy.reduce((s, j) => s + tiempoFacturable(j, ahora), 0);
  const pendientesServicio = estado.vehiculos.filter((v) => !v.enTaller && estadoServicio(v, ahora).nivel !== "aldia");

  const ir = (m: Modulo) => {
    setModulo(m);
    mostrarModulos();
  };

  return (
    <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-500">{fechaHora(ahora)}</p>
          <h1 className="text-[1.7rem] font-extrabold leading-tight">Panel de operaciones</h1>
          <p className="text-[0.9rem] text-slate-600">
            {administrador.nombre}, {administrador.puesto}
          </p>
        </div>
        <button type="button" onClick={control.restablecer} className="rn-boton rn-borde !min-h-10">
          <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
          Restablecer datos
        </button>
      </div>

      <Kpis
        tema={TEMA_PANEL}
        items={[
          { etiqueta: "En turno ahora", valor: `${enTurno} de ${TECNICOS.length}`, nota: `${TECNICOS.length - hoy.length} sin marcar entrada` },
          { etiqueta: "Llegadas tarde hoy", valor: tarde, nota: `Tolerancia de ${TOLERANCIA_MINUTOS} minutos` },
          { etiqueta: "Horas trabajadas hoy", valor: duracion(trabajado), nota: `Facturables ${duracion(facturable)}, Q${TARIFA_HORA_FACTURABLE} por hora` },
          { etiqueta: "Alertas abiertas", valor: abiertas.length, nota: `${criticas} críticas` },
        ]}
      />

      <Atajos
        tema={TEMA_PANEL}
        items={[
          { texto: "Ver técnicos en el mapa", Icono: MapPin, alTocar: () => ir("envivo") },
          { texto: "Atender alertas", Icono: BellRing, alTocar: () => (setFiltroAlertas("abiertas"), ir("alertas")) },
          { texto: "Registrar servicio de vehículo", Icono: Wrench, alTocar: () => setServicioDe((pendientesServicio[0] ?? estado.vehiculos[0]).id) },
          { texto: "Descargar asistencia", Icono: FileDown, alTocar: () => descargarAsistencia(control) },
        ]}
      />

      <Modulos
        tema={TEMA_PANEL}
        actual={modulo}
        alCambiar={setModulo}
        items={[
          { id: "envivo", nombre: "Personal en vivo", cuenta: enTurno },
          { id: "asistencia", nombre: "Asistencia" },
          { id: "flota", nombre: "Flota y mantenimiento", cuenta: pendientesServicio.length },
          { id: "alertas", nombre: "Alertas", cuenta: abiertas.length },
        ]}
      />

      {modulo === "envivo" && <EnVivo control={control} />}
      {modulo === "asistencia" && <Asistencia control={control} />}
      {modulo === "flota" && <Flota control={control} alServicio={setServicioDe} />}
      {modulo === "alertas" && <AlertasAdmin key={filtroAlertas} control={control} administrador={administrador.nombre} filtroInicial={filtroAlertas} />}

      {servicioDe && <DialogoServicio control={control} vehiculoId={servicioDe} alCerrar={() => setServicioDe(null)} />}
    </div>
  );
}
