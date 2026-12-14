import { useState } from "react";
import { UserMinus, UserPlus, UserRoundCheck } from "lucide-react";
import { q } from "./modelos";
import { PERMISOS, PROYECTOS, buscarProyecto, type Almacen } from "./store";
import { Campo, Dialogo } from "./Comunes";

const VACIO = { nombre: "", dpi: "", telefono: "", emergencia: "", puesto: "", salario: "", proyectoId: "p1", vehiculoId: "" };

export default function Personal({ a, esDueno }: { a: Almacen; esDueno: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [f, setF] = useState(VACIO);
  const bajas = a.empleados.filter((e) => !e.activo);
  const campo = (k: keyof typeof VACIO) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="cl-tarjeta min-w-0 xl:col-span-8">
        <div className="cl-titulo">
          <h2 className="cl-h2">Equipo activo</h2>
          <button type="button" disabled={!a.puede.personal} onClick={() => setAbierto(true)} className="cl-boton cl-boton-chico"><UserPlus size={14} strokeWidth={1.5} aria-hidden /> + Agregar nuevo empleado</button>
        </div>
        <div className="overflow-x-auto">
          <table className="cl-tabla">
            <thead><tr><th>Empleado</th><th>Proyecto</th><th>Vehículo</th><th className="cl-num">Salario base</th><th /></tr></thead>
            <tbody>
              {a.activos.map((e) => (
                <tr key={e.id}>
                  <td className="font-semibold">{e.nombre}<span className="cl-sub">{e.puesto}, {e.telefono}</span></td>
                  <td>{buscarProyecto(e.proyectoId).codigo}</td>
                  <td>{a.vehiculoDe(e)?.placa ?? "Sin vehículo"}</td>
                  <td className="cl-num">{q(e.salario)}</td>
                  <td><div className="cl-acciones"><button type="button" disabled={!a.puede.personal} onClick={() => a.cambiarActivo(e.id, false)} className="cl-boton cl-boton-linea cl-boton-chico"><UserMinus size={14} strokeWidth={1.5} aria-hidden /> Dar de baja / Quitar</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!!bajas.length && (
          <div className="border-t border-[var(--borde)]">
            <h3 className="cl-cuerpo pb-0 text-sm">Dados de baja</h3>
            <ul className="cl-cuerpo grid gap-2">
              {bajas.map((e) => (
                <li key={e.id} className="cl-fila"><span>{e.nombre}, {e.puesto}</span><button type="button" disabled={!a.puede.personal} onClick={() => a.cambiarActivo(e.id, true)} className="cl-boton cl-boton-linea cl-boton-chico"><UserRoundCheck size={14} strokeWidth={1.5} aria-hidden /> Reactivar</button></li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="cl-tarjeta min-w-0 self-start xl:col-span-4">
        <div className="cl-titulo"><h2 className="cl-h2">Permisos delegados</h2></div>
        <div className="cl-cuerpo grid gap-4">
          {!esDueno && <p className="text-xs">Solo el dueño puede cambiar los permisos.</p>}
          {[{ nombre: "Dueño", fijo: true }, { nombre: "Supervisor", fijo: false }].map((u) => (
            <fieldset key={u.nombre} className="grid gap-2">
              <legend className="mb-1 font-semibold text-[var(--marino)]">{u.nombre}</legend>
              {PERMISOS.map((p) => (
                <label key={p.id} className="cl-interruptor">
                  <input type="checkbox" role="switch" checked={u.fijo || a.permisosSupervisor[p.id]} disabled={u.fijo || !esDueno} onChange={(e) => a.cambiarPermiso(p.id, e.target.checked)} />
                  <span>{p.nombre}</span>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </section>

      <Dialogo abierto={abierto} alCerrar={() => setAbierto(false)} titulo="Agregar empleado">
        <form
          className="grid gap-4 p-5"
          onSubmit={(ev) => {
            ev.preventDefault();
            a.agregarEmpleado({ nombre: f.nombre.trim(), dpi: f.dpi.trim(), telefono: f.telefono.trim(), emergencia: f.emergencia.trim(), puesto: f.puesto.trim(), salario: Number(f.salario), proyectoId: f.proyectoId, vehiculoId: f.vehiculoId || undefined });
            setF(VACIO);
            setAbierto(false);
          }}
        >
          <h2 className="cl-h2">Agregar nuevo empleado</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo rotulo="Nombre completo"><input {...campo("nombre")} required /></Campo>
            <Campo rotulo="DPI"><input {...campo("dpi")} placeholder="2987 41532 0101" required /></Campo>
            <Campo rotulo="Teléfono"><input {...campo("telefono")} placeholder="+502 4125-0187" required /></Campo>
            <Campo rotulo="Contacto de emergencia"><input {...campo("emergencia")} required /></Campo>
            <Campo rotulo="Puesto"><input {...campo("puesto")} required /></Campo>
            <Campo rotulo="Salario base mensual Q"><input type="number" min={1} inputMode="numeric" {...campo("salario")} required /></Campo>
            <Campo rotulo="Proyecto"><select {...campo("proyectoId")}>{PROYECTOS.map((p) => <option key={p.id} value={p.id}>{p.codigo}, {p.cliente}</option>)}</select></Campo>
            <Campo rotulo="Vehículo asignado"><select {...campo("vehiculoId")}><option value="">Sin vehículo</option>{a.vehiculos.map((v) => <option key={v.id} value={v.id}>{v.nombre}, {v.placa}</option>)}</select></Campo>
          </div>
          <div className="flex gap-3"><button type="submit" className="cl-boton">Dar de alta</button><button type="button" onClick={() => setAbierto(false)} className="cl-boton cl-boton-linea">Cancelar</button></div>
        </form>
      </Dialogo>
    </div>
  );
}
