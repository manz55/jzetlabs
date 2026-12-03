import { useState } from "react";
import { Pildoras, Sello, Vacio } from "./Comunes";
import { HORA_MS, SEDES, METODOS, hoyIso, momento, momentoDe, q, restante, type Metodo } from "./datos";
import { estaActivo, saldoApartado, type Apartado, type Controles } from "./estado";

const FILTROS = ["Activos", "Por confirmar", "Por vencer", "Liquidados", "Liberados"] as const;
export type FiltroApartado = (typeof FILTROS)[number];

const FILTROS_CITA = ["Hoy", "Próximas", "Anteriores"] as const;

function cumple(a: Apartado, f: FiltroApartado, ahora: number) {
  if (f === "Activos") return estaActivo(a);
  if (f === "Por confirmar") return a.estado === "Anticipo por confirmar" || a.estado === "Saldo por verificar";
  if (f === "Por vencer") return estaActivo(a) && a.vence - ahora <= 12 * HORA_MS;
  return a.estado === (f === "Liquidados" ? "Liquidado" : "Liberado");
}

function FilaApartado({ a, b }: { a: Apartado; b: Controles }) {
  const [metodo, setMetodo] = useState<Metodo>(a.metodoSaldo ?? METODOS[0]);
  const [cobrando, setCobrando] = useState(false);
  const pieza = b.piezas.find((p) => p.codigo === a.piezaCodigo)!;
  const activo = estaActivo(a);
  const vencido = activo && a.vence <= b.ahora;
  return (
    <li className="ms-tarjeta grid gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="ms-h3">{a.clienta}</h3>
          <p className="text-sm">{a.codigo}, {pieza.nombre} ({pieza.codigo})</p>
          <p className="text-sm">{a.canal}, WhatsApp {a.whatsapp}, {momentoDe(a.creado)}</p>
        </div>
        <Sello tono={vencido ? "alerta" : a.estado === "Liquidado" || a.estado === "Liberado" ? "neutro" : a.estado === "Apartada" ? "bien" : "aviso"}>{vencido ? "Vencido" : a.estado}</Sello>
      </div>
      <dl className="ms-cifras">
        <div><dt>Anticipo</dt><dd>{q(a.anticipo)}</dd><dd className="ms-nota">{a.metodo}</dd></div>
        <div><dt>Saldo</dt><dd>{q(activo ? saldoApartado(a) : 0)}</dd><dd className="ms-nota">Precio {q(a.precio)}</dd></div>
        <div>
          <dt>Plazo</dt>
          <dd>{activo ? restante(a.vence, b.ahora) : a.estado === "Liquidado" ? "Cerrado" : "Liberado"}</dd>
          <dd className="ms-nota">{momentoDe(a.vence)}</dd>
        </div>
      </dl>
      {a.envio && (
        <div className="ms-aviso">
          <p>{a.envio.entregado ? "Entregada en" : "Enviar a"} {a.envio.direccion}</p>
          {!a.envio.entregado && <button type="button" className="ms-boton ms-boton-chico" onClick={() => b.marcarEntregado(a.codigo)}>Marcar entregado</button>}
        </div>
      )}
      {activo && !cobrando && (
        <div className="flex flex-wrap gap-2">
          {a.estado === "Anticipo por confirmar" && <button type="button" className="ms-boton ms-boton-chico" onClick={() => b.confirmarAnticipo(a.codigo)}>Confirmar anticipo</button>}
          {a.estado === "Saldo por verificar" && <button type="button" className="ms-boton ms-boton-chico" onClick={() => b.registrarPago(a.codigo, a.metodoSaldo!)}>Confirmar pago final</button>}
          {a.estado === "Apartada" && <button type="button" className="ms-boton ms-boton-chico" onClick={() => setCobrando(true)}>Registrar pago final</button>}
          <button type="button" className="ms-boton ms-boton-chico ms-boton-linea" onClick={() => b.liberar(a.codigo)}>{vencido ? "Liberar pieza vencida" : "Liberar pieza"}</button>
        </div>
      )}
      {activo && cobrando && (
        <div className="ms-panel grid gap-3">
          <p className="ms-rotulo">Pago final de {q(saldoApartado(a))}</p>
          <Pildoras nombre="Forma de pago final" opciones={[...METODOS, "Efectivo en tienda"] as Metodo[]} actual={metodo} alElegir={setMetodo} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ms-boton ms-boton-chico" onClick={() => { b.registrarPago(a.codigo, metodo); setCobrando(false); }}>Registrar cobro</button>
            <button type="button" className="ms-boton ms-boton-chico ms-boton-linea" onClick={() => setCobrando(false)}>Cancelar</button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function AdminApartados({ b, filtro, alFiltrar }: { b: Controles; filtro: FiltroApartado; alFiltrar: (f: FiltroApartado) => void }) {
  const [cuando, setCuando] = useState<(typeof FILTROS_CITA)[number]>("Hoy");
  const hoy = hoyIso();
  const lista = b.apartados.filter((a) => cumple(a, filtro, b.ahora)).sort((x, y) => (filtro === "Por vencer" || filtro === "Activos" ? x.vence - y.vence : y.creado - x.creado));
  const citas = b.citas
    .filter((c) => (cuando === "Hoy" ? c.fecha === hoy : cuando === "Próximas" ? c.fecha > hoy : c.fecha < hoy))
    .sort((x, y) => (x.fecha + x.hora).localeCompare(y.fecha + y.hora));
  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
      <section className="min-w-0 xl:col-span-7">
        <h2 className="ms-h3 mb-3">Reservas de piezas</h2>
        <Pildoras nombre="Filtro de apartados" opciones={FILTROS} actual={filtro} alElegir={alFiltrar} rotulo={(f) => `${f} (${b.apartados.filter((a) => cumple(a, f, b.ahora)).length})`} />
        <ul className="mt-4 grid gap-4">{lista.map((a) => <FilaApartado key={a.codigo} a={a} b={b} />)}</ul>
        {!lista.length && <Vacio>No hay apartados en este filtro.</Vacio>}
      </section>
      <section className="min-w-0 xl:col-span-5">
        <h2 className="ms-h3 mb-3">Agenda de showroom</h2>
        <Pildoras nombre="Filtro de citas" opciones={FILTROS_CITA} actual={cuando} alElegir={setCuando} />
        <ul className="mt-4 grid gap-3">
          {citas.map((c) => (
            <li key={c.codigo} className="ms-tarjeta grid gap-2 p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-bold text-[#18181B]">{momento(c.hora, c.fecha)}</p>
                <Sello tono={c.estado === "Solicitada" ? "aviso" : c.estado === "Confirmada" ? "bien" : "neutro"}>{c.estado}</Sello>
              </div>
              <p className="text-sm"><b>{c.clienta}</b>, WhatsApp {c.whatsapp}</p>
              <p className="text-sm">{SEDES.find((s) => s.id === c.sede)!.nombre}, con {c.estilista}</p>
              {c.piezas.length > 0 && <p className="text-sm">Preparar: {c.piezas.map((x) => b.piezas.find((p) => p.codigo === x)?.nombre).join(", ")}.</p>}
              {c.nota && <p className="text-sm">{c.nota}</p>}
              {(c.estado === "Solicitada" || c.estado === "Confirmada") && (
                <div className="mt-1 flex flex-wrap gap-2">
                  {c.estado === "Solicitada" ? (
                    <button type="button" className="ms-boton ms-boton-chico" onClick={() => b.cambiarCita(c.codigo, "Confirmada")}>Confirmar cita</button>
                  ) : (
                    <button type="button" className="ms-boton ms-boton-chico" onClick={() => b.cambiarCita(c.codigo, "Realizada")}>Marcar realizada</button>
                  )}
                  <button type="button" className="ms-boton ms-boton-chico ms-boton-linea" onClick={() => b.cambiarCita(c.codigo, "Cancelada")}>Cancelar</button>
                </div>
              )}
            </li>
          ))}
        </ul>
        {!citas.length && <Vacio>No hay citas en este filtro.</Vacio>}
      </section>
    </div>
  );
}
