import { ArrowRight, Plus, Receipt, Wallet } from "lucide-react";
import {
  describirInscripcion,
  describirSolicitud,
  enMoneda,
  enMora,
  fechaCorta,
  numero,
  planDe,
  puntosDe,
  venceCuota,
} from "./club";
import { InsigniaSolicitud } from "./piezas";
import type { PropsPortal } from "./VistaPortal";

export function Billetera({ club, socio, onTrasladar, onRecargar }: PropsPortal & { onTrasladar: () => void }) {
  const puntos = puntosDe(club, socio);
  const tramos = [
    { texto: "Utilizados", valor: puntos.utilizados, color: "#a8a29e" },
    { texto: "Reservados", valor: puntos.reservados, color: "var(--dorado)" },
    { texto: "Canjeados", valor: puntos.canjeados, color: "#fcd34d" },
    { texto: "Trasladados", valor: puntos.trasladados, color: "#5eead4" },
    { texto: "Disponibles", valor: puntos.disponibles, color: "rgba(255,255,255,0.18)" },
  ].filter((t) => t.valor > 0);
  const puedeTrasladar = socio.puntosVencen < "2027";
  const recargas = club.solicitudes.filter((s) => s.tipo === "recarga" && s.socioId === socio.id && s.estado !== "aprobada");

  return (
    <section className="rounded-[1.125rem] bg-[var(--carbon)] p-5 text-white sm:p-6">
      <h2 className="flex items-center gap-2 text-[0.85rem] font-bold">
        <Wallet size={16} className="text-[#f59e0b]" /> Billetera de Puntos
      </h2>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[0.74rem] text-white/60">Puntos disponibles</p>
          <p className="text-[2.1rem] font-extrabold leading-tight">{numero(puntos.disponibles)}</p>
        </div>
        <div>
          <p className="text-[0.74rem] text-white/60">Puntos reservados</p>
          <p className="text-[2.1rem] font-extrabold leading-tight text-[#f59e0b]">{numero(puntos.reservados)}</p>
        </div>
      </div>

      <div
        className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/10"
        role="img"
        aria-label={tramos.map((t) => `${t.texto}: ${numero(t.valor)} puntos`).join(", ")}
      >
        {tramos.map((t) => (
          <span key={t.texto} style={{ width: `${(t.valor / puntos.asignados) * 100}%`, background: t.color }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.74rem] text-white/70">
        {tramos.map((t) => (
          <li key={t.texto} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: t.color }} />
            {t.texto} {numero(t.valor)}
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-white/10 pt-3 text-[0.78rem] text-white/70">
        {numero(puntos.asignados)} pts asignados · Vencen el <b className="text-white">{fechaCorta(socio.puntosVencen)}</b>
      </p>
      {recargas.map((r) => (
        <p key={r.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/10 p-3 text-[0.8rem]">
          {describirSolicitud(club, r).titulo}
          <InsigniaSolicitud solicitud={r} />
        </p>
      ))}
      <button type="button" className="c-btn c-btn-dorado mt-4 w-full" onClick={onRecargar}>
        <Plus size={15} /> Comprar puntos extra
      </button>
      {puedeTrasladar && (
        <button
          type="button"
          className="c-btn mt-2 w-full border-white/25 text-white hover:bg-white/10"
          onClick={onTrasladar}
          disabled={puntos.disponibles === 0}
        >
          {puntos.disponibles === 0 ? "Sin puntos por transferir" : "Transferir puntos a 2027"} <ArrowRight size={15} />
        </button>
      )}
    </section>
  );
}

export function Historial({ socio }: PropsPortal) {
  const movimientos = [...socio.movimientos].reverse().sort((a, b) => b.fecha.localeCompare(a.fecha));
  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <h2 className="text-[1rem] font-bold">Historial de puntos</h2>
      <table className="mt-3 w-full text-left text-[0.8rem]">
        <thead>
          <tr className="c-suave border-b border-[var(--linea)] text-[0.72rem]">
            <th className="py-2 pr-3 font-bold">Fecha</th>
            <th className="py-2 pr-3 font-bold">Concepto</th>
            <th className="py-2 text-right font-bold">Puntos</th>
          </tr>
        </thead>
        <tbody>
          {movimientos.map((m) => (
            <tr key={m.id} className="border-b border-[var(--linea)] last:border-0">
              <td className="c-suave whitespace-nowrap py-2.5 pr-3">{fechaCorta(m.fecha)}</td>
              <td className="py-2.5 pr-3 font-semibold">{m.concepto}</td>
              <td className={`whitespace-nowrap py-2.5 text-right font-bold ${m.puntos > 0 ? "text-[#166534]" : ""}`}>
                {m.puntos > 0 ? "+" : ""}
                {numero(m.puntos)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function Inscripcion({ socio }: PropsPortal) {
  const resumen = describirInscripcion(socio.nivel, socio.inscripcion!);
  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[1rem] font-bold">Mi inscripción</h2>
        <span className="c-insignia c-ambar">Cobro por confirmar</span>
      </div>
      <p className="mt-3 text-[1.5rem] font-extrabold leading-tight">{resumen.titulo}</p>
      <p className="c-suave mt-1 text-[0.82rem]">{resumen.detalle}</p>
      <p className="c-suave mt-2 text-[0.8rem]">El enlace de cobro seguro se envía a {socio.correo}.</p>
    </section>
  );
}

export function CuotaAnual({ club, socio, onReportar }: PropsPortal & { onReportar: () => void }) {
  const plan = planDe(socio);
  const { anio, estado } = socio.cuota;
  const mora = enMora(socio);
  const reporte = club.solicitudes.filter((s) => s.socioId === socio.id && s.tipo === "pago").at(-1);
  const proximoCobro = venceCuota(estado === "pagada" ? anio + 1 : anio);

  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[1rem] font-bold">
          <Receipt size={17} className="text-[var(--dorado)]" /> Cuota de mantenimiento
        </h2>
        {reporte && reporte.estado !== "aprobada" ? (
          <InsigniaSolicitud solicitud={reporte} />
        ) : (
          <span className={`c-insignia ${estado === "pagada" ? "c-verde" : mora ? "c-rojo" : "c-gris"}`}>
            {estado === "pagada" ? `Cuota ${anio} pagada` : mora ? `Cuota ${anio} vencida` : `Cuota ${anio} por cobrar`}
          </span>
        )}
      </div>
      <p className="mt-3 text-[1.6rem] font-extrabold leading-tight">
        ${numero(plan.mantenimientoUSD)} USD · Q{numero(plan.mantenimientoQ)}
      </p>
      <p className="c-suave mt-1 text-[0.82rem]">
        {mora ? `Venció el ${fechaCorta(venceCuota(anio))}` : `Próximo cobro: ${fechaCorta(proximoCobro)}`}
      </p>
      {estado === "verificacion" && reporte && (
        <p className="mt-3 rounded-xl bg-[#fffbeb] p-3 text-[0.8rem] text-[#92400e]">
          {describirSolicitud(club, reporte).detalle}. El Club confirmará el pago.
        </p>
      )}
      {estado === "pendiente" && reporte?.estado === "rechazada" && (
        <p className="mt-3 rounded-xl bg-[#fef2f2] p-3 text-[0.8rem] text-[#991b1b]">
          El Club no validó el comprobante ({describirSolicitud(club, reporte).detalle}). Revise el número y repórtelo de nuevo.
        </p>
      )}
      {estado === "pendiente" && (
        <button type="button" className="c-btn c-btn-turquesa mt-4 w-full" onClick={onReportar}>
          Reportar comprobante de mantenimiento
        </button>
      )}
    </section>
  );
}

export function MisPagos({ club, socio }: PropsPortal) {
  const pagos = club.pagos.filter((p) => p.socioId === socio.id).reverse();
  if (pagos.length === 0) return null;
  return (
    <section className="c-tarjeta p-5 sm:p-6">
      <h2 className="text-[1rem] font-bold">Mis pagos</h2>
      <ul className="mt-2 divide-y divide-[var(--linea)]">
        {pagos.map((p) => (
          <li key={p.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-[0.84rem] font-bold">{p.concepto}</p>
              <p className="c-suave text-[0.74rem]">{p.metodo}</p>
              <p className="text-[0.74rem] font-bold text-[#166534]">
                {p.estado === "pendiente" ? `Ganará +${numero(p.puntosGanados)} pts` : p.estado === "pagado" ? `+${numero(p.puntosGanados)} pts` : ""}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[0.9rem] font-extrabold">{enMoneda(p, p.moneda)}</p>
              <span className={`c-insignia ${p.estado === "pagado" ? "c-verde" : p.estado === "pendiente" ? "c-ambar" : "c-gris"}`}>
                {p.estado === "pagado" ? "Pagado" : p.estado === "pendiente" ? "Pendiente en sala" : "Anulado"}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
