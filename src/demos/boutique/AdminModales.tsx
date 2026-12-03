import { useState, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import { Campo, Pildoras } from "./Comunes";
import { FormularioConsignacion } from "./Consignar";
import { CATEGORIAS, METODOS, TALLAS, anticipoDe, q, type Categoria, type Metodo } from "./datos";
import { existencias, type Controles } from "./estado";

export type ModalAdmin = "pieza" | "apartado" | "consignacion";

const TITULOS: Record<ModalAdmin, string> = { pieza: "Registrar pieza única", apartado: "Nuevo apartado en tienda", consignacion: "Ingresar prenda en consignación" };

function NuevaPieza({ b, alGuardar }: { b: Controles; alGuardar: () => void }) {
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState<Categoria>("Vestidos");
  const [talla, setTalla] = useState("S");
  const [composicion, setComposicion] = useState("");
  const [precio, setPrecio] = useState("");
  const [unidades, setUnidades] = useState("1");
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    b.registrarPieza({ nombre: nombre.trim(), categoria, talla, composicion: composicion.trim(), precio: Number(precio), unidades: Number(unidades) });
    alGuardar();
  };
  return (
    <form onSubmit={enviar} className="grid gap-4">
      <Campo rotulo="Nombre de la pieza"><input required value={nombre} onChange={(e) => setNombre(e.target.value)} /></Campo>
      <div className="grid gap-2">
        <p className="ms-rotulo">Categoría</p>
        <Pildoras nombre="Categoría" opciones={CATEGORIAS} actual={categoria} alElegir={setCategoria} />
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
