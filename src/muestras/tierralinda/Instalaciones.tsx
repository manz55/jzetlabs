import { Minus, Plus } from "lucide-react";
import { ESTADOS_ZONA, PLANTILLA, type EstadoZona, type Jardin } from "./datos";

export default function Instalaciones({ jardin }: { jardin: Jardin }) {
  const asignados = jardin.zonas.reduce((suma, z) => suma + z.personal, 0);
  const disponibles = PLANTILLA - asignados;

  return (
    <section className="grid gap-6">
      <p className="tl-direccion" role="status">Personal asignado: <b>{asignados}</b> de <b>{PLANTILLA}</b>. Disponibles: <b>{disponibles}</b>.</p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {jardin.zonas.map((z) => (
          <article key={z.nombre} className="tl-ficha">
            <h3>{z.nombre}</h3>
            <label className="tl-campo">
              <span>Estado en vivo</span>
              <select value={z.estado} onChange={(e) => jardin.cambiarZona(z.nombre, { estado: e.target.value as EstadoZona })}>
                {ESTADOS_ZONA.map((e) => <option key={e}>{e}</option>)}
              </select>
            </label>
            <div className="tl-contador">
              <button type="button" onClick={() => jardin.moverPersonal(z.nombre, -1)} disabled={z.personal === 0} aria-label={`Quitar personal de ${z.nombre}`}><Minus size={18} strokeWidth={1.5} /></button>
              <output aria-label={`Personal en ${z.nombre}`}><b>{z.personal}</b>personas asignadas</output>
              <button type="button" onClick={() => jardin.moverPersonal(z.nombre, 1)} disabled={disponibles === 0} aria-label={`Asignar personal a ${z.nombre}`}><Plus size={18} strokeWidth={1.5} /></button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
