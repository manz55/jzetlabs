import { Wrench } from "lucide-react";
import { hora, km } from "./modelos";
import { buscarProyecto, proximoAServicio, restantes, type Almacen } from "./store";
import { Barra, Sello } from "./Comunes";

export default function FlotaMateriales({ a }: { a: Almacen }) {
  const usos = [...a.usos].sort((x, y) => y.ts - x.ts);
  return (
    <div className="grid gap-6">
      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Control de vehículos</h2><span className="text-xs">{a.resumen.alertasFlota} con alerta de mantenimiento</span></div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Vehículo</th><th>Lo tiene hoy</th><th className="cl-num">Km de salida</th><th className="cl-num">Km actual</th><th>Próximo servicio</th><th /></tr></thead>
            <tbody>
              {a.vehiculos.map((v) => {
                const quien = a.activos.filter((e) => e.vehiculoId === v.id).map((e) => e.nombre).join(", ");
                const alerta = proximoAServicio(v);
                const avance = ((v.km - (v.proximo - v.intervalo)) / v.intervalo) * 100;
                return (
                  <tr key={v.id}>
                    <td className="font-semibold">{v.nombre}<span className="cl-sub">{v.placa}</span></td>
                    <td>{quien || "Disponible"}</td>
                    <td className="cl-num">{km(v.kmSalida)}</td>
                    <td className="cl-num">{km(v.km)}<span className="cl-sub">Recorrido hoy {km(v.km - v.kmSalida)}</span></td>
                    <td className="min-w-48">
                      <Barra valor={avance} tono={alerta ? "ambar" : "verde"} />
                      <span className="cl-sub">{km(v.proximo)}, {restantes(v) > 0 ? `faltan ${km(restantes(v))}` : "servicio vencido"}</span>
                      {alerta && <Sello tono="ambar">Mantenimiento próximo</Sello>}
                    </td>
                    <td><div className="cl-acciones"><button type="button" onClick={() => a.registrarServicio(v.id)} className="cl-boton cl-boton-linea cl-boton-chico"><Wrench size={14} strokeWidth={1.5} aria-hidden /> Registrar servicio</button></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="cl-tarjeta min-w-0 xl:col-span-7">
          <div className="cl-titulo"><h2 className="cl-h2">Consumo de materiales en obra</h2><span className="text-xs">{a.resumen.unidadesHoy} unidades hoy</span></div>
          <div className="overflow-x-auto">
            <table className="cl-tabla">
              <thead><tr><th>Hora</th><th>Técnico</th><th>Material</th><th>Proyecto</th><th className="cl-num">Cantidad</th></tr></thead>
              <tbody>
                {usos.map((u) => (
                  <tr key={u.id}><td>{hora(u.ts)}</td><td>{a.nombreDe(u.empleadoId)}</td><td>{a.inventario.find((i) => i.id === u.materialId)?.nombre}</td><td>{buscarProyecto(u.proyectoId).codigo}</td><td className="cl-num">{u.cantidad}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="cl-tarjeta min-w-0 xl:col-span-5">
          <div className="cl-titulo"><h2 className="cl-h2">Stock en bodega</h2></div>
          <ul className="cl-cuerpo grid gap-4">
            {a.inventario.map((i) => (
              <li key={i.id} className="grid gap-1">
                <div className="flex justify-between gap-2 text-sm"><span className="text-[var(--marino)]">{i.nombre}</span><strong className="text-[var(--marino)]">{i.stock} {i.unidad}</strong></div>
                <Barra valor={Math.min(100, (i.stock / (i.minimo * 4)) * 100)} tono={i.stock <= i.minimo ? "ambar" : "verde"} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
