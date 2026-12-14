import { useRef, useState } from "react";
import { Check, ImagePlus, MapPin, Navigation } from "lucide-react";
import { Campo, Sello } from "./Comunes";
import { FOTOS_MUESTRA, PUNTOS, BONO_EVIDENCIA, buscarPunto, coordenadas, hora, km, momentoDe } from "./datos";
import type { Controles } from "./estado";

type Foto = { foto: string; tipo: string };

const reducir = (archivo: File) =>
  new Promise<string>((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onerror = () => rechazar(lector.error);
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => rechazar(new Error("imagen"));
      img.onload = () => {
        const escala = Math.min(1, 800 / Math.max(img.width, img.height));
        const lienzo = document.createElement("canvas");
        lienzo.width = Math.round(img.width * escala);
        lienzo.height = Math.round(img.height * escala);
        lienzo.getContext("2d")!.drawImage(img, 0, 0, lienzo.width, lienzo.height);
        resolver(lienzo.toDataURL("image/jpeg", 0.75));
      };
      img.src = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  });

function PasoVehiculo({ b, colaboradorId, bloqueado, avisar }: { b: Controles; colaboradorId: string; bloqueado: boolean; avisar: (t: string) => void }) {
  const asignado = b.vehiculos.find((v) => v.pilotoId === colaboradorId) ?? b.vehiculos[0];
  const [vehiculoId, setVehiculoId] = useState(asignado.id);
  const vehiculo = b.vehiculos.find((v) => v.id === vehiculoId)!;
  const [kmFinal, setKmFinal] = useState(String(vehiculo.km + 190));
  const [guardado, setGuardado] = useState<string | null>(null);
  const valor = Number(kmFinal);
  const valido = Number.isInteger(valor) && valor >= vehiculo.km;

  const elegir = (id: string) => {
    setVehiculoId(id);
    setKmFinal(String(b.vehiculos.find((v) => v.id === id)!.km + 190));
    setGuardado(null);
  };
  const guardar = () => {
    const r = b.registrarKilometraje(colaboradorId, vehiculoId, valor);
    setGuardado(r.texto);
    avisar(r.cruza ? `Alerta enviada a Gerencia: ${r.texto}` : `Kilometraje guardado: ${vehiculo.nombre} ${km(valor)}.`);
  };

  return (
    <section className="co-paso" data-bloqueado={bloqueado ? "" : undefined}>
      <div className="flex items-center gap-3"><span className="co-paso-numero" data-hecho={guardado ? "" : undefined}>{guardado ? <Check size={15} aria-hidden /> : 2}</span><h2 className="co-h2">Vehículo y kilometraje</h2></div>
      <Campo rotulo="Vehículo asignado">
        <select value={vehiculoId} disabled={bloqueado} onChange={(e) => elegir(e.target.value)}>
          {b.vehiculos.map((v) => <option key={v.id} value={v.id}>{v.nombre}, {v.placa}</option>)}
        </select>
      </Campo>
      <p className="text-sm">Kilometraje actual: <b className="text-[var(--tinta)]">{km(vehiculo.km)}</b>. Próximo servicio a los <b className="text-[var(--tinta)]">{km(vehiculo.proximo)}</b>.</p>
      <Campo rotulo="Kilometraje final de ruta">
        <input type="number" inputMode="numeric" min={vehiculo.km} value={kmFinal} disabled={bloqueado} onChange={(e) => { setKmFinal(e.target.value); setGuardado(null); }} />
      </Campo>
      {!valido && !bloqueado && <p className="text-xs font-semibold text-[var(--rojo)]">El kilometraje final no puede ser menor al actual.</p>}
      <button type="button" disabled={bloqueado || !valido} onClick={guardar} className="co-boton">Guardar kilometraje</button>
      {guardado && <p className="text-sm font-semibold text-[var(--tinta)]">{guardado}</p>}
    </section>
  );
}

function PasoEvidencia({ b, colaboradorId, bloqueado, avisar }: { b: Controles; colaboradorId: string; bloqueado: boolean; avisar: (t: string) => void }) {
  const [foto, setFoto] = useState<Foto | null>(null);
  const [nota, setNota] = useState("");
  const [enviada, setEnviada] = useState(false);
  const archivo = useRef<HTMLInputElement>(null);
  const colaborador = b.colaboradores.find((c) => c.id === colaboradorId)!;

  const subir = async (f?: File) => {
    if (!f) return;
    try {
      setFoto({ foto: await reducir(f), tipo: "Foto del colaborador" });
      setEnviada(false);
    } catch {
      avisar("No se pudo leer esa imagen. Pruebe con otra foto.");
    }
  };
  const enviar = () => {
    if (!foto) return;
    b.enviarEvidencia(colaboradorId, nota.trim(), foto.foto, foto.tipo);
    avisar(`Evidencia enviada a Gerencia: ${colaborador.nombre}. Suma +Q${BONO_EVIDENCIA} de bono.`);
    setEnviada(true);
    setFoto(null);
    setNota("");
  };

  return (
    <section className="co-paso" data-bloqueado={bloqueado ? "" : undefined}>
      <div className="flex items-center gap-3"><span className="co-paso-numero" data-hecho={enviada ? "" : undefined}>{enviada ? <Check size={15} aria-hidden /> : 3}</span><h2 className="co-h2">Foto de evidencia</h2></div>
      <div className="co-muestras">
        {FOTOS_MUESTRA.map((m) => (
          <button key={m.id} type="button" disabled={bloqueado} aria-pressed={foto?.foto === m.foto} onClick={() => { setFoto({ foto: m.foto, tipo: m.nombre }); setEnviada(false); }}>
            <img src={m.foto} alt="" />
            <span>{m.nombre}</span>
          </button>
        ))}
      </div>
      <input ref={archivo} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { void subir(e.target.files?.[0]); e.target.value = ""; }} />
      <button type="button" disabled={bloqueado} onClick={() => archivo.current?.click()} className="co-boton co-boton-linea"><ImagePlus size={17} strokeWidth={1.5} aria-hidden /> Subir foto del teléfono</button>
      {foto && !FOTOS_MUESTRA.some((m) => m.foto === foto.foto) && <img src={foto.foto} alt="Vista previa de la foto elegida" className="aspect-[4/3] w-full rounded-xl object-cover" />}
      <Campo rotulo="Nota breve">
        <textarea value={nota} disabled={bloqueado} onChange={(e) => setNota(e.target.value)} placeholder="Qué se dejó terminado o entregado" />
      </Campo>
      <button type="button" disabled={bloqueado || !foto} onClick={enviar} className="co-boton co-boton-verde">Enviar evidencia</button>
      {enviada && <p className="text-sm font-semibold text-[var(--verde)]">Evidencia recibida. Ya aparece en el Dashboard General.</p>}
    </section>
  );
}

