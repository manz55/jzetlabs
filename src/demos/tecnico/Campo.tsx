import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { Campo } from "./Comunes";
import { BONO_EVIDENCIA, coordenadas, hora, km } from "./modelos";
import { FOTOS_MUESTRA, PROYECTOS, restantes, type Almacen } from "./store";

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

function Marcaje({ a }: { a: Almacen }) {
  const [colaboradorId, setColaboradorId] = useState("c1");
  const [proyectoId, setProyectoId] = useState(() => a.colaboradores.find((c) => c.id === "c1")!.proyectoId);
  const [foto, setFoto] = useState<Foto | null>(null);
  const [nota, setNota] = useState("");
  const [resultado, setResultado] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const archivo = useRef<HTMLInputElement>(null);

  const elegirColaborador = (id: string) => {
    setColaboradorId(id);
    setProyectoId(a.colaboradores.find((c) => c.id === id)!.proyectoId);
    setResultado(null);
  };
  const subir = async (f?: File) => {
    if (!f) return;
    try {
      setFoto({ foto: await reducir(f), tipo: "Foto del colaborador" });
      setError(null);
    } catch {
      setError("No se pudo leer esa imagen. Pruebe con otra foto.");
    }
  };
  const registrar = () => {
    if (!foto) return;
    const r = a.registrarEntradaYEvidencia(colaboradorId, proyectoId, nota.trim(), foto.foto, foto.tipo);
    const nombre = a.colaboradores.find((c) => c.id === colaboradorId)!.nombre;
    setResultado(
      `${nombre}: ${r.yaEstaba ? `entrada ya registrada a las ${hora(r.ts)}` : `entrada a las ${hora(r.ts)}${r.tarde ? ", con tardanza" : ""}, GPS ${coordenadas(r.lat, r.lon)}`}. Evidencia enviada, suma +Q${BONO_EVIDENCIA} de bono.`,
    );
    setFoto(null);
    setNota("");
  };

  return (
    <section className="cl-tarjeta min-w-0">
      <div className="cl-titulo"><h2 className="cl-h2">Marcaje GPS y reporte de evidencia</h2></div>
      <div className="cl-cuerpo grid gap-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Campo rotulo="Colaborador">
            <select value={colaboradorId} onChange={(e) => elegirColaborador(e.target.value)}>
              {a.colaboradores.map((c) => <option key={c.id} value={c.id}>{c.nombre}{c.entrada ? ", en sitio" : ", en ruta"}</option>)}
            </select>
          </Campo>
          <Campo rotulo="Proyecto">
            <select value={proyectoId} onChange={(e) => setProyectoId(e.target.value)}>
              {PROYECTOS.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </Campo>
        </div>
        <div className="cl-muestras">
          {FOTOS_MUESTRA.map((m) => (
            <button key={m.id} type="button" aria-pressed={foto?.foto === m.foto} onClick={() => setFoto({ foto: m.foto, tipo: m.nombre })}>
              <img src={m.foto} alt="" />
              <span>{m.nombre}</span>
            </button>
          ))}
        </div>
        <input ref={archivo} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { void subir(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" onClick={() => archivo.current?.click()} className="cl-boton cl-boton-linea"><ImagePlus size={16} strokeWidth={1.5} aria-hidden /> Subir foto desde el equipo</button>
        {foto && !FOTOS_MUESTRA.some((m) => m.foto === foto.foto) && <img src={foto.foto} alt="Vista previa de la foto elegida" className="aspect-video w-full rounded object-cover" />}
        {error && <p className="text-xs font-semibold text-[var(--rojo)]">{error}</p>}
        <Campo rotulo="Nota técnica"><textarea value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Qué se dejó instalado, probado o entregado" /></Campo>
        <button type="button" disabled={!foto} onClick={registrar} className="cl-boton cl-boton-verde">Registrar entrada y evidencia</button>
        {resultado && <p className="cl-aviso" role="status">{resultado}</p>}
      </div>
    </section>
  );
}

function Kilometraje({ a }: { a: Almacen }) {
  const [vehiculoId, setVehiculoId] = useState(a.vehiculos[0].id);
  const vehiculo = a.vehiculos.find((v) => v.id === vehiculoId)!;
  const [kmFinal, setKmFinal] = useState(String(vehiculo.km + 190));
  const [resultado, setResultado] = useState<string | null>(null);
  const valor = Number(kmFinal);
  const valido = Number.isInteger(valor) && valor >= vehiculo.km;

  const elegir = (id: string) => {
    setVehiculoId(id);
    setKmFinal(String(a.vehiculos.find((v) => v.id === id)!.km + 190));
    setResultado(null);
  };
  const guardar = () => {
    const r = a.registrarKilometraje(vehiculoId, valor);
    setResultado(r.alerta ? `${r.nombre} ${r.placa}: ${r.restantes > 0 ? `faltan ${km(r.restantes)} para el servicio` : `pasó el servicio por ${km(-r.restantes)}`}. Alerta de taller activa en el Resumen General.` : `${r.nombre} ${r.placa}: kilometraje guardado en ${km(valor)}.`);
  };

  return (
    <section className="cl-tarjeta min-w-0 self-start">
      <div className="cl-titulo"><h2 className="cl-h2">Registro rápido de kilometraje de ruta</h2></div>
      <div className="cl-cuerpo grid gap-4">
        <Campo rotulo="Vehículo">
          <select value={vehiculoId} onChange={(e) => elegir(e.target.value)}>
            {a.vehiculos.map((v) => <option key={v.id} value={v.id}>{v.nombre}, {v.placa}</option>)}
          </select>
        </Campo>
        <p className="text-xs">Kilometraje actual: <b className="text-[var(--marino)]">{km(vehiculo.km)}</b>. Próximo servicio a los <b className="text-[var(--marino)]">{km(vehiculo.proximo)}</b>.</p>
        <Campo rotulo="Nuevo kilometraje"><input type="number" inputMode="numeric" min={vehiculo.km} value={kmFinal} onChange={(e) => { setKmFinal(e.target.value); setResultado(null); }} /></Campo>
        {!valido && <p className="text-xs font-semibold text-[var(--rojo)]">El kilometraje no puede ser menor al actual.</p>}
        <button type="button" disabled={!valido} onClick={guardar} className="cl-boton">Guardar kilometraje</button>
        {resultado && <p className="cl-aviso" role="status">{resultado}</p>}
        <p className="text-xs">Restan {km(Math.max(0, restantes(vehiculo)))} para el servicio de este vehículo.</p>
      </div>
    </section>
  );
}

export default function RegistroCampo({ a }: { a: Almacen }) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <Marcaje a={a} />
      <Kilometraje a={a} />
    </div>
  );
}
