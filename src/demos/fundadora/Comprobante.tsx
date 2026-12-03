import { horaFecha, quetzales, total, type Orden } from "./agenda";
import { oferta } from "./datos";

export default function Comprobante({ orden, alVerOficina, alSeguir }: { orden: Orden; alVerOficina: () => void; alSeguir: () => void }) {
  const o = oferta(orden.ofertaId);
  const datos = [
    ["A nombre de", `${orden.nombre}, ${orden.empresa}`],
    orden.fecha && orden.hora ? ["Hora y fecha", horaFecha(orden.hora, orden.fecha)] : ["Cantidad", String(orden.cantidad)],
    orden.envio ? ["Entrega", orden.envio] : ["Lugar", orden.modalidad ?? o.formato],
    ["Factura", orden.nit === "CF" ? "Consumidor final" : `NIT ${orden.nit}`],
    ["Pago", orden.pago.startsWith("VisaCuotas") ? `VisaCuotas, ${orden.pago.slice(-1)} cuotas` : orden.pago],
    ["Total", quetzales(total(orden))],
    ["Estado", orden.pagadaEl ? "Pago confirmado" : "Pendiente de validar"],
  ];
  return (
    <div className="cv-tienda">
      <main className="mx-auto max-w-xl px-6 py-12">
        <h1 className="cv-h2" role="status">{o.tipo === "kit" ? "Su pedido quedó registrado" : "Su espacio quedó apartado"}</h1>
        <p className="cv-bajada">Le escribimos al {orden.whatsapp} para completar el pago.</p>
        <article className="cv-comprobante">
          <header>
            <p>{o.nombre}</p>
            <strong>{orden.codigo}</strong>
          </header>
          <dl>
            {datos.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </article>
        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          <button type="button" className="cv-boton cv-boton-grande" onClick={alVerOficina}>Verlo en la oficina de la CEO</button>
          <button type="button" className="cv-boton cv-boton-claro cv-boton-grande" onClick={() => window.print()}>Imprimir comprobante</button>
          <button type="button" className="cv-boton cv-boton-claro cv-boton-grande" onClick={alSeguir}>Hacer otro pedido</button>
        </div>
      </main>
    </div>
  );
}