export default function AppCampo({ b, avisar }: { b: Controles; avisar: (texto: string) => void }) {
  const [id, setId] = useState("c1");
  const [puntoId, setPuntoId] = useState(() => b.colaboradores.find((c) => c.id === "c1")!.puntoId);
  const [sello, setSello] = useState<{ lat: number; lon: number; ts: number } | null>(null);
  const colaborador = b.colaboradores.find((c) => c.id === id)!;
  const marcado = colaborador.entrada !== undefined;
  const punto = buscarPunto(marcado ? colaborador.puntoId : puntoId);

  const cambiarPerfil = (nuevo: string) => {
    setId(nuevo);
    setPuntoId(b.colaboradores.find((c) => c.id === nuevo)!.puntoId);
    setSello(null);
  };
  const marcar = () => {
    const r = b.marcarEntrada(id, puntoId, buscarPunto(puntoId));
    setSello(r);
    avisar(`Notificación enviada a Gerencia: ${colaborador.nombre} llegó a ${buscarPunto(puntoId).nombre}${r.tarde ? ", con tardanza" : ""}.`);
  };

  return (
    <main className="mx-auto min-h-[80vh] max-w-md px-4 py-6">
      <div className="co-telefono">
        <header className="grid gap-3 border-b border-[var(--borde)] bg-[var(--fondo)] p-5">
          <div>
            <p className="co-sobre">App del colaborador</p>
            <h1 className="co-h1 !text-xl">{colaborador.nombre}</h1>
            <p className="text-sm">{colaborador.cargo}</p>
          </div>
          <Campo rotulo="Perfil de prueba">
            <select value={id} onChange={(e) => cambiarPerfil(e.target.value)}>
              <option value="c1">Carlos Mendoza, Técnico de Campo</option>
              <option value="c2">Luis Hernández, Piloto y Soporte</option>
            </select>
          </Campo>
          <Campo rotulo="Punto asignado">
            <select value={marcado ? colaborador.puntoId : puntoId} disabled={marcado} onChange={(e) => setPuntoId(e.target.value)}>
              {PUNTOS.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </Campo>
        </header>

        <section className="co-paso">
          <div className="flex items-center gap-3"><span className="co-paso-numero" data-hecho={marcado ? "" : undefined}>{marcado ? <Check size={15} aria-hidden /> : 1}</span><h2 className="co-h2">Marcaje de entrada con GPS</h2></div>
          {marcado ? (
            <div className="grid gap-2 rounded-xl bg-[var(--verde-suave)] p-4 text-sm">
              <Sello tono="verde">En sitio (GPS verificado)</Sello>
              <p className="flex items-center gap-2 text-[var(--tinta)]"><MapPin size={15} strokeWidth={1.5} aria-hidden />{punto.nombre}</p>
              <p>Entrada: <b className="text-[var(--tinta)]">{sello ? momentoDe(sello.ts) : momentoDe(colaborador.entrada!)}</b>{colaborador.tarde ? ", llegada tardía" : ""}</p>
              <p>Coordenadas: <b className="text-[var(--tinta)]">{coordenadas(colaborador.lat ?? punto.lat, colaborador.lon ?? punto.lon)}</b></p>
              <p className="text-xs">Marcada a las {hora(colaborador.entrada!)} dentro de la geocerca de {punto.nombre}.</p>
            </div>
          ) : (
            <>
              <p className="text-sm">El sistema valida que el teléfono esté dentro de la geocerca de {punto.nombre} antes de aceptar el marcaje.</p>
              <button type="button" onClick={marcar} className="co-boton co-boton-verde co-boton-grande"><Navigation size={18} strokeWidth={1.5} aria-hidden /> Marcar entrada en sitio</button>
            </>
          )}
        </section>

        <PasoVehiculo key={`v-${id}`} b={b} colaboradorId={id} bloqueado={!marcado} avisar={avisar} />
        <PasoEvidencia key={`e-${id}`} b={b} colaboradorId={id} bloqueado={!marcado} avisar={avisar} />
      </div>
      {!marcado && <p className="mt-3 text-center text-xs">Los pasos 2 y 3 se habilitan al marcar la entrada.</p>}
    </main>
  );
}
