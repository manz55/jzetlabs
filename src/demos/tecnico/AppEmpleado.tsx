import { useRef, useState } from "react";
import { BellRing, Camera, CheckCircle2, Crosshair, KeyRound, LogOut, MapPin, MapPinOff, Package, ShieldAlert, Smartphone, Truck, Upload } from "lucide-react";
import { BONO_EVIDENCIA, BONO_PUNTUALIDAD, RADIO_PERIMETRO, coordenadas, duracion, hora, km, q } from "./modelos";
import { FOTOS_MUESTRA, buscarProyecto, horasDe, type Almacen } from "./store";
import { stockTotal } from "./modelos";
import { Campo, Sello } from "./Comunes";

const reducir = (archivo: File) =>
  new Promise<string>((resolve, reject) => {
    const lector = new FileReader();
    lector.onerror = () => reject(lector.error);
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("imagen"));
      img.onload = () => {
        const escala = Math.min(1, 800 / Math.max(img.width, img.height));
        const lienzo = document.createElement("canvas");
        lienzo.width = Math.round(img.width * escala);
        lienzo.height = Math.round(img.height * escala);
        lienzo.getContext("2d")?.drawImage(img, 0, 0, lienzo.width, lienzo.height);
        resolve(lienzo.toDataURL("image/jpeg", 0.75));
      };
      img.src = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  });

export const EMPLEADO_DEL_DISPOSITIVO = "e1";
const COMPANERO_SUPLANTADO = "e2";

