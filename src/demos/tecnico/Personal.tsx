import { EnlaceEmpleado, EnlaceProyecto, EnlaceVehiculo } from "./Enlaces";
import { useState } from "react";
import { Pencil, UserMinus, UserPlus, UserRoundCheck } from "lucide-react";
import { q } from "./modelos";
import { PERMISOS, PROYECTOS, buscarProyecto, type Almacen } from "./store";
import { Campo } from "./Comunes";

const VACIO = { nombre: "", dpi: "", telefono: "", emergencia: "", puesto: "", salario: "", proyectoId: "p1", vehiculoId: "" };

export default function Personal({ a, esDueno }: { a: Almacen; esDueno: boolean }) {
  const [panel, setPanel] = useState<"nuevo" | string | null>(null);
  const [f, setF] = useState(VACIO);
  const bajas = a.empleados.filter((e) => !e.activo);
  const campo = (k: keyof typeof VACIO) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });

  const abrirNuevo = () => { setF(VACIO); setPanel("nuevo"); };
  const abrirEdicion = (id: string) => {
    const e = a.empleados.find((x) => x.id === id)!;
    setF({ nombre: e.nombre, dpi: e.dpi, telefono: e.telefono, emergencia: e.emergencia, puesto: e.puesto, salario: String(e.salario), proyectoId: e.proyectoId, vehiculoId: e.vehiculoId ?? "" });
    setPanel(id);
  };
  const guardar = () => {
    const base = { nombre: f.nombre.trim(), dpi: f.dpi.trim(), telefono: f.telefono.trim(), emergencia: f.emergencia.trim(), puesto: f.puesto.trim(), salario: Number(f.salario), proyectoId: f.proyectoId, vehiculoId: f.vehiculoId || undefined };
    if (panel === "nuevo") {
      a.agregarEmpleado({ ...base, nit: "CF", direccion: "Guatemala", banco: "Banco Industrial", cuenta: "Por registrar", tipoCuenta: "Monetaria", igssAfiliacion: "Por registrar" });
    } else if (panel) a.editarEmpleado(panel, base);
    setPanel(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className={`grid min-w-0 content-start gap-6 ${esDueno ? "xl:col-span-8" : "xl:col-span-12"}`}>
        <section className="cl-tarjeta">
          <div className="cl-titulo">
            <h2 className="cl-h2">Equipo activo</h2>
            {a.puede.personal && <button type="button" onClick={abrirNuevo} className="cl-boton cl-boton-chico"><UserPlus size={14} strokeWidth={1.5} aria-hidden /> + Agregar empleado</button>}
          </div>
          <div className="overflow-x-auto">
            <table className="cl-tabla">
              <thead><tr><th>Empleado</th><th>Proyecto</th><th>Vehículo</th>{a.puede.finanzas && <th className="cl-num">Salario base</th>}<th /></tr></thead>
              <tbody>
                {a.activos.map((e) => (
                  <tr key={e.id} data-activa={panel === e.id ? "" : undefined} className="cl-seleccion">
                    <td className="font-semibold"><EnlaceEmpleado id={e.id}>{e.nombre}</EnlaceEmpleado><span className="cl-sub">{e.puesto}, <span className="cl-cifra">{e.telefono}</span></span></td>
                    <td><EnlaceProyecto id={e.proyectoId}>{buscarProyecto(e.proyectoId).codigo}</EnlaceProyecto></td>
                    <td className="cl-cifra">{a.vehiculoDe(e) ? <EnlaceVehiculo id={a.vehiculoDe(e)!.id}>{a.vehiculoDe(e)!.placa}</EnlaceVehiculo> : "Sin vehículo"}</td>
                    {a.puede.finanzas && <td className="cl-num cl-cifra">{q(e.salario)}</td>}
                    <td><div className="cl-acciones">{a.puede.personal && <button type="button" onClick={() => abrirEdicion(e.id)} className="cl-boton cl-boton-linea cl-boton-chico"><Pencil size={14} strokeWidth={1.5} aria-hidden /> Editar / Dar de baja</button>}</div></td>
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
                  <li key={e.id} className="cl-fila"><span>{e.nombre}, {e.puesto}</span>{a.puede.personal && <button type="button" onClick={() => a.cambiarActivo(e.id, true)} className="cl-boton cl-boton-linea cl-boton-chico"><UserRoundCheck size={14} strokeWidth={1.5} aria-hidden /> Reactivar</button>}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {panel && a.puede.personal && (
          <form className="cl-tarjeta" onSubmit={(ev) => { ev.preventDefault(); guardar(); }}>
            <div className="cl-titulo"><h2 className="cl-h2">{panel === "nuevo" ? "Agregar nuevo empleado" : "Editar empleado"}</h2></div>
            <div className="cl-cuerpo grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Campo rotulo="Nombre completo"><input {...campo("nombre")} required /></Campo>
              <Campo rotulo="DPI"><input className="cl-cifra" {...campo("dpi")} required /></Campo>
              <Campo rotulo="Teléfono"><input className="cl-cifra" {...campo("telefono")} required /></Campo>
              <Campo rotulo="Contacto de emergencia"><input {...campo("emergencia")} required /></Campo>
              <Campo rotulo="Puesto"><input {...campo("puesto")} required /></Campo>
              <Campo rotulo="Salario base mensual Q"><input type="number" min={1} inputMode="numeric" className="cl-cifra" {...campo("salario")} required /></Campo>
              <Campo rotulo="Proyecto"><select {...campo("proyectoId")}>{PROYECTOS.map((p) => <option key={p.id} value={p.id}>{p.codigo}, {p.cliente}</option>)}</select></Campo>
              <Campo rotulo="Vehículo asignado"><select {...campo("vehiculoId")}><option value="">Sin vehículo</option>{a.vehiculos.map((v) => <option key={v.id} value={v.id}>{v.nombre}, {v.placa}</option>)}</select></Campo>
            </div>
            <div className="cl-cuerpo flex flex-wrap gap-3 border-t border-[var(--borde)]">
              <button type="submit" className="cl-boton">{panel === "nuevo" ? "Dar de alta" : "Guardar cambios"}</button>
              {panel !== "nuevo" && <button type="button" onClick={() => { a.cambiarActivo(panel, false); setPanel(null); }} className="cl-boton cl-boton-linea"><UserMinus size={16} strokeWidth={1.5} aria-hidden /> Dar de baja</button>}
              <button type="button" onClick={() => setPanel(null)} className="cl-boton cl-boton-linea">Cancelar</button>
            </div>
          </form>
        )}
      </div>

      {esDueno && (
        <section className="cl-tarjeta min-w-0 self-start xl:col-span-4">
          <div className="cl-titulo"><h2 className="cl-h2">Permisos delegados</h2></div>
          <div className="cl-cuerpo grid gap-4">
            {[{ nombre: "Dueño", fijo: true }, { nombre: "Supervisor", fijo: false }].map((u) => (
              <fieldset key={u.nombre} className="grid gap-2">
                <legend className="mb-1 font-semibold text-[var(--tinta)]">{u.nombre}</legend>
                {PERMISOS.map((p) => (
                  <label key={p.id} className="cl-interruptor">
                    <input type="checkbox" role="switch" checked={u.fijo || a.permisosSupervisor[p.id]} disabled={u.fijo} onChange={(e) => a.cambiarPermiso(p.id, e.target.checked)} />
                    <span>{p.nombre}</span>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
