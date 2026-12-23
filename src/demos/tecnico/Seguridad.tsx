import { useRef, useState } from "react";
import { Camera, HardHat, ShieldCheck } from "lucide-react";
import { EQUIPO_OBLIGATORIO, EQUIPO_SEGURIDAD, PRUEBAS_CIERRE, momentoDe, type Empleado } from "./modelos";
import { avanceObra, buscarProyecto, type Almacen } from "./store";
import { reducir } from "./imagen";
import { Campo, Sello } from "./Comunes";

export function MiIndumentaria({ a, e }: { a: Almacen; e: Empleado }) {
  const registro = a.indumentaria.find((x) => x.empleadoId === e.id);
  const [marcados, setMarcados] = useState<string[]>(registro?.items ?? []);
  const [foto, setFoto] = useState<string | undefined>(registro?.foto);
  const [aviso, setAviso] = useState("");
  const archivo = useRef<HTMLInputElement>(null);
  const faltan = EQUIPO_OBLIGATORIO.filter((x) => !marcados.includes(x));
  const alternar = (item: string) => setMarcados((m) => (m.includes(item) ? m.filter((x) => x !== item) : [...m, item]));

  return (
    <section className="cl-tarjeta" aria-label="Indumentaria de seguridad">
      <div className="cl-titulo">
        <div><h2 className="cl-h2">Indumentaria de seguridad</h2><p className="text-xs">{registro ? `Registrada a las ${momentoDe(registro.ts)}` : "Pendiente de registrar hoy"}</p></div>
        <HardHat size={16} strokeWidth={1.5} aria-hidden />
      </div>
      <div className="cl-cuerpo grid gap-3">
        {aviso && <p className="cl-aviso" role="status">{aviso}</p>}
        <ul className="grid gap-2">
          {EQUIPO_SEGURIDAD.map((item) => (
            <li key={item}><label className="cl-interruptor"><input type="checkbox" checked={marcados.includes(item)} onChange={() => alternar(item)} /><span>{item}{EQUIPO_OBLIGATORIO.includes(item) ? "" : ", solo trabajos en altura"}</span></label></li>
          ))}
        </ul>
        <input ref={archivo} type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Foto con el equipo puesto" onChange={async (ev) => { const f = ev.target.files?.[0]; if (f) setFoto(await reducir(f)); }} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => archivo.current?.click()} className="cl-boton cl-boton-linea"><Camera size={16} strokeWidth={1.5} aria-hidden /> {foto ? "Cambiar foto" : "Tomar foto con el equipo puesto"}</button>
          {foto && <img src={foto} alt="Foto con el equipo puesto" className="h-14 w-14 rounded object-cover" />}
        </div>
        {faltan.length > 0 && <p className="text-xs text-[var(--ambar)]">Falta marcar: {faltan.join(", ").toLowerCase()}. Si lo registra incompleto, el supervisor recibe la alerta.</p>}
        <div><button type="button" disabled={!foto} onClick={() => { a.registrarIndumentaria(e.id, marcados, foto!); setAviso(faltan.length ? "Registro enviado, el supervisor fue avisado de lo que falta." : "Indumentaria completa registrada."); }} className="cl-boton">Registrar indumentaria</button></div>
      </div>
    </section>
  );
}

export function CierreSeguridad({ a, e }: { a: Almacen; e: Empleado }) {
  const proyecto = buscarProyecto(e.proyectoId);
  const avance = avanceObra(a.tareas, e.proyectoId);
  const cierre = a.cierres.find((c) => c.proyectoId === e.proyectoId);
  const [pruebas, setPruebas] = useState<string[]>([]);
  const [firmante, setFirmante] = useState("");
  const completo = avance.porcentaje === 100 && pruebas.length === PRUEBAS_CIERRE.length && firmante.trim().length > 3;

  return (
    <section className="cl-tarjeta" aria-label="Chequeo de seguridad al cerrar la obra">
      <div className="cl-titulo"><div><h2 className="cl-h2">Cierre de obra, {proyecto.codigo}</h2><p className="text-xs">Chequeo de seguridad obligatorio antes de entregar</p></div>{cierre ? <Sello tono="verde">Cerrada</Sello> : <Sello tono="ambar">Pendiente</Sello>}</div>
      <div className="cl-cuerpo grid gap-3">
        {cierre ? (
          <p className="flex items-start gap-2 text-sm"><ShieldCheck size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /> Cierre firmado por {cierre.firmante}, <span className="cl-cifra">{momentoDe(cierre.ts)}</span>.</p>
        ) : (
          <>
            <ul className="grid gap-2">
              {PRUEBAS_CIERRE.map((p) => <li key={p}><label className="cl-interruptor"><input type="checkbox" checked={pruebas.includes(p)} onChange={() => setPruebas((x) => (x.includes(p) ? x.filter((y) => y !== p) : [...x, p]))} /><span>{p}</span></label></li>)}
            </ul>
            <Campo rotulo="Nombre de quien recibe la obra"><input value={firmante} onChange={(x) => setFirmante(x.target.value)} placeholder="Representante del cliente" /></Campo>
            {avance.porcentaje < 100 && <p className="text-xs text-[var(--ambar)]">No se puede cerrar: el checklist de instalación va en <span className="cl-cifra">{avance.porcentaje}%</span>.</p>}
            <div><button type="button" disabled={!completo} onClick={() => a.registrarCierre(e.proyectoId, e.id, firmante.trim())} className="cl-boton">Cerrar obra con firma</button></div>
          </>
        )}
      </div>
    </section>
  );
}
