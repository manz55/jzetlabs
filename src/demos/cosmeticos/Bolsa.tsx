import { useState, type FormEvent } from "react";
import { CircleCheck, Minus, Plus, Trash2 } from "lucide-react";
import { ENTREGAS, PAGOS, entrega, momento, producto, quetzales, servicio, tonoDe, type EntregaId, type Pago } from "./datos";
import { costoEnvio, subtotalLineas, subtotalReservas, totalPedido, type Controles, type Pedido } from "./estado";
import type { Vista } from "./CosmeticosDemo";

const NIT_VALIDO = /^(c\/?f|\d{4,12}-?[\dk])$/i;

export default function Bolsa({ ambar, alIr }: { ambar: Controles; alIr: (v: Vista) => void }) {
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [nit, setNit] = useState("CF");
  const [direccion, setDireccion] = useState("");
  const [entregaId, setEntregaId] = useState<EntregaId>("capital");
  const [pago, setPago] = useState<Pago>(PAGOS[0]);
  const [error, setError] = useState("");
  const [hecho, setHecho] = useState<Pedido | null>(null);

  const { bolsa, reservas } = ambar;
  const conEnvio = bolsa.length > 0 && entregaId !== "estudio";
  const envio = costoEnvio(bolsa, entregaId);
  const total = subtotalLineas(bolsa) + subtotalReservas(reservas) + envio;

  const confirmar = (e: FormEvent) => {
    e.preventDefault();
    if (nombre.trim().length < 3) return setError("Escribe tu nombre completo.");
    if (whatsapp.replace(/\D/g, "").length !== 8) return setError("Tu WhatsApp debe tener 8 dígitos.");
    if (!NIT_VALIDO.test(nit.trim())) return setError("Escribe tu NIT o CF.");
    if (conEnvio && direccion.trim().length < 8) return setError("Escribe la dirección de entrega con zona o municipio.");
    const pedido = ambar.confirmarPedido({ nombre: nombre.trim(), whatsapp, nit: nit.trim().toUpperCase(), direccion: conEnvio ? direccion.trim() : "", entregaId, pago });
    if (!pedido) return setError("Un tono o un horario ya no está disponible. Revisa tu bolsa.");
    setError("");
    setHecho(pedido);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (hecho)
    return (
      <main className="mx-auto min-h-[70vh] max-w-xl px-5 py-14">
        <div className="am-tarjeta p-7 text-center sm:p-10">
          <CircleCheck size={40} strokeWidth={1.25} className="mx-auto text-[#C26D53]" aria-hidden />
          <h1 className="am-h2 mt-4">Pedido confirmado</h1>
          <p className="mt-3">Guarda tu código. Te escribimos al {hecho.whatsapp} para coordinar el pago por {hecho.pago}.</p>
          <p className="am-codigo mt-6">{hecho.codigo}</p>
          <ul className="mt-6 divide-y divide-[#EDE7DF] border-y border-[#EDE7DF] text-left text-[0.92rem]">
            {hecho.lineas.map((l) => (
              <li key={l.productoId + l.tonoId} className="py-3">
                {l.cantidad} × {producto(l.productoId).nombre}, {tonoDe(l.productoId, l.tonoId).nombre}
              </li>
            ))}
            {hecho.citas.map((c) => (
              <li key={c.servicioId + c.fecha + c.hora} className="py-3">
                {servicio(c.servicioId).nombre}, {momento(c.hora, c.fecha)}
              </li>
            ))}
            {hecho.lineas.length > 0 && <li className="py-3">{entrega(hecho.entregaId).nombre}</li>}
          </ul>
          <p className="mt-4 flex justify-between text-[1.3rem] font-extrabold text-[#1C1917]">
            <span>Total</span>
            <span>{quetzales(totalPedido(hecho))}</span>
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => alIr("panel")} className="am-boton">
              Verlo en el Panel de Ámbar
            </button>
            <button type="button" onClick={() => alIr("tienda")} className="am-boton am-boton-linea">
              Seguir en la tienda
            </button>
          </div>
        </div>
      </main>
    );

  if (!bolsa.length && !reservas.length)
    return (
      <main className="mx-auto grid min-h-[60vh] max-w-xl place-content-center px-5 py-16 text-center">
        <h1 className="am-h2">Tu bolsa está vacía</h1>
        <p className="mt-3">Elige un tono, un producto o una fecha en el estudio.</p>
        <button type="button" onClick={() => alIr("tienda")} className="am-boton am-boton-grande mx-auto mt-7">
          Ir a la tienda
        </button>
      </main>
    );

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <h1 className="am-h2">Mi bolsa y citas</h1>
      <form onSubmit={confirmar} noValidate className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="grid min-w-0 content-start gap-6 xl:col-span-7">
          {bolsa.length > 0 && (
            <section className="am-tarjeta p-5 sm:p-6">
              <h2 className="am-h3">Productos</h2>
              <ul className="mt-2 divide-y divide-[#EDE7DF]">
                {bolsa.map((l) => {
                  const p = producto(l.productoId);
                  const t = tonoDe(l.productoId, l.tonoId);
                  const hay = ambar.existencias(l.productoId, l.tonoId);
                  return (
                    <li key={l.productoId + l.tonoId} className="flex gap-4 py-4">
                      <img src={p.foto} alt="" className="h-24 w-20 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[#1C1917]">{p.nombre}</p>
                        <p className="flex items-center gap-2 text-[0.86rem]">
                          <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: t.hex }} /> {t.nombre}
                        </p>
                        {l.cantidad > hay && <p className="am-stock am-stock-bajo">{hay ? `Solo quedan ${hay}, baja la cantidad` : "Se agotó, quítalo para continuar"}</p>}
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <Cantidad
                            valor={l.cantidad}
                            tope={hay}
                            nombre={`${p.nombre} ${t.nombre}`}
                            alCambiar={(n) => ambar.cambiarCantidad(l.productoId, l.tonoId, n)}
                          />
                          <p className="font-extrabold text-[#1C1917]">{quetzales(p.precio * l.cantidad)}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          {reservas.length > 0 && (
            <section className="am-tarjeta p-5 sm:p-6">
              <h2 className="am-h3">Citas y cursos</h2>
              <ul className="mt-2 divide-y divide-[#EDE7DF]">
                {reservas.map((r) => {
                  const s = servicio(r.servicioId);
                  return (
                    <li key={r.servicioId + r.fecha + r.hora} className="py-4">
                      <p className="font-bold text-[#1C1917]">{s.nombre}</p>
                      <p className="text-[0.86rem]">{momento(r.hora, r.fecha)}, {s.duracion}</p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <Cantidad valor={r.cupos} tope={r.cupos + ambar.cuposLibres(r)} nombre={s.corto} alCambiar={(n) => ambar.cambiarCupos(r, n)} />
                        <p className="font-extrabold text-[#1C1917]">{quetzales(s.precio * r.cupos)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          <button type="button" onClick={() => alIr("tienda")} className="am-boton am-boton-linea justify-self-start">
            Seguir eligiendo
          </button>
        </div>

        <div className="am-tarjeta grid min-w-0 content-start gap-5 self-start p-5 sm:p-7 xl:col-span-5">
          {bolsa.length > 0 && (
            <fieldset>
              <legend className="am-h3">Entrega</legend>
              <div className="mt-3 grid gap-2">
                {ENTREGAS.map((e) => (
                  <label key={e.id} className="am-opcion">
                    <input type="radio" name="entrega" checked={entregaId === e.id} onChange={() => setEntregaId(e.id)} />
                    <span className="min-w-0 flex-1">
                      <b>{e.nombre}</b>
                      <small>{e.plazo}</small>
                    </span>
                    <b>{e.costo ? quetzales(e.costo) : "Gratis"}</b>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <h2 className="am-h3">Tus datos</h2>
          <label className="am-campo">
            Nombre
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" placeholder="Nombre y apellido" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="am-campo">
              WhatsApp
              <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value.replace(/[^\d ]/g, ""))} inputMode="tel" autoComplete="tel" placeholder="5555 5555" maxLength={9} />
            </label>
            <label className="am-campo">
              NIT o CF
              <input value={nit} onChange={(e) => setNit(e.target.value)} />
            </label>
          </div>
          {conEnvio && (
            <label className="am-campo">
              Dirección de entrega
              <input value={direccion} onChange={(e) => setDireccion(e.target.value)} autoComplete="street-address" placeholder={entregaId === "capital" ? "Calle, casa y zona" : "Dirección, municipio y departamento"} />
            </label>
          )}
          <div>
            <p className="am-pregunta !mt-0">Forma de pago</p>
            <div className="am-pildoras mt-2" role="group" aria-label="Forma de pago">
              {PAGOS.map((p) => (
                <button key={p} type="button" aria-pressed={pago === p} onClick={() => setPago(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <dl className="grid gap-1.5 border-t border-[#EDE7DF] pt-4 text-[0.95rem]">
            {[
              ["Productos", subtotalLineas(bolsa)],
              ["Citas y cursos", subtotalReservas(reservas)],
              ["Envío", envio],
            ].map(([nombreFila, monto]) => (
              <div key={nombreFila} className="flex justify-between">
                <dt>{nombreFila}</dt>
                <dd>{quetzales(Number(monto))}</dd>
              </div>
            ))}
            <div className="mt-2 flex justify-between text-[1.45rem] font-extrabold text-[#1C1917]">
              <dt>Total</dt>
              <dd>{quetzales(total)}</dd>
            </div>
          </dl>
          {error && (
            <p role="alert" className="am-stock am-stock-bajo">
              {error}
            </p>
          )}
          <button type="submit" className="am-boton am-boton-grande w-full">
            Confirmar pedido
          </button>
        </div>
      </form>
    </main>
  );
}

function Cantidad({ valor, tope, nombre, alCambiar }: { valor: number; tope: number; nombre: string; alCambiar: (n: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      <button type="button" className="am-redondo" aria-label={`Restar ${nombre}`} disabled={valor <= 1} onClick={() => alCambiar(valor - 1)}>
        <Minus size={15} />
      </button>
      <span className="w-7 text-center font-bold text-[#1C1917]">{valor}</span>
      <button type="button" className="am-redondo" aria-label={`Sumar ${nombre}`} disabled={valor >= tope} onClick={() => alCambiar(valor + 1)}>
        <Plus size={15} />
      </button>
      <button type="button" className="am-redondo ml-2" aria-label={`Quitar ${nombre}`} onClick={() => alCambiar(0)}>
        <Trash2 size={15} strokeWidth={1.5} />
      </button>
    </div>
  );
}
