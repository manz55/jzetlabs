import { useState } from "react";
import { Barra, Dialogo, Sello } from "./Comunes";
import { km, momentoDe } from "./modelos";
import { avanceServicio, diasParaServicio, estadoVehiculo, restantes, type Almacen } from "./store";
import type { VehiculoTaller } from "./modelos";

const TONO = { Operativo: "verde", "Próximo a servicio": "ambar", "En taller": "acero" } as const;
const NUMERO_TALLER = "+502 0000-0000";
const NOMBRE_TALLER = "Taller Aliado Demo";

const proyeccion = (v: VehiculoTaller) => {
  if (v.enTaller) return "En reparación en taller";
  const falta = restantes(v);
  if (falta <= 0) return `Vencido por ${km(-falta)}`;
  const dias = diasParaServicio(v);
  return `${dias === 0 ? "Hoy" : dias === 1 ? "En 1 día" : `En ${dias} días`}, a ${v.ritmo} km/día`;
};

export default function Taller({ a }: { a: Almacen }) {
  const [ordenId, setOrdenId] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const orden = a.vehiculos.find((v) => v.id === ordenId);
  const pilotoDe = (v: VehiculoTaller) => a.colaboradores.find((c) => c.id === v.pilotoId)?.nombre ?? "";

  const mensaje = (v: VehiculoTaller) =>
    `Hola, ${NOMBRE_TALLER}. Orden de servicio de Climatec.\nVehículo: ${v.nombre}\nPlaca: ${v.placa}\nKilometraje: ${km(v.km)}\nServicio o falla: ${v.servicioPendiente}\nPiloto: ${pilotoDe(v)}\n¿Para qué fecha nos pueden recibir la unidad?`;

  const enviar = () => {
    if (!orden) return;
    a.enviarATaller(orden.id);
    setAviso(`Orden simulada enviada a ${NOMBRE_TALLER}: ${orden.nombre} ${orden.placa} pasó a En taller.`);
    setOrdenId(null);
  };

  return (
    <section className="cl-tarjeta min-w-0">
      <div className="cl-titulo">
        <h2 className="cl-h2">Taller y control de vehículos</h2>
        <p className="text-xs">{a.resumen.enTaller} en taller, {a.resumen.proximos} próximo a servicio</p>
      </div>
      {aviso && <p className="cl-aviso m-4 mb-0" role="status">{aviso}</p>}
      <div className="overflow-x-auto">
        <table className="cl-tabla">
          <thead>
            <tr><th>Vehículo</th><th>Piloto asignado</th><th className="cl-num">Km actual</th><th className="cl-num">Próximo servicio</th><th style={{ minWidth: "10rem" }}>Avance del ciclo</th><th>Estado</th><th>Proyección</th><th /></tr>
          </thead>
          <tbody>
            {a.vehiculos.map((v) => {
              const estado = estadoVehiculo(v);
              return (
                <tr key={v.id}>
                  <td><b>{v.nombre}</b><span className="cl-sub">Placa {v.placa}</span></td>
                  <td>{pilotoDe(v)}</td>
                  <td className="cl-num">{km(v.km)}</td>
                  <td className="cl-num">{km(v.proximo)}</td>
                  <td>
                    <Barra valor={avanceServicio(v)} tono={estado === "Operativo" ? "verde" : estado === "Próximo a servicio" ? "ambar" : "acero"} />
                    <span className="cl-sub">{restantes(v) > 0 ? `Faltan ${km(restantes(v))}` : "Pasó el kilometraje"}{v.ultimoServicio ? `, último servicio ${momentoDe(v.ultimoServicio)}` : ""}</span>
                  </td>
                  <td><Sello tono={TONO[estado]}>{estado}</Sello></td>
                  <td>{proyeccion(v)}</td>
                  <td>
                    <div className="cl-acciones">
                      <button type="button" onClick={() => a.registrarServicio(v.id)} className="cl-boton cl-boton-linea cl-boton-chico">Registrar servicio</button>
                      <button type="button" onClick={() => setOrdenId(v.id)} className="cl-boton cl-boton-verde cl-boton-chico">WhatsApp Mecánico</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Dialogo abierto={!!orden} alCerrar={() => setOrdenId(null)} titulo="Vista previa de mensaje">
        {orden && (
          <div className="grid gap-4 p-5">
            <div>
              <h3 className="cl-h2">Vista previa del mensaje</h3>
              <p className="text-xs">Para: {NOMBRE_TALLER}, {NUMERO_TALLER}. Es una simulación: no sale ningún mensaje real.</p>
            </div>
            <p className="cl-mensaje">{mensaje(orden)}</p>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setOrdenId(null)} className="cl-boton cl-boton-linea">Cancelar</button>
              <button type="button" onClick={enviar} className="cl-boton cl-boton-verde">Simular envío de orden</button>
            </div>
          </div>
        )}
      </Dialogo>
    </section>
  );
}