export default function AppEmpleado({ a }: { a: Almacen }) {
  const e = a.empleados.find((x) => x.id === EMPLEADO_DEL_DISPOSITIVO)!;
  const [pin, setPin] = useState("");
  const [verificado, setVerificado] = useState(false);
  const [errorPin, setErrorPin] = useState(false);
  const proyecto = buscarProyecto(e.proyectoId);
  const marcaje = a.marcajeDe(e.id);
  const pago = a.pagos.find((p) => p.e.id === e.id);
  const alertas = a.notificaciones.filter((n) => n.destino === "empleado" && n.empleadoId === e.id);
  const pendientes = alertas.filter((n) => !n.leida);
  const [aviso, setAviso] = useState("");
  const [nota, setNota] = useState("");
  const [muestra, setMuestra] = useState<string>(FOTOS_MUESTRA[0].id);
  const [subida, setSubida] = useState<{ foto: string; nombre: string } | null>(null);
  const [vehiculoId, setVehiculoId] = useState(e.vehiculoId ?? a.vehiculos[0].id);
  const [kmFinal, setKmFinal] = useState("");
  const [materialId, setMaterialId] = useState(a.inventario[0].id);
  const [cantidad, setCantidad] = useState("1");
  const archivo = useRef<HTMLInputElement>(null);
  const vehiculo = a.vehiculos.find((v) => v.id === vehiculoId)!;

  const verificar = (valor: string) => {
    const bueno = valor === e.pin;
    setVerificado(bueno);
    setErrorPin(!bueno);
  };
  const bloquear = () => {
    a.simularFraude(e.id, COMPANERO_SUPLANTADO);
    setVerificado(false);
    setPin("");
    setErrorPin(false);
    setAviso("Dispositivo bloqueado. Se notificó al jefe el intento de marcaje para otro compañero.");
  };

  const enviarEvidencia = () => {
    const base = subida ?? FOTOS_MUESTRA.find((f) => f.id === muestra)!;
    a.enviarEvidencia(e.id, nota.trim() || "Avance registrado en sitio.", base.foto, "nombre" in base ? base.nombre : "Foto de campo");
    setNota("");
    setSubida(null);
    setAviso(`Evidencia publicada en ${proyecto.codigo}. Bono de ${q(BONO_EVIDENCIA)} acreditado.`);
  };

  return (
    <div className="cl-telefono mx-auto grid max-w-md gap-4">
      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Acceso vinculado</h2>{verificado ? <Sello tono="verde">PIN verificado</Sello> : <Sello tono="ambar">Bloqueado</Sello>}</div>
        <div className="cl-cuerpo grid gap-3">
          <p className="flex items-center gap-2 text-sm text-[var(--marino)]"><Smartphone size={16} strokeWidth={1.5} aria-hidden /> ID Dispositivo: {e.dispositivo} · Vinculado a {e.nombre}</p>
          <p className="text-sm"><strong className="text-[var(--marino)]">{proyecto.codigo}</strong>, {proyecto.cliente}</p>
          {pago && <p className="text-xs">Mi pago proyectado del período: <strong className="text-[var(--marino)]">{q(pago.total)}</strong></p>}
          {!verificado && (
            <form className="grid gap-3" onSubmit={(ev) => { ev.preventDefault(); verificar(pin); }}>
              <Campo rotulo="PIN personal de 4 dígitos"><input type="password" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" value={pin} onChange={(x) => { setPin(x.target.value.replace(/\D/g, "")); setErrorPin(false); }} autoComplete="off" /></Campo>
              {errorPin && <p className="text-xs text-[var(--rojo)]" role="alert">PIN incorrecto.</p>}
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={pin.length !== 4} className="cl-boton"><KeyRound size={16} strokeWidth={1.5} aria-hidden /> Verificar PIN</button>
                <button type="button" onClick={() => { setPin(e.pin); verificar(e.pin); }} className="cl-boton cl-boton-linea">Autocompletar PIN demo</button>
              </div>
            </form>
          )}
          <button type="button" onClick={bloquear} className="cl-boton cl-boton-linea"><ShieldAlert size={16} strokeWidth={1.5} aria-hidden /> Simular bloqueo / cambio de dispositivo</button>
          <label className="cl-interruptor"><input type="checkbox" role="switch" checked={!e.gps} onChange={(x) => a.cambiarGps(e.id, !x.target.checked)} /><span className="flex items-center gap-1"><MapPinOff size={14} strokeWidth={1.5} aria-hidden /> Simular pérdida/apagado de GPS</span></label>
          {!e.gps && <p className="cl-aviso" data-tono="rojo">GPS apagado. El jefe fue alertado y la llegada automática está deshabilitada.</p>}
        </div>
      </section>

      {!!pendientes.length && (
        <section className="cl-tarjeta" aria-label="Alertas del jefe">
          <div className="cl-titulo"><h2 className="cl-h2">Alertas del jefe</h2><Sello tono="ambar">{pendientes.length}</Sello></div>
          <ul className="cl-cuerpo grid gap-3">
            {pendientes.map((n) => (
              <li key={n.id} className="grid gap-2">
                <p className="flex gap-2 text-[var(--marino)]"><BellRing size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /> {n.texto}</p>
                <div><button type="button" onClick={() => a.confirmarAlerta(n.id)} className="cl-boton cl-boton-chico">Confirmar enterado</button></div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {aviso && <p className="cl-aviso" role="status"><CheckCircle2 size={14} strokeWidth={1.5} className="mr-1 inline" aria-hidden />{aviso}</p>}

      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Tiempo y perímetro GPS</h2><span className="text-xs">Radio de {RADIO_PERIMETRO} m</span></div>
        <div className="cl-cuerpo grid gap-3">
          {!verificado && <p className="text-xs">Verifique su PIN para habilitar el marcaje.</p>}
          <p className="text-xs">Obra {coordenadas(proyecto.lat, proyecto.lon)}. Puntualidad por GPS: {q(BONO_PUNTUALIDAD)}.</p>
          {marcaje && (
            <p className="cl-aviso" data-tono={marcaje.tarde ? "ambar" : undefined}>
              {marcaje.origen}, {hora(marcaje.entrada)}{marcaje.tarde ? ", llegada tardía" : ", a tiempo"}.
              {marcaje.salida ? ` Salida ${hora(marcaje.salida)}, ${duracion(horasDe(marcaje, a.ahora))} trabajadas.` : ` Reloj activo: ${duracion(horasDe(marcaje, a.ahora))}.`}
            </p>
          )}
          <button type="button" disabled={!!marcaje || !verificado || !e.gps} onClick={() => { const m = a.marcarEntrada(e.id, "Llegada automática por geocerca"); setAviso(`Entrada ${hora(m.entrada)} registrada por perímetro GPS.`); }} className="cl-boton cl-boton-verde"><Crosshair size={16} strokeWidth={1.5} aria-hidden /> Llegada automática por perímetro GPS</button>
          <button type="button" disabled={!!marcaje || !verificado} onClick={() => { const m = a.marcarEntrada(e.id, "Entrada manual"); setAviso(`Entrada manual ${hora(m.entrada)} registrada.`); }} className="cl-boton cl-boton-linea"><MapPin size={16} strokeWidth={1.5} aria-hidden /> Marcar entrada manual</button>
          <button type="button" disabled={!verificado || !marcaje || !!marcaje.salida} onClick={() => { const h = a.marcarSalida(e.id); if (h !== null) setAviso(`Salida registrada: ${duracion(h)} trabajadas.`); }} className="cl-boton cl-boton-linea"><LogOut size={16} strokeWidth={1.5} aria-hidden /> Marcar salida</button>
        </div>
      </section>

      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Evidencia de trabajo</h2><span className="text-xs">+{q(BONO_EVIDENCIA)} cada una</span></div>
        <div className="cl-cuerpo grid gap-3">
          <div className="cl-muestras" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            {FOTOS_MUESTRA.map((f) => (
              <button key={f.id} type="button" aria-pressed={!subida && muestra === f.id} onClick={() => { setMuestra(f.id); setSubida(null); }}>
                <img src={f.foto} alt={f.nombre} />
                <span>{f.nombre}</span>
              </button>
            ))}
          </div>
          <input ref={archivo} type="file" accept="image/*" hidden onChange={async (ev) => { const f = ev.target.files?.[0]; if (f) setSubida({ foto: await reducir(f), nombre: f.name }); ev.target.value = ""; }} />
          <button type="button" onClick={() => archivo.current?.click()} className="cl-boton cl-boton-linea"><Upload size={16} strokeWidth={1.5} aria-hidden /> {subida ? `Foto cargada: ${subida.nombre}` : "Subir foto propia"}</button>
          <Campo rotulo="Descripción del avance"><textarea value={nota} onChange={(x) => setNota(x.target.value)} placeholder="Ejemplo: 24 puntos ponchados en rack principal" /></Campo>
          <button type="button" disabled={!marcaje || !verificado} onClick={enviarEvidencia} className="cl-boton"><Camera size={16} strokeWidth={1.5} aria-hidden /> Enviar evidencia</button>
          {(!marcaje || !verificado) && <p className="text-xs">Verifique su PIN y marque la entrada para publicar evidencias.</p>}
        </div>
      </section>

      <section className="cl-tarjeta">
        <div className="cl-titulo"><h2 className="cl-h2">Vehículo y materiales</h2></div>
        <div className="cl-cuerpo grid gap-3">
          <Campo rotulo="Carro utilizado">
            <select value={vehiculoId} onChange={(x) => setVehiculoId(x.target.value)}>{a.vehiculos.map((v) => <option key={v.id} value={v.id}>{v.nombre}, {v.placa}</option>)}</select>
          </Campo>
          <p className="flex items-center gap-2 text-xs"><Truck size={14} strokeWidth={1.5} aria-hidden /> Kilometraje actual {km(vehiculo.km)}</p>
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1"><Campo rotulo="Kilometraje final de ruta"><input type="number" inputMode="numeric" min={vehiculo.km} value={kmFinal} onChange={(x) => setKmFinal(x.target.value)} placeholder={String(vehiculo.km)} /></Campo></div>
            <button type="button" onClick={() => setKmFinal(String(vehiculo.km + 180))} className="cl-boton cl-boton-linea">+180 km</button>
          </div>
          <button type="button" onClick={() => { const alerta = a.registrarVehiculo(e.id, vehiculoId, kmFinal ? Number(kmFinal) : null); setKmFinal(""); setAviso(alerta ? "Kilometraje guardado. Mantenimiento próximo, se avisó al jefe." : "Kilometraje y vehículo registrados."); }} className="cl-boton"><Truck size={16} strokeWidth={1.5} aria-hidden /> Registrar vehículo</button>
          <div className="grid grid-cols-[1fr_5rem] items-end gap-2 border-t border-[var(--borde)] pt-3">
            <Campo rotulo="Material utilizado">
              <select value={materialId} onChange={(x) => setMaterialId(x.target.value)}>{a.inventario.map((m) => <option key={m.id} value={m.id}>{m.nombre}, stock {stockTotal(m)}</option>)}</select>
            </Campo>
            <Campo rotulo="Cantidad"><input type="number" min={1} inputMode="numeric" value={cantidad} onChange={(x) => setCantidad(x.target.value)} /></Campo>
          </div>
          <button type="button" disabled={Number(cantidad) < 1} onClick={() => { const n = a.registrarMaterial(e.id, materialId, Number(cantidad)); setAviso(n ? `${n} ${a.inventario.find((m) => m.id === materialId)!.unidad} descontadas del inventario.` : "No hay stock disponible."); }} className="cl-boton"><Package size={16} strokeWidth={1.5} aria-hidden /> Registrar material</button>
        </div>
      </section>
    </div>
  );
}
