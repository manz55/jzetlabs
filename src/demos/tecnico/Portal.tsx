import { useRef, useState } from "react";
import { Camera, CheckCircle2, Clock, Crosshair, LogOut, MapPin, Package, Truck, Upload, UserCheck } from "lucide-react";
import { BONO_EVIDENCIA, BONO_PUNTUALIDAD, RADIO_PERIMETRO, coordenadas, duracion, hora, km, momentoDe, q } from "./modelos";
import { CATALOGO_MATERIAL, FOTOS_MUESTRA, buscarProyecto, estadoVehiculo, restantes, type Almacen } from "./store";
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

export default function Portal({ a }: { a: Almacen }) {
  const [id, setId] = useState("c1");
  const c = a.colaboradores.find((x) => x.id === id)!;
  const proyecto = buscarProyecto(c.proyectoId);
  const marcaje = a.marcajeDe(c.id);
  const vehiculo = a.vehiculoDe(c);
  const [aviso, setAviso] = useState("");
  const [nota, setNota] = useState("");
  const [muestra, setMuestra] = useState<string>(FOTOS_MUESTRA[0].id);
  const [subida, setSubida] = useState<{ foto: string; nombre: string } | null>(null);
  const [material, setMaterial] = useState<string>(CATALOGO_MATERIAL[0].id);
  const [kmFinal, setKmFinal] = useState("");
  const [gasto, setGasto] = useState("");
  const [falla, setFalla] = useState(false);
  const [detalleFalla, setDetalleFalla] = useState("");
  const archivo = useRef<HTMLInputElement>(null);

  const cambiar = (nuevo: string) => {
    setId(nuevo);
    setAviso("");
    setKmFinal("");
    setGasto("");
    setFalla(false);
    setSubida(null);
  };

  const sinSalida = marcaje && !marcaje.salida;
  const enviarEvidencia = () => {
    const base = subida ?? FOTOS_MUESTRA.find((f) => f.id === muestra)!;
    a.enviarEvidencia(c.id, nota.trim() || "Avance registrado en sitio.", base.foto, "nombre" in base ? base.nombre : "Foto de campo");
    setNota("");
    setSubida(null);
    setAviso(`Evidencia publicada en ${proyecto.codigo}. Bono de ${q(BONO_EVIDENCIA)} acreditado.`);
  };

  const guardarBitacora = () => {
    if (!vehiculo) return;
    const r = a.guardarBitacora(c.id, vehiculo.id, kmFinal ? Number(kmFinal) : null, Number(gasto) || 0, falla ? detalleFalla.trim() || "Falla mecánica reportada desde campo" : "");
    setKmFinal("");
    setGasto("");
    setFalla(false);
    setDetalleFalla("");
    setAviso(r.alerta ? "Bitácora guardada. Se avisó al administrador de mantenimiento." : "Bitácora guardada y odómetro actualizado.");
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="grid min-w-0 content-start gap-6 xl:col-span-7">
        <section className="cl-tarjeta">
          <div className="cl-titulo">
            <h2 className="cl-h2">Colaborador y proyecto</h2>
            {marcaje ? <Sello tono="verde">En sitio</Sello> : <Sello tono="ambar">Sin marcaje hoy</Sello>}
          </div>
          <div className="cl-cuerpo grid gap-4 sm:grid-cols-2">
            <Campo rotulo="Colaborador">
              <select value={id} onChange={(e) => cambiar(e.target.value)}>
                {a.colaboradores.map((x) => (
                  <option key={x.id} value={x.id}>{x.nombre}, {x.cargo}</option>
                ))}
              </select>
            </Campo>
            <div>
              <p className="text-xs font-semibold text-[var(--marino)]">Proyecto asignado</p>
              <p className="mt-1 text-[var(--marino)]">{proyecto.codigo}, {proyecto.cliente}</p>
              <p className="text-xs">{proyecto.nombre}</p>
            </div>
          </div>
        </section>

        <section className="cl-tarjeta">
          <div className="cl-titulo">
            <h2 className="cl-h2">Perímetro GPS</h2>
            <span className="text-xs">Radio de {RADIO_PERIMETRO} m</span>
          </div>
          <div className="cl-cuerpo grid gap-4">
            <dl className="grid gap-4 sm:grid-cols-3">
              <div><dt className="text-xs">Coordenadas de la obra</dt><dd className="font-semibold text-[var(--marino)]">{coordenadas(proyecto.lat, proyecto.lon)}</dd></div>
              <div><dt className="text-xs">Hora actual</dt><dd className="font-semibold text-[var(--marino)]">{hora(Date.now())}</dd></div>
              <div><dt className="text-xs">Bono de puntualidad</dt><dd className="font-semibold text-[var(--marino)]">{q(BONO_PUNTUALIDAD)}</dd></div>
            </dl>
            {marcaje && (
              <div className="cl-aviso" data-tono={marcaje.tarde ? "ambar" : undefined}>
                <UserCheck size={14} strokeWidth={1.5} className="mr-1 inline" aria-hidden />
                {marcaje.origen}, {momentoDe(marcaje.entrada)}, {coordenadas(marcaje.lat, marcaje.lon)}
                {marcaje.tarde ? ", llegada tardía" : ", a tiempo"}
                {marcaje.salida && `. Salida ${hora(marcaje.salida)}, ${duracion(marcaje.horasTrabajadas ?? 0)} trabajadas, ${marcaje.horasExtra ?? 0} h extra`}
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={!!marcaje} onClick={() => { const m = a.marcarLlegada(c.id, "Llegada automática por geocerca"); setAviso(`Entrada ${hora(m.entrada)} registrada por geocerca. Administrador notificado.`); }} className="cl-boton cl-boton-verde">
                <Crosshair size={16} strokeWidth={1.5} aria-hidden /> Simular llegada automática por perímetro GPS
              </button>
              <button type="button" disabled={!!marcaje} onClick={() => { const m = a.marcarLlegada(c.id, "Llegada manual"); setAviso(`Entrada manual ${hora(m.entrada)} registrada. Sin bono de puntualidad.`); }} className="cl-boton cl-boton-linea">
                <MapPin size={16} strokeWidth={1.5} aria-hidden /> Marcar llegada manual
              </button>
              <button type="button" disabled={!sinSalida} onClick={() => { const r = a.marcarSalida(c.id); if (r) setAviso(`Salida registrada: ${duracion(r.horasTrabajadas)} trabajadas y ${r.horasExtra} h extra.`); }} className="cl-boton cl-boton-linea">
                <LogOut size={16} strokeWidth={1.5} aria-hidden /> Marcar salida de obra
              </button>
            </div>
          </div>
        </section>

        <section className="cl-tarjeta">
          <div className="cl-titulo">
            <h2 className="cl-h2">Foto de evidencia</h2>
            <span className="text-xs">+{q(BONO_EVIDENCIA)} por evidencia</span>
          </div>
          <div className="cl-cuerpo grid gap-4">
            <div className="cl-muestras" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              {FOTOS_MUESTRA.map((f) => (
                <button key={f.id} type="button" aria-pressed={!subida && muestra === f.id} onClick={() => { setMuestra(f.id); setSubida(null); }}>
                  <img src={f.foto} alt={f.nombre} />
                  <span>{f.nombre}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input ref={archivo} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setSubida({ foto: await reducir(f), nombre: f.name }); e.target.value = ""; }} />
              <button type="button" onClick={() => archivo.current?.click()} className="cl-boton cl-boton-linea">
                <Upload size={16} strokeWidth={1.5} aria-hidden /> Subir foto propia
              </button>
              {subida && <span className="text-xs text-[var(--marino)]">Foto cargada: {subida.nombre}</span>}
            </div>
            <Campo rotulo="Nota técnica">
              <textarea value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ejemplo: 24 puntos ponchados y certificados en rack principal" />
            </Campo>
            <div><button type="button" disabled={!marcaje} onClick={enviarEvidencia} className="cl-boton"><Camera size={16} strokeWidth={1.5} aria-hidden /> Enviar evidencia al proyecto</button></div>
            {!marcaje && <p className="text-xs">Marque la llegada para publicar evidencias.</p>}
          </div>
        </section>

        <section className="cl-tarjeta">
          <div className="cl-titulo"><h2 className="cl-h2">Solicitud rápida de material</h2></div>
          <div className="cl-cuerpo flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1 basis-64">
              <Campo rotulo="Material">
                <select value={material} onChange={(e) => setMaterial(e.target.value)}>
                  {CATALOGO_MATERIAL.map((m) => <option key={m.id} value={m.id}>{m.nombre}, {q(m.costo)}</option>)}
                </select>
              </Campo>
            </div>
            <button type="button" onClick={() => { const o = a.solicitarMaterial(c.id, material); setAviso(`Orden urgente enviada a ${o.proveedor}.`); }} className="cl-boton">
              <Package size={16} strokeWidth={1.5} aria-hidden /> Pedir material urgente
            </button>
          </div>
        </section>
      </div>

      <div className="grid min-w-0 content-start gap-6 xl:col-span-5">
        {aviso && <p className="cl-aviso" role="status"><CheckCircle2 size={14} strokeWidth={1.5} className="mr-1 inline" aria-hidden />{aviso}</p>}
        <section className="cl-tarjeta">
          <div className="cl-titulo">
            <h2 className="cl-h2">Bitácora del vehículo</h2>
            {vehiculo && <Sello tono={estadoVehiculo(vehiculo) === "Operativo" ? "verde" : "ambar"}>{estadoVehiculo(vehiculo)}</Sello>}
          </div>
          {vehiculo ? (
            <div className="cl-cuerpo grid gap-4">
              <div>
                <p className="flex items-center gap-2 font-semibold text-[var(--marino)]"><Truck size={16} strokeWidth={1.5} aria-hidden /> {vehiculo.nombre}, {vehiculo.placa}</p>
                <p className="text-xs">Kilometraje actual {km(vehiculo.km)}. Próximo servicio a {km(vehiculo.proximo)}, restan {km(Math.max(0, restantes(vehiculo)))}.</p>
              </div>
              {vehiculo.enTaller ? (
                <p className="text-sm">El vehículo está en taller. No admite registros de ruta.</p>
              ) : (
                <>
                  <div className="flex items-end gap-2">
                    <div className="min-w-0 flex-1"><Campo rotulo="Kilometraje final de ruta"><input type="number" inputMode="numeric" min={vehiculo.km} value={kmFinal} onChange={(e) => setKmFinal(e.target.value)} placeholder={String(vehiculo.km)} /></Campo></div>
                    <button type="button" onClick={() => setKmFinal(String(vehiculo.km + 180))} className="cl-boton cl-boton-linea">+180 km</button>
                  </div>
                  <Campo rotulo="Combustible cargado (Q)"><input type="number" inputMode="decimal" min={0} value={gasto} onChange={(e) => setGasto(e.target.value)} placeholder="0" /></Campo>
                  <label className="flex items-center gap-2 text-sm text-[var(--marino)]"><input type="checkbox" checked={falla} onChange={(e) => setFalla(e.target.checked)} /> Reportar falla mecánica</label>
                  {falla && <Campo rotulo="Descripción de la falla"><input value={detalleFalla} onChange={(e) => setDetalleFalla(e.target.value)} placeholder="Ejemplo: ruido en frenos delanteros" /></Campo>}
                  <div><button type="button" disabled={!kmFinal && !gasto && !falla} onClick={guardarBitacora} className="cl-boton"><Clock size={16} strokeWidth={1.5} aria-hidden /> Guardar bitácora</button></div>
                </>
              )}
            </div>
          ) : (
            <p className="cl-cuerpo text-sm">Este colaborador no tiene vehículo asignado.</p>
          )}
        </section>
      </div>
    </div>
  );
}
