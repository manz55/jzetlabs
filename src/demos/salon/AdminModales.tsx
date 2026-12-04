import { useState, type FormEvent, type ReactNode } from "react";
import { Modal } from "@/components/Modal";
import { qz } from "../comun";
import {
  ESPECIALISTAS, HORAS, METODOS, PAQUETES, TRATAMIENTOS, cabinaLibre, cuando, horasLibres, masDias, precioPaquete, primerHueco, quienesAtienden,
  type Aura, type EspecialistaId, type Sesiones, type TratamientoId,
} from "./datos";
import { Horario } from "./Piezas";

type Props = { aura: Aura; alCerrar: () => void };

function Ventana({ titulo, alCerrar, alEnviar, children }: { titulo: string; alCerrar: () => void; alEnviar: (e: FormEvent) => void; children: ReactNode }) {
  return (
    <Modal abierto alCerrar={alCerrar} titulo={titulo} ancho="sm:w-[min(38rem,94vw)]">
      <form onSubmit={alEnviar} className="aura aura-ventana grid gap-5 p-6">
        <h3 className="titular pr-10 text-[1.9rem] font-semibold leading-tight">{titulo}</h3>
        {children}
      </form>
    </Modal>
  );
}

function useContacto() {
  const [clienta, setClienta] = useState("");
  const [tel, setTel] = useState("");
  const completo = clienta.trim().length > 2 && tel.replace(/\D/g, "").length === 8;
  const campos = (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="rotulo">Nombre de la clienta</span>
        <input value={clienta} onChange={(e) => setClienta(e.target.value)} className="campo mt-1.5" />
      </label>
      <label className="block">
        <span className="rotulo">WhatsApp, 8 dígitos</span>
        <input value={tel} inputMode="numeric" onChange={(e) => setTel(e.target.value.replace(/[^\d ]/g, "").slice(0, 9))} className="campo mt-1.5" />
      </label>
    </div>
  );
  return { clienta: clienta.trim(), tel, completo, campos };
}

