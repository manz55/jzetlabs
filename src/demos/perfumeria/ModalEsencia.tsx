import { useState, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { Modal } from "@/components/Modal";
import { Campo, Pildoras } from "./Comunes";
import { FAMILIAS, FOTOS_MUESTRA, NOMBRE_TIPO, PRESENTACIONES, type Familia, type Tipo } from "./datos";
import type { Controles } from "./estado";
import { reducirImagen } from "./fotos";

const TIPOS = [NOMBRE_TIPO.perfume, NOMBRE_TIPO.hogar] as const;

function Formulario({ b, alGuardar }: { b: Controles; alGuardar: () => void }) {
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState<Tipo>("perfume");
  const [familia, setFamilia] = useState<Familia>("Amaderado");
  const [notas, setNotas] = useState("");
  const [precios, setPrecios] = useState(["", "", ""]);
  const [stock, setStock] = useState("300");
  const [subida, setSubida] = useState<string | null>(null);
  const [muestra, setMuestra] = useState(FOTOS_MUESTRA[0].foto);
  const [errorFoto, setErrorFoto] = useState(false);
  const foto = subida ?? muestra;

  const elegirArchivo = async (archivo?: File) => {
    if (!archivo) return;
    setErrorFoto(false);
    try {
      setSubida(await reducirImagen(archivo));
    } catch {
      setErrorFoto(true);
    }
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    b.subirEsencia({
      nombre: nombre.trim(),
      tipo,
      familia,
      notas: notas.trim(),
      precios: precios.map(Number) as [number, number, number],
      stockMl: Number(stock),
      foto,
    });
    alGuardar();
  };

  return (
    <form onSubmit={enviar} className="grid gap-4">
      <Campo rotulo="Nombre"><input required value={nombre} onChange={(e) => setNombre(e.target.value)} /></Campo>
      <div className="grid gap-2">
        <p className="ae-rotulo">Categoría</p>
        <Pildoras nombre="Categoría" opciones={TIPOS} actual={NOMBRE_TIPO[tipo]} alElegir={(v) => setTipo(v === NOMBRE_TIPO.perfume ? "perfume" : "hogar")} />
        <Pildoras nombre="Familia olfativa" opciones={FAMILIAS} actual={familia} alElegir={setFamilia} />
      </div>
      <Campo rotulo="Notas principales"><input required placeholder="Sándalo, cardamomo y ámbar" value={notas} onChange={(e) => setNotas(e.target.value)} /></Campo>
      <div className="grid gap-2">
        <p className="ae-rotulo">Precios en quetzales</p>
        <div className="grid grid-cols-3 gap-3">
          {PRESENTACIONES[tipo].map((m, i) => (
            <Campo key={m} rotulo={`${m} ml`}>
              <input required type="number" min={1} inputMode="numeric" value={precios[i]} onChange={(e) => setPrecios((p) => p.map((v, j) => (j === i ? e.target.value : v)))} />
            </Campo>
          ))}
        </div>
      </div>
      <Campo rotulo="Stock inicial en ml"><input required type="number" min={0} inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value)} /></Campo>
      <div className="grid gap-3">
        <p className="ae-rotulo">Foto</p>
        <div className="flex items-start gap-4">
          <img src={foto} alt="Vista previa de la foto" className="h-32 w-24 shrink-0 rounded-xl object-cover" />
          <div className="grid min-w-0 gap-3">
            <label className="ae-boton ae-boton-chico ae-boton-linea cursor-pointer">
              <Upload size={15} strokeWidth={1.5} aria-hidden /> Subir desde la computadora
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => void elegirArchivo(e.target.files?.[0])} />
            </label>
            {errorFoto && <p className="text-sm font-bold text-[var(--ambar-texto)]">No se pudo leer esa imagen. Pruebe con otra.</p>}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Fotos de muestra">
              {FOTOS_MUESTRA.map((f) => (
                <button key={f.nombre} type="button" title={f.nombre} aria-label={f.nombre} aria-pressed={!subida && muestra === f.foto} onClick={() => { setSubida(null); setMuestra(f.foto); }} className="overflow-hidden rounded-lg border-2 border-transparent aria-pressed:border-[var(--carbon)]">
                  <img src={f.foto} alt="" className="h-14 w-11 object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <button type="submit" className="ae-boton ae-boton-grande ae-boton-ambar">Publicar en el catálogo</button>
    </form>
  );
}

export default function ModalEsencia({ b, abierto, alCerrar }: { b: Controles; abierto: boolean; alCerrar: () => void }) {
  return (
    <Modal abierto={abierto} alCerrar={alCerrar} titulo="Subir nueva esencia">
      {abierto && (
        <div className="ae px-6 pt-6 pb-6">
          <h2 className="ae-h3 pr-10">Subir nueva esencia</h2>
          <div className="mt-5">
            <Formulario b={b} alGuardar={alCerrar} />
          </div>
        </div>
      )}
    </Modal>
  );
}
