import { useRef, useState } from "react";
import { BellRing, Camera, CheckCircle2, Circle, Clock, Crosshair, KeyRound, ListChecks, LogOut, MapPin, MapPinOff, ShieldAlert, Upload } from "lucide-react";
import { BONO_EVIDENCIA, RADIO_PERIMETRO, duracion, hora, inicioDelDia, momentoDe, q } from "./modelos";
import { FOTOS_MUESTRA, avanceObra, buscarProyecto, horasDe, type Almacen } from "./store";
import { Barra, Campo, Sello } from "./Comunes";
import { MiPago, MiUnidad, MisMateriales } from "./AppPago";
import { ChatOficina, MisEncargos, MisSolicitudes } from "./AppCampo";
import type { TipoChecklist } from "./modelos";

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
  const pendientes = a.notificaciones.filter((n) => n.destino === "empleado" && n.empleadoId === e.id && !n.leida);
  const [lista, setLista] = useState<TipoChecklist>("instalacion");
  const [firmante, setFirmante] = useState("");
  const avance = avanceObra(a.tareas, e.proyectoId, lista);
  const enviadasHoy = a.evidencias.filter((x) => x.empleadoId === e.id && x.ts >= inicioDelDia()).sort((x, y) => y.ts - x.ts);
  const [aviso, setAviso] = useState("");
  const [nota, setNota] = useState("");
  const [muestra, setMuestra] = useState<string>(FOTOS_MUESTRA[0].id);
  const [subida, setSubida] = useState<{ foto: string; nombre: string } | null>(null);
  const archivo = useRef<HTMLInputElement>(null);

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
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12">
      {aviso && <p className="cl-aviso lg:col-span-12" role="status"><CheckCircle2 size={14} strokeWidth={1.5} className="mr-1 inline" aria-hidden />{aviso}</p>}

      <div className="grid min-w-0 content-start gap-6 lg:col-span-7">
        <MisEncargos a={a} e={e} alAvisar={setAviso} />
        <section className="cl-tarjeta" aria-label="Jornada y acceso vinculado">
          <div className="cl-titulo">
            <div><h2 className="cl-h2">{e.nombre}, <span className="cl-cifra">ID {e.dispositivo}</span></h2><p className="text-xs">{proyecto.codigo}, {proyecto.cliente}</p></div>
            {verificado ? <Sello tono="verde">PIN verificado</Sello> : <Sello tono="ambar">Bloqueado</Sello>}
          </div>
          <div className="cl-cuerpo grid gap-4">
            {!!pendientes.length && (
              <ul className="grid gap-3" aria-label="Alertas del jefe">
                {pendientes.map((n) => (
                  <li key={n.id} className="cl-aviso grid gap-2" data-tono="ambar">
                    <span className="flex gap-2"><BellRing size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden /> {n.texto}</span>
                    <span><button type="button" onClick={() => a.confirmarAlerta(n.id)} className="cl-boton cl-boton-chico">Confirmar enterado</button></span>
                  </li>
                ))}
              </ul>
            )}
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div><dt className="text-xs">Perímetro GPS</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">Radio {RADIO_PERIMETRO} m</dd></div>
              <div><dt className="text-xs">Llegada</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{marcaje ? `${hora(marcaje.entrada)}${marcaje.tarde ? ", tarde" : ""}` : "Sin marcar"}</dd></div>
              <div><dt className="flex items-center gap-1 text-xs"><Clock size={12} strokeWidth={1.5} aria-hidden /> Reloj de jornada</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{marcaje ? duracion(horasDe(marcaje, a.ahora)) : "0 h 00 min"}</dd></div>
              <div><dt className="text-xs">Salida</dt><dd className="cl-cifra font-semibold text-[var(--tinta)]">{marcaje?.salida ? hora(marcaje.salida) : "Pendiente"}</dd></div>
            </dl>
            {!verificado && (
              <form className="grid gap-3 sm:grid-cols-[minmax(0,14rem)_auto] sm:items-end" onSubmit={(ev) => { ev.preventDefault(); verificar(pin); }}>
                <Campo rotulo="PIN personal de 4 dígitos"><input type="password" inputMode="numeric" maxLength={4} pattern="[0-9]{4}" value={pin} onChange={(x) => { setPin(x.target.value.replace(/\D/g, "")); setErrorPin(false); }} autoComplete="off" /></Campo>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={pin.length !== 4} className="cl-boton"><KeyRound size={16} strokeWidth={1.5} aria-hidden /> Verificar PIN</button>
                  <button type="button" onClick={() => { setPin(e.pin); verificar(e.pin); }} className="cl-boton cl-boton-linea">Autocompletar PIN demo</button>
                </div>
                {errorPin && <p className="text-xs text-[var(--rojo)] sm:col-span-2" role="alert">PIN incorrecto.</p>}
              </form>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={!!marcaje || !verificado || !e.gps} onClick={() => { const m = a.marcarEntrada(e.id, "Llegada automática por geocerca"); setAviso(`Entrada ${hora(m.entrada)} registrada por perímetro GPS.`); }} className="cl-boton cl-boton-verde"><Crosshair size={16} strokeWidth={1.5} aria-hidden /> Llegada automática GPS</button>
              <button type="button" disabled={!!marcaje || !verificado} onClick={() => { const m = a.marcarEntrada(e.id, "Entrada manual"); setAviso(`Entrada manual ${hora(m.entrada)} registrada.`); }} className="cl-boton cl-boton-linea"><MapPin size={16} strokeWidth={1.5} aria-hidden /> Entrada manual</button>
              <button type="button" disabled={!verificado || !marcaje || !!marcaje.salida} onClick={() => { const h = a.marcarSalida(e.id); if (h !== null) setAviso(`Salida registrada: ${duracion(h)} trabajadas.`); }} className="cl-boton cl-boton-linea"><LogOut size={16} strokeWidth={1.5} aria-hidden /> Marcar salida</button>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--borde)] pt-3">
              <button type="button" onClick={bloquear} className="cl-boton cl-boton-linea cl-boton-chico"><ShieldAlert size={14} strokeWidth={1.5} aria-hidden /> Simular cambio de dispositivo</button>
              <label className="cl-interruptor"><input type="checkbox" role="switch" checked={!e.gps} onChange={(x) => a.cambiarGps(e.id, !x.target.checked)} /><span className="flex items-center gap-1"><MapPinOff size={14} strokeWidth={1.5} aria-hidden /> Simular pérdida de GPS</span></label>
            </div>
            {!e.gps && <p className="cl-aviso" data-tono="rojo">GPS apagado. El jefe fue alertado y la llegada automática está deshabilitada.</p>}
            {!verificado && <p className="text-xs">Verifique su PIN para habilitar el marcaje y las evidencias.</p>}
          </div>
        </section>

        <section className="cl-tarjeta" aria-label="Checklist técnico">
          <div className="cl-titulo">
            <div><h2 className="cl-h2">{lista === "instalacion" ? `Orden de trabajo, ${proyecto.nombre}` : `Migración de servidores, ${proyecto.cliente}`}</h2><p className="text-xs"><span className="cl-cifra">{avance.hechas} de {avance.total}</span> pasos completados</p></div>
            <strong className="cl-cifra text-xl text-[var(--tinta)]">{avance.porcentaje}%</strong>
          </div>
          <div className="cl-cuerpo grid gap-4">
            <div className="cl-subtabs" role="tablist" aria-label="Tipo de checklist">
              <button type="button" role="tab" aria-pressed={lista === "instalacion"} onClick={() => setLista("instalacion")} className="cl-vista">Instalación CCTV / Redes</button>
              <button type="button" role="tab" aria-pressed={lista === "migracion"} onClick={() => setLista("migracion")} className="cl-vista">Migración de Servidores</button>
            </div>
            <Barra valor={avance.porcentaje} />
            <ul className="grid gap-2">
              {avance.propias.map((t, i) => {
                const anteriorHecha = lista === "instalacion" || i === 0 || !!avance.propias[i - 1].hechaTs;
                const siguienteHecha = lista === "migracion" && !!avance.propias[i + 1]?.hechaTs;
                const esFirma = lista === "migracion" && i === avance.propias.length - 1;
                const bloqueada = !verificado || !anteriorHecha || siguienteHecha || (esFirma && !t.hechaTs && !firmante.trim());
                return (
                  <li key={t.id} className="grid gap-2">
                    <label className="cl-fila cursor-pointer">
                      <span className="flex min-w-0 items-center gap-3">
                        <input type="checkbox" className="h-4 w-4 shrink-0 accent-[var(--verde)]" checked={!!t.hechaTs} disabled={bloqueada} onChange={(x) => a.completarTarea(t.id, e.id, x.target.checked, esFirma ? firmante.trim() : undefined)} />
                        <span className={t.hechaTs ? "text-[var(--texto)] line-through" : "font-semibold text-[var(--tinta)]"}>{t.titulo}</span>
                      </span>
                      {t.hechaTs ? <Sello tono="verde">{hora(t.hechaTs)}, {t.firmante ?? t.hechaPor?.split(" ")[0]}</Sello> : <span className="flex items-center gap-1 text-xs"><Circle size={12} strokeWidth={1.5} aria-hidden /> {anteriorHecha ? "Pendiente" : "Bloqueado"}</span>}
                    </label>
                    {esFirma && !t.hechaTs && anteriorHecha && <Campo rotulo="Nombre de quien firma por el cliente"><input value={firmante} onChange={(x) => setFirmante(x.target.value)} placeholder="Ejemplo: Ing. Marco Estrada, Torre Zona 10" /></Campo>}
                  </li>
                );
              })}
            </ul>
            <p className="flex items-center gap-2 text-xs"><ListChecks size={14} strokeWidth={1.5} aria-hidden /> {lista === "migracion" ? "Cada paso se desbloquea al completar el anterior." : "El avance se actualiza al instante en el panel del administrador."}</p>
          </div>
        </section>

        <section className="cl-tarjeta" aria-label="Evidencia de trabajo">
          <div className="cl-titulo"><h2 className="cl-h2">Evidencia fotográfica de trabajo</h2><span className="cl-cifra text-xs">+{q(BONO_EVIDENCIA)} por entrega</span></div>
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
            <button type="button" onClick={() => archivo.current?.click()} className="cl-boton cl-boton-linea justify-self-start"><Upload size={16} strokeWidth={1.5} aria-hidden /> {subida ? `Foto cargada: ${subida.nombre}` : "Subir foto propia"}</button>
            <Campo rotulo="Descripción del avance"><textarea value={nota} onChange={(x) => setNota(x.target.value)} placeholder="Ejemplo: 24 puntos ponchados en rack principal" /></Campo>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" disabled={!marcaje || !verificado} onClick={enviarEvidencia} className="cl-boton"><Camera size={16} strokeWidth={1.5} aria-hidden /> Enviar evidencia</button>
              {(!marcaje || !verificado) && <p className="text-xs">Verifique su PIN y marque la entrada para publicar evidencias.</p>}
            </div>
            <div className="border-t border-[var(--borde)] pt-3">
              <h3 className="mb-2 text-sm">Enviadas hoy, <span className="cl-cifra">{enviadasHoy.length}</span></h3>
              {enviadasHoy.length ? (
                <ul className="flex gap-3 overflow-x-auto pb-1">
                  {enviadasHoy.map((f) => (
                    <li key={f.id} className="w-36 shrink-0">
                      <img src={f.foto} alt={f.tipo} className="aspect-video w-full rounded object-cover" />
                      <p className="cl-cifra mt-1 text-xs">{momentoDe(f.ts)}</p>
                      <p className="line-clamp-2 text-xs text-[var(--tinta)]">{f.nota}</p>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-xs">Aún no ha enviado evidencias hoy.</p>}
            </div>
          </div>
        </section>
      </div>

      <div className="grid min-w-0 content-start gap-6 lg:col-span-5">
        <MiPago a={a} e={e} />
        <MiUnidad a={a} e={e} alAvisar={setAviso} />
        <MisMateriales a={a} e={e} alAvisar={setAviso} />
        <MisSolicitudes a={a} e={e} alAvisar={setAviso} />
        <ChatOficina a={a} e={e} />
      </div>
    </div>
  );
}
