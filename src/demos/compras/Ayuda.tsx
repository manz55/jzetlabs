import { useState } from "react";
import { destacar } from "./destacar";
import type { ModuloId } from "./Panel";

export type Destino = { vista: "inicio" | "bodega" | "panel"; modulo?: ModuloId; foco: string };
type Rol = "Usuario" | "Administrador";
type Tema = { titulo: string; pasos: string[]; destino: Destino };

const TEMAS: Record<Rol, Tema[]> = {
  Usuario: [
    {
      titulo: "Ver los avisos",
      pasos: ["Entre a Inicio y lea la lista de avisos.", "Toque un aviso para ir al lugar donde se resuelve.", "La fila o el pedido del que habla el aviso se ilumina."],
      destino: { vista: "inicio", foco: "avisos" },
    },
    {
      titulo: "Sacar material de bodega",
      pasos: ["Elija para dónde va y quién lo retira.", "Escanee cada producto, o escriba su código y presione Enter.", "Revise las cantidades y toque Registrar salida."],
      destino: { vista: "bodega", foco: "sacar" },
    },
    {
      titulo: "Recibir un pedido",
      pasos: ["Busque la orden en Recibir pedidos.", "Cuente lo que llegó y copie la serie y el número de la factura.", "Toque Recibido. Las existencias suben y la factura queda por pagar."],
      destino: { vista: "bodega", foco: "recibir" },
    },
    {
      titulo: "Crear un producto nuevo",
      pasos: ["Escanee el código que todavía no existe.", "Escriba nombre, unidad, existencia y costo.", "Guarde y vuelva a escanear para sacarlo."],
      destino: { vista: "bodega", foco: "sacar" },
    },
  ],
  Administrador: [
    {
      titulo: "Aprobar órdenes de compra",
      pasos: ["Entre a Panel, pestaña Órdenes de compra.", "Revise proveedor, total y para qué obra es.", "Toque Aprobar o Rechazar. Lo aprobado aparece en Bodega para recibirlo."],
      destino: { vista: "panel", modulo: "ordenes", foco: "modulo" },
    },
    {
      titulo: "Registrar y pagar facturas",
      pasos: ["Toque Registrar factura y copie los datos del proveedor.", "Si es material, elija el producto y la cantidad que entra.", "Cuando la pague, elija la forma de pago y toque Marcar pagada."],
      destino: { vista: "panel", modulo: "facturas", foco: "modulo" },
    },
    {
      titulo: "Anotar gastos",
      pasos: ["Toque Registrar gasto.", "Escriba en qué se gastó, el monto y a qué obra se carga.", "El gasto se suma en Inicio y en la pestaña En qué se usó."],
      destino: { vista: "panel", modulo: "gastos", foco: "modulo" },
    },
    {
      titulo: "Revisar en qué se usó el material",
      pasos: ["Entre a Panel, pestaña En qué se usó.", "Elija una obra o área.", "Vea cada salida con fecha, cantidad, responsable y valor."],
      destino: { vista: "panel", modulo: "destinos", foco: "modulo" },
    },
    {
      titulo: "Poner códigos de barras",
      pasos: ["Entre a Panel, pestaña Etiquetas.", "Toque Imprimir.", "Pegue cada etiqueta en el producto o en su estante."],
      destino: { vista: "panel", modulo: "etiquetas", foco: "modulo" },
    },
  ],
};

const ROLES = Object.keys(TEMAS) as Rol[];

export function Ayuda({ alIr }: { alIr: (destino: Destino) => void }) {
  const [rol, setRol] = useState<Rol>("Usuario");
  const [indice, setIndice] = useState(0);
  const tema = TEMAS[rol][indice];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1>Cómo se usa</h1>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Tipo de usuario">
        {ROLES.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={rol === r}
            onClick={() => {
              setRol(r);
              setIndice(0);
            }}
            className="cb-ficha"
          >
            {r}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12">
        <nav className="cb-temas cb-tarjeta !p-2 md:col-span-4 md:self-start" aria-label="Temas de ayuda">
          {TEMAS[rol].map((t, i) => (
            <button key={t.titulo} type="button" aria-current={i === indice ? "true" : undefined} onClick={() => { setIndice(i); destacar("tema"); }}>
              {t.titulo}
            </button>
          ))}
        </nav>
        <article key={tema.titulo} data-foco="tema" className="cb-tarjeta min-w-0 scroll-mt-40 md:col-span-8">
          <h2>{tema.titulo}</h2>
          <ol className="mt-4 grid list-decimal gap-3 pl-5">
            {tema.pasos.map((paso) => (
              <li key={paso}>{paso}</li>
            ))}
          </ol>
          <button type="button" onClick={() => alIr(tema.destino)} className="cb-boton mt-6">Ir a probarlo</button>
        </article>
      </div>
    </div>
  );
}
