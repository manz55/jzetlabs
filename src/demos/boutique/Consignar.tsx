import { useState, type FormEvent } from "react";
import { Campo, Pildoras } from "./Comunes";
import { BANCOS, CATEGORIAS, TALLAS, comisionDe, netoDe, q, type Categoria } from "./datos";
import { CLIENTA, type Controles } from "./estado";

export const CONDICIONES = ["Nueva con etiqueta", "Como nueva", "Excelente", "Muy buena"] as const;

export function FormularioConsignacion({ b, enTienda, alGuardar }: { b: Controles; enTienda?: boolean; alGuardar: (codigo: string) => void }) {
  const [clienta, setClienta] = useState(enTienda ? "" : CLIENTA.nombre);
  const [whatsapp, setWhatsapp] = useState(enTienda ? "" : CLIENTA.whatsapp);
  const [prenda, setPrenda] = useState("");
  const [categoria, setCategoria] = useState<Categoria>("Carteras");
  const [talla, setTalla] = useState("Única");
  const [condicion, setCondicion] = useState<(typeof CONDICIONES)[number]>("Como nueva");
  const [precio, setPrecio] = useState("2200");
  const [banco, setBanco] = useState<string>(BANCOS[0]);
  const valor = Number(precio) || 0;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    alGuardar(b.consignar({ clienta: clienta.trim(), whatsapp: whatsapp.trim(), prenda: prenda.trim(), categoria, talla, condicion, precio: valor, banco }));
    setPrenda("");
    setPrecio("");
  };

  return (
    <form onSubmit={enviar} className="grid min-w-0 gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Nombre de la dueña"><input required value={clienta} onChange={(e) => setClienta(e.target.value)} /></Campo>
        <Campo rotulo="WhatsApp"><input required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} inputMode="tel" pattern="[0-9 +\-]{8,}" /></Campo>
      </div>
      <Campo rotulo="Pieza"><input required value={prenda} onChange={(e) => setPrenda(e.target.value)} placeholder="Cartera de cuero negro con herraje dorado" /></Campo>
      <div className="grid gap-2">
        <p className="ms-rotulo">Categoría</p>
        <Pildoras nombre="Categoría" opciones={CATEGORIAS} actual={categoria} alElegir={setCategoria} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Talla"><select value={talla} onChange={(e) => setTalla(e.target.value)}>{TALLAS.map((t) => <option key={t}>{t}</option>)}</select></Campo>
        <Campo rotulo="Condición"><select value={condicion} onChange={(e) => setCondicion(e.target.value as typeof condicion)}>{CONDICIONES.map((c) => <option key={c}>{c}</option>)}</select></Campo>
        <Campo rotulo="Precio de venta deseado en Q"><input required type="number" min={200} step={25} value={precio} onChange={(e) => setPrecio(e.target.value)} /></Campo>
        <Campo rotulo="Banco para depositarle"><select value={banco} onChange={(e) => setBanco(e.target.value)}>{BANCOS.map((x) => <option key={x}>{x}</option>)}</select></Campo>
      </div>
      <dl className="ms-cuentas">
        <div><dt>Comisión de la boutique</dt><dd>{valor ? `${comisionDe(valor)}%` : "25% a 35%"}</dd></div>
        <div><dt>Usted recibe al venderse</dt><dd>{valor ? q(netoDe(valor, comisionDe(valor))) : q(0)}</dd></div>
      </dl>
      <button type="submit" className="ms-boton ms-boton-grande">{enTienda ? "Ingresar a evaluación" : "Postular mi pieza"}</button>
    </form>
  );
}
