import { useState } from "react";
import { MessageCircle, Send, Wrench } from "lucide-react";
import { km, q } from "./modelos";
import { avanceServicio, diasParaServicio, estadoVehiculo, gastoCombustible, restantes, type Almacen } from "./store";
import { Barra, Dialogo, Sello } from "./Comunes";

export default function Flota({ a }: { a: Almacen }) {
  const [id, setId] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const v = a.vehiculos.find((x) => x.id === id);
  const mensaje = v && `Hola, soy del equipo de Climatec. Necesitamos revisión del ${v.nombre} placa ${v.placa}, con ${km(v.km)}. Servicio requerido: ${v.falla ?? v.servicioPendiente}. ¿Para cuándo nos dan cita?`;

  return (
    <section className="cl-tarjeta">
      <div className="cl-titulo"><h2 className="cl-h2">Flota de la empresa</h2><span className="text-xs">{a.resumen.alertasFlota} con alerta</span></div>
      <div className="overflow-x-auto">
        <table className="cl-tabla">
          <thead><tr><th>Vehículo</th><th>Piloto</th><th className="cl-num">Km actual</th><th>Próximo servicio</th><th>Combustible del mes</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {a.vehiculos.map((x) => {
              const e = estadoVehiculo(x);
              const piloto = a.colaboradores.find((c) => c.vehiculoId === x.id);
              return (
                <tr key={x.id}>
                  <td className="font-semibold">{x.nombre}<span className="cl-sub">{x.placa}</span></td>
                  <td>{piloto?.nombre}</td>
                  <td className="cl-num">{km(x.km)}</td>
                  <td className="min-w-48">
                    <Barra valor={avanceServicio(x)} tono={e === "Operativo" ? "verde" : "ambar"} />
                    <span className="cl-sub">{km(x.proximo)}, {e === "En taller" ? "en reparación" : `${restantes(x) > 0 ? `faltan ${km(restantes(x))}` : "vencido"}, aprox. ${diasParaServicio(x)} días`}</span>
                  </td>
                  <td>{q(x.combustibleMes)}<span className="cl-sub">Proyección 30 días {q(gastoCombustible(x))}</span></td>
                  <td><Sello tono={e === "Operativo" ? "verde" : "ambar"}>{e}</Sello>{x.falla && <span className="cl-sub">{x.falla}</span>}</td>
                  <td>
                    <div className="cl-acciones">
                      {e === "Operativo" && <button type="button" onClick={() => a.enviarATaller(x.id)} className="cl-boton cl-boton-linea cl-boton-chico"><Wrench size={14} strokeWidth={1.5} aria-hidden /> Enviar a taller</button>}
                      {e !== "Operativo" && <button type="button" onClick={() => a.registrarServicio(x.id)} className="cl-boton cl-boton-verde cl-boton-chico"><Wrench size={14} strokeWidth={1.5} aria-hidden /> Registrar servicio realizado</button>}
                      <button type="button" onClick={() => { setEnviado(false); setId(x.id); }} className="cl-boton cl-boton-linea cl-boton-chico"><MessageCircle size={14} strokeWidth={1.5} aria-hidden /> WhatsApp Mecánico</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Dialogo abierto={!!v} alCerrar={() => setId(null)} titulo="WhatsApp Mecánico">
        {v && (
          <div className="grid gap-4 p-5">
            <div><h2 className="cl-h2">WhatsApp Mecánico</h2><p className="text-xs">+502 0000-0000, Taller Aliado Demo</p></div>
            <p className="cl-mensaje">{mensaje}</p>
            {enviado && <p className="cl-aviso" role="status">Orden enviada a Taller Aliado Demo.</p>}
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={enviado} onClick={() => setEnviado(true)} className="cl-boton cl-boton-verde"><Send size={16} strokeWidth={1.5} aria-hidden /> Simular envío de orden</button>
              <button type="button" onClick={() => setId(null)} className="cl-boton cl-boton-linea">Cerrar</button>
            </div>
          </div>
        )}
      </Dialogo>
    </section>
  );
}
