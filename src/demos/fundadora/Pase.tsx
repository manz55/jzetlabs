import { horaFecha, quetzales, type Reserva } from "./agenda";
import { servicio } from "./datos";

export default function Pase({ reserva, alVerPanel, alReservarOtra }: { reserva: Reserva; alVerPanel: () => void; alReservarOtra: () => void }) {
  const s = servicio(reserva.servicioId);
  const datos = [
    ["A nombre de", reserva.nombre],
    ["Hora y fecha", horaFecha(reserva.hora, reserva.fecha)],
    ["Lugar", reserva.modalidad ?? s.lugar!],
    ["Total", quetzales(s.precio)],
    ["Pago", reserva.pago.startsWith("VisaCuotas") ? `VisaCuotas, ${reserva.pago.slice(-1)} cuotas` : reserva.pago],
    ["Estado", reserva.pagada ? "Pago confirmado" : "Pendiente de validar"],
  ];
  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <h1 className="vm-h2" role="status">Tu espacio quedó apartado</h1>
      <p className="vm-bajada">Te escribo al {reserva.whatsapp} para completar el pago.</p>
      <article className="vm-pase">
        <header>
          <p>{s.nombre}</p>
          <strong>{reserva.codigo}</strong>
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
        <button type="button" className="vm-boton vm-boton-grande" onClick={alVerPanel}>Verla en el panel</button>
        <button type="button" className="vm-boton vm-boton-claro vm-boton-grande" onClick={() => window.print()}>Imprimir pase</button>
        <button type="button" className="vm-boton vm-boton-claro vm-boton-grande" onClick={alReservarOtra}>Reservar otra</button>
      </div>
    </main>
  );
}
