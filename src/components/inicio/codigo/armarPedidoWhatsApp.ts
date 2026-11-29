export type Linea = {
  producto: string;
  cantidad: number;
  precio: number;
};

export function armarPedidoWhatsApp(
  lineas: Linea[],
  envio: number,
) {
  const pedido = lineas.filter(
    (l) => l.cantidad > 0,
  );
  const total = pedido.reduce(
    (s, l) => s + l.cantidad * l.precio,
    pedido.length ? envio : 0,
  );
  const detalle = pedido.map(
    (l) => `${l.cantidad} x ${l.producto}`,
  );

  return { total, detalle };
}
