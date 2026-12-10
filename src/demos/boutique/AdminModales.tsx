import { useState, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { Modal } from "@/components/Modal";
import { Campo, Pildoras } from "./Comunes";
import { FormularioConsignacion } from "./Consignar";
import { CATEGORIAS, FOTOS_MUESTRA, FOTO_POR_CATEGORIA, METODOS, TALLAS, anticipoDe, q, type Categoria, type Metodo } from "./datos";
import { existencias, type Controles } from "./estado";

export type ModalAdmin = "pieza" | "apartado" | "consignacion";

const TITULOS: Record<ModalAdmin, string> = { pieza: "Subir prenda", apartado: "Nuevo apartado", consignacion: "Recibir prenda de clienta" };

const LADO_MAXIMO = 900;

function reducirImagen(archivo: File): Promise<string> {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader();
    lector.onerror = () => rechazar(lector.error);
    lector.onload = () => {
      const imagen = new Image();
      imagen.onerror = () => rechazar(new Error("Imagen no válida"));
      imagen.onload = () => {
        const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
        const lienzo = document.createElement("canvas");
        lienzo.width = Math.round(imagen.width * escala);
        lienzo.height = Math.round(imagen.height * escala);
        lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
        resolver(lienzo.toDataURL("image/jpeg", 0.82));
      };
      imagen.src = String(lector.result);
    };
    lector.readAsDataURL(archivo);
  });
}

function NuevaPieza({ b, alGuardar }: { b: Controles; alGuardar: () => void }) {
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState<Categoria>("Vestidos");
  const [talla, setTalla] = useState("S");
  const [composicion, setComposicion] = useState("");
  const [precio, setPrecio] = useState("");
  const [unidades, setUnidades] = useState("1");
  const [subida, setSubida] = useState<string | null>(null);
  const [muestra, setMuestra] = useState<string | null>(null);
  const [errorFoto, setErrorFoto] = useState(false);
  const foto = subida ?? muestra ?? FOTO_POR_CATEGORIA[categoria];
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
    b.registrarPieza({ nombre: nombre.trim(), categoria, talla, composicion: composicion.trim(), precio: Number(precio), unidades: Number(unidades), foto });
    alGuardar();
  };
  return (
    <form onSubmit={enviar} className="grid gap-4">
      <Campo rotulo="Nombre de la pieza"><input required value={nombre} onChange={(e) => setNombre(e.target.value)} /></Campo>
      <div className="grid gap-2">
        <p className="ms-rotulo">Categoría</p>
        <Pildoras nombre="Categoría" opciones={CATEGORIAS} actual={categoria} alElegir={setCategoria} />
      </div>
      <div className="grid gap-3">
        <p className="ms-rotulo">Foto de la prenda</p>
        <div className="flex items-start gap-4">
          <img src={foto} alt="Vista previa de la prenda" className="h-32 w-24 shrink-0 rounded-xl object-cover" />
          <div className="grid min-w-0 gap-3">
            <label className="ms-boton ms-boton-chico ms-boton-linea w-fit cursor-pointer">
              <Upload size={15} strokeWidth={1.5} aria-hidden /> Subir desde la computadora
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => elegirArchivo(e.target.files?.[0])} />
            </label>
            {errorFoto && <p className="text-xs">No se pudo leer esa imagen. Prueba con otra.</p>}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Fotos de muestra">
              {FOTOS_MUESTRA.map((f) => (
                <button key={f.nombre} type="button" title={f.nombre} aria-label={f.nombre} aria-pressed={!subida && muestra === f.foto} onClick={() => { setSubida(null); setMuestra(f.foto); }} className="overflow-hidden rounded-lg border-2 border-transparent aria-pressed:border-[var(--tinta)]">
                  <img src={f.foto} alt="" className="h-14 w-11 object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Campo rotulo="Composición"><input required value={composicion} onChange={(e) => setComposicion(e.target.value)} placeholder="100% lino" /></Campo>
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo rotulo="Talla"><select value={talla} onChange={(e) => setTalla(e.target.value)}>{TALLAS.map((t) => <option key={t}>{t}</option>)}</select></Campo>
        <Campo rotulo="Precio en Q"><input required type="number" min={50} value={precio} onChange={(e) => setPrecio(e.target.value)} /></Campo>
        <Campo rotulo="Unidades"><input required type="number" min={1} max={20} value={unidades} onChange={(e) => setUnidades(e.target.value)} /></Campo>
      </div>
      <button type="submit" className="ms-boton ms-boton-grande">Publicar en la colección</button>
    </form>
  );
}

function ApartadoEnTienda({ b, alGuardar }: { b: Controles; alGuardar: () => void }) {
  const libres = b.piezas.filter((p) => existencias(b, p).disponibles > 0);
  const [codigo, setCodigo] = useState(libres[0]?.codigo ?? "");
  const [clienta, setClienta] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [metodo, setMetodo] = useState<Metodo>("Efectivo en tienda");
  const [monto, setMonto] = useState("");
  const pieza = libres.find((p) => p.codigo === codigo);
  if (!pieza) return <p>No quedan piezas disponibles para apartar.</p>;
  const minimo = anticipoDe(pieza.precio);
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    b.apartar({ piezaCodigo: pieza.codigo, clienta: clienta.trim(), whatsapp: whatsapp.trim(), metodo, anticipo: Number(monto) || minimo, canal: "En tienda" });
    alGuardar();
  };
  return (
    <form onSubmit={enviar} className="grid gap-4">
      <Campo rotulo="Pieza disponible">
        <select value={codigo} onChange={(e) => { setCodigo(e.target.value); setMonto(""); }}>
          {libres.map((p) => <option key={p.codigo} value={p.codigo}>{p.codigo}, {p.nombre}, {q(p.precio)}</option>)}
        </select>
      </Campo>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Nombre de la clienta"><input required value={clienta} onChange={(e) => setClienta(e.target.value)} /></Campo>
        <Campo rotulo="WhatsApp"><input required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} inputMode="tel" pattern="[0-9 +\-]{8,}" /></Campo>
      </div>
      <Campo rotulo={`Anticipo en Q, mínimo ${q(minimo)}`}><input type="number" min={minimo} max={pieza.precio - 1} value={monto} placeholder={String(minimo)} onChange={(e) => setMonto(e.target.value)} /></Campo>
      <div className="grid gap-2">
        <p className="ms-rotulo">Forma de pago</p>
        <Pildoras nombre="Forma de pago" opciones={["Efectivo en tienda", ...METODOS] as Metodo[]} actual={metodo} alElegir={setMetodo} />
      </div>
      <button type="submit" className="ms-boton ms-boton-grande">Apartar por 48 horas</button>
    </form>
  );
}

export default function AdminModales({ modal, b, alCerrar, alGuardar }: { modal: ModalAdmin | null; b: Controles; alCerrar: () => void; alGuardar: (tipo: ModalAdmin) => void }) {
  return (
    <Modal abierto={modal !== null} alCerrar={alCerrar} titulo={modal ? TITULOS[modal] : "Registro"}>
      {modal && (
        <div className="grid gap-5 p-6 sm:p-7">
          <h2 className="ms-h3 pr-10">{TITULOS[modal]}</h2>
          {modal === "pieza" && <NuevaPieza b={b} alGuardar={() => alGuardar("pieza")} />}
          {modal === "apartado" && <ApartadoEnTienda b={b} alGuardar={() => alGuardar("apartado")} />}
          {modal === "consignacion" && <FormularioConsignacion b={b} enTienda alGuardar={() => alGuardar("consignacion")} />}
        </div>
      )}
    </Modal>
  );
}
