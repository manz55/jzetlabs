import { useState } from "react";
import { armarPedidoWhatsApp, type Linea } from "../codigo/armarPedidoWhatsApp";
import { quetzales } from "../formato";
import { Contador } from "../piezas";
import { BotonPaso, Cantidad, Cuerpo, Estado, Llamada } from "./Resultado";

const ENVIO = 25;
const ESTADOS = ["En carrito", "Enviado", "Confirmado"];
const CARRITO: Linea[] = [
  { producto: "Gomitas ácidas", cantidad: 2, precio: 25 },
  { producto: "Gomitas enchiladas", cantidad: 1, precio: 30 },
  { producto: "Mix clásico", cantidad: 0, precio: 20 },
];

export function TarjetaPedido() {
  const [lineas, setLineas] = useState(CARRITO);
  const [paso, setPaso] = useState(0);
  const pedido = armarPedidoWhatsApp(lineas, ENVIO);
  const vacio = pedido.detalle.length === 0;

  function cambiar(producto: string, cantidad: number) {
    setLineas(lineas.map((linea) => (linea.producto === producto ? { ...linea, cantidad } : linea)));
    setPaso(0);
  }

  return (
    <>
      <Llamada funcion="armarPedidoWhatsApp" argumentos={`carrito, ${ENVIO}`} />
      <Cuerpo titulo="Pedido desde el teléfono" subtitulo={`Envío a Mixco · ${quetzales(ENVIO)}`} estado={<Estado paso={paso} nombres={ESTADOS} />}>
        <ul className="grid gap-1.5">
          {lineas.map(({ producto, cantidad, precio }) => (
            <li key={producto} className="flex items-center justify-between gap-3">
              <span className="min-w-0 text-[0.84rem] leading-tight">
                <span className="block font-bold text-[#09090B]">{producto}</span>
                <span className="tabular-nums text-slate-500">{quetzales(precio)}</span>
              </span>
              <Cantidad valor={cantidad} maximo={20} nombre={producto} alCambiar={(valor) => cambiar(producto, valor)} />
            </li>
          ))}
        </ul>
        <div className="rounded-xl rounded-tr-sm border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[0.8rem] leading-snug text-[#09090B]">
          {vacio ? (
            <p>Agregue un producto para armar el mensaje.</p>
          ) : (
            <>
              <p className="font-bold">Hola, quiero este pedido:</p>
              <ul className="tabular-nums">
                {pedido.detalle.map((renglon) => (
                  <li key={renglon}>{renglon}</li>
                ))}
              </ul>
              <p className="mt-1 font-extrabold">
                Total: <Contador valor={pedido.total} moneda />
              </p>
            </>
          )}
        </div>
        <BotonPaso paso={paso} desactivado={vacio} acciones={["Enviar pedido", "Confirmar en la tienda", "Armar otro pedido"]} alAvanzar={() => setPaso((paso + 1) % ESTADOS.length)} />
      </Cuerpo>
    </>
  );
}