function Elegir<T extends string>({ rotulo, valor, alCambiar, opciones }: { rotulo: string; valor: T; alCambiar: (v: T) => void; opciones: [T, string][] }) {
  return (
    <label className="block min-w-0">
      <span className="rotulo">{rotulo}</span>
      <select value={valor} onChange={(e) => alCambiar(e.target.value as T)} className="campo mt-1.5">
        {opciones.map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
      </select>
    </label>
  );
}

const SERVICIOS = TRATAMIENTOS.map((t): [TratamientoId, string] => [t.id, t.nombre]);

export function NuevaCita({ aura, alCerrar, alListo }: Props & { alListo: (fecha: string) => void }) {
  const contacto = useContacto();
  const [tratamientoId, setTratamiento] = useState<TratamientoId>("facial");
  const capaces = quienesAtienden(tratamientoId);
  const [preferida, setPreferida] = useState<EspecialistaId>("valeria");
  const especialistaId = capaces.some((e) => e.id === preferida) ? preferida : capaces[0].id;
  const [elegida, setFecha] = useState("");
  const [horaElegida, setHora] = useState("");
  const fecha = elegida && horasLibres(aura.estado, especialistaId, tratamientoId, elegida).length ? elegida : (primerHueco(aura.estado, especialistaId, tratamientoId)?.fecha ?? "");
  const hora = horasLibres(aura.estado, especialistaId, tratamientoId, fecha).includes(horaElegida) ? horaElegida : "";
  const listo = contacto.completo && !!hora;

  return (
    <Ventana
      titulo="Nueva cita en recepción"
      alCerrar={alCerrar}
      alEnviar={(e) => {
        e.preventDefault();
        if (!listo) return;
        aura.crearCita({ clienta: contacto.clienta, tel: contacto.tel, tratamientoId, especialistaId, fecha, hora, estado: "confirmada", sesiones: 1 });
        alListo(fecha);
      }}
    >
      {contacto.campos}
      <div className="grid gap-3 sm:grid-cols-2">
        <Elegir rotulo="Tratamiento" valor={tratamientoId} alCambiar={setTratamiento} opciones={SERVICIOS} />
        <Elegir rotulo="Especialista" valor={especialistaId} alCambiar={setPreferida} opciones={capaces.map((x): [EspecialistaId, string] => [x.id, x.nombre])} />
      </div>
      <Horario estado={aura.estado} especialistaId={especialistaId} tratamientoId={tratamientoId} fecha={fecha} hora={hora} alFecha={setFecha} alHora={setHora} />
      <button type="submit" disabled={!listo} className="boton boton-salvia">
        {hora ? `Agendar ${cuando(fecha, hora)}, ${qz(aura.precios[tratamientoId])}` : "Elija un horario"}
      </button>
    </Ventana>
  );
}

export function VenderPaquete({ aura, alCerrar, alListo }: Props & { alListo: () => void }) {
  const contacto = useContacto();
  const [tratamientoId, setTratamiento] = useState<TratamientoId>("facial");
  const [sesiones, setSesiones] = useState<Sesiones>(5);
  const [metodo, setMetodo] = useState(METODOS[0]);
  const total = precioPaquete(aura.precios[tratamientoId], sesiones);

  return (
    <Ventana
      titulo="Vender paquete de sesiones"
      alCerrar={alCerrar}
      alEnviar={(e) => {
        e.preventDefault();
        if (!contacto.completo) return;
        aura.venderPaquete(contacto.clienta, contacto.tel, tratamientoId, sesiones, metodo);
        alListo();
      }}
    >
      {contacto.campos}
      <Elegir rotulo="Tratamiento" valor={tratamientoId} alCambiar={setTratamiento} opciones={SERVICIOS} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Número de sesiones">
        {PAQUETES.map((n) => (
          <button key={n} type="button" aria-pressed={sesiones === n} onClick={() => setSesiones(n)} className="opcion">
            {n} sesiones, {qz(precioPaquete(aura.precios[tratamientoId], n))}
          </button>
        ))}
      </div>
      <Elegir rotulo="Método de pago" valor={metodo} alCambiar={setMetodo} opciones={METODOS.map((m): [string, string] => [m, m])} />
      <button type="submit" disabled={!contacto.completo} className="boton boton-salvia">Cobrar {qz(total)} y activar</button>
    </Ventana>
  );
}

export function BloquearHorario({ aura, alCerrar, alListo }: Props & { alListo: () => void }) {
  const [especialistaId, setEspecialista] = useState<EspecialistaId>("valeria");
  const [fecha, setFecha] = useState(masDias(1));
  const [horaElegida, setHora] = useState("");
  const [motivo, setMotivo] = useState("Permiso personal");
  const tratamientoBase = ESPECIALISTAS.find((e) => e.id === especialistaId)!.atiende[0];
  const libres = HORAS.filter((h) => cabinaLibre(aura.estado, especialistaId, tratamientoBase, fecha, h));
  const hora = libres.includes(horaElegida) ? horaElegida : "";

  return (
    <Ventana
      titulo="Bloquear horario de especialista"
      alCerrar={alCerrar}
      alEnviar={(e) => {
        e.preventDefault();
        if (!hora) return;
        aura.bloquear(especialistaId, fecha, hora, motivo);
        alListo();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Elegir rotulo="Especialista" valor={especialistaId} alCambiar={setEspecialista} opciones={ESPECIALISTAS.map((x): [EspecialistaId, string] => [x.id, x.nombre])} />
        <label className="block">
          <span className="rotulo">Fecha</span>
          <input type="date" value={fecha} min={masDias(0)} onChange={(e) => setFecha(e.target.value || masDias(0))} className="campo mt-1.5" />
        </label>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Horario a bloquear">
        {libres.map((h) => (
          <button key={h} type="button" aria-pressed={hora === h} onClick={() => setHora(h)} className="opcion">{h}</button>
        ))}
        {!libres.length && <p className="text-[0.88rem] text-[var(--suave)]">Ese día ya no tiene turnos libres.</p>}
      </div>
      <Elegir rotulo="Motivo" valor={motivo} alCambiar={setMotivo} opciones={["Permiso personal", "Almuerzo", "Capacitación", "Preparación de cabina"].map((m): [string, string] => [m, m])} />
      <button type="submit" disabled={!hora} className="boton boton-tinta">{hora ? `Bloquear ${cuando(fecha, hora)}` : "Elija un horario"}</button>
    </Ventana>
  );
}
