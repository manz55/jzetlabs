import { useState, type FormEvent } from "react";
import { CheckCircle2, Trash2, X } from "lucide-react";
import { Cajon, Contador } from "../comun";
import { Campo, Pildoras } from "./Comunes";
import { METODOS, ZONAS, q, type Metodo } from "./datos";
import type { Controles, Pedido } from "./estado";

export default function Carrito({ b, abierto, alCerrar }: { b: Controles; abierto: boolean; alCerrar: () => void }) {
  const [cliente, setCliente] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [zona, setZona] = useState<string>(ZONAS[5]);
  const [metodo, setMetodo] = useState<Metodo>("Transferencia BI");
  const [recibido, setRecibido] = useState<Pedido | null>(null);

  const cerrar = () => {
    alCerrar();
    setRecibido(null);
  };
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setRecibido(b.confirmar({ cliente: cliente.trim(), whatsapp: whatsapp.trim(), zona, metodo }));
    setCliente("");
    setWhatsapp("");
  };

  return (
    <Cajon abierto={abierto} alCerrar={cerrar} fondo="#faf8f5" etiqueta="Su pedido">
      <div className="flex h-full flex-col text-[var(--texto)]">
        <div className="flex items-center justify-between border-b border-[var(--linea)] px-5 py-4">
          <h2 className="ae-h3">{recibido ? "Pedido recibido" : "Su pedido"}</h2>
          <button type="button" onClick={cerrar} aria-label="Cerrar" className="grid h-10 w-10 place-items-center rounded-full hover:bg-black/5"><X size={20} /></button>
        </div>
        {recibido ? (
          <div className="grid flex-1 content-start gap-4 overflow-y-auto p-5">
            <span className="ae-palomita"><CheckCircle2 size={28} strokeWidth={1.5} aria-hidden /></span>
            <p className="ae-codigo">{recibido.codigo}</p>
            <p className="text-center">Gracias, {recibido.cliente.split(" ")[0]}. Su pedido por <b className="text-[var(--carbon)]">{q(recibido.total)}</b> ya está en preparación y le escribimos por WhatsApp para coordinar la entrega en {recibido.zona}.</p>
            <button type="button" onClick={cerrar} className="ae-boton ae-boton-linea">Seguir viendo fragancias</button>
          </div>
        ) : !b.carrito.length ? (
          <div className="grid flex-1 content-center gap-4 p-8 text-center">
            <p>Su pedido está vacío. Agregue un perfume, una esencia o arme su set de descubrimiento.</p>
            <button type="button" onClick={cerrar} className="ae-boton ae-boton-linea mx-auto">Ver fragancias</button>
          </div>
        ) : (
          <form onSubmit={enviar} className="flex min-h-0 flex-1 flex-col">
            <div className="grid flex-1 content-start gap-5 overflow-y-auto p-5">
              <ul className="grid gap-3">
                {b.carrito.map((l) => (
                  <li key={l.clave} className="flex items-start justify-between gap-3 border-b border-[var(--linea)] pb-3">
                    <div className="min-w-0">
                      <p className="font-bold text-[var(--carbon)]">{l.titulo}</p>
                      <p className="text-sm">{l.detalle}</p>
                      <p className="mt-1 text-sm font-bold text-[var(--carbon)]">{q(l.unitario * l.cant)}</p>
                    </div>
                    {l.fija ? (
                      <button type="button" onClick={() => b.quitar(l.clave)} aria-label={`Quitar ${l.titulo}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-black/5"><Trash2 size={17} strokeWidth={1.5} /></button>
                    ) : (
                      <Contador valor={l.cant} alCambiar={(v) => b.cambiarCantidad(l.clave, v)} />
                    )}
                  </li>
                ))}
              </ul>
              <div className="grid gap-3">
                <p className="ae-rotulo">Datos de entrega</p>
                <Campo rotulo="Nombre"><input required value={cliente} onChange={(e) => setCliente(e.target.value)} autoComplete="name" /></Campo>
                <Campo rotulo="WhatsApp"><input required inputMode="tel" pattern="[0-9 ]{8,9}" title="Número de 8 dígitos" placeholder="5530 7712" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} autoComplete="tel" /></Campo>
                <Campo rotulo="Zona"><select value={zona} onChange={(e) => setZona(e.target.value)}>{ZONAS.map((z) => <option key={z}>{z}</option>)}</select></Campo>
                <div className="grid gap-2">
                  <p className="ae-rotulo">Forma de pago</p>
                  <Pildoras nombre="Forma de pago" opciones={METODOS} actual={metodo} alElegir={setMetodo} />
                </div>
              </div>
            </div>
            <div className="grid gap-3 border-t border-[var(--linea)] bg-[var(--superficie)] p-5">
              <p className="flex items-baseline justify-between"><span>Total</span><b className="ae-precio">{q(b.totalCarrito)}</b></p>
              <button type="submit" className="ae-boton ae-boton-grande ae-boton-ambar">Confirmar pedido</button>
            </div>
          </form>
        )}
      </div>
    </Cajon>
  );
}
