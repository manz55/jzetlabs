import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Mail, MessageCircle, Printer } from "lucide-react";
import {
  BONIFICACION_MENSUAL,
  DOMICILIO,
  EMPRESA,
  HOY,
  NOMBRE_BANCO,
  TEMA,
  fechaCorta,
  fechaLarga,
  qz,
  resumenBoleta,
  type Boleta,
  type Colaborador,
  type SolicitudConstancia,
} from "./datos";
import { Dialogo } from "./Piezas";

function Firmas({ nombres }: { nombres: string[] }) {
  return (
    <div className="mt-14 grid grid-cols-2 gap-8 text-center text-xs text-slate-600">
      {nombres.map((n) => (
        <p key={n} className="border-t border-slate-400 pt-2 font-semibold">
          {n}
        </p>
      ))}
    </div>
  );
}

function HojaBoleta({ colaborador, boleta }: { colaborador: Colaborador; boleta: Boleta }) {
  const filas = [
    { concepto: "Salario base de la quincena", devengado: boleta.base },
    { concepto: "Bonificación Incentivo (mitad de Q250.00)", devengado: boleta.bonificacion },
    { concepto: `Horas extraordinarias (${boleta.horas})`, devengado: boleta.extra },
    { concepto: "Cuota laboral IGSS 4.83%", descuento: boleta.igss },
  ];
  return (
    <article className="text-[#0F172A]">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#0F172A] pb-3">
        <div>
          <p className="text-base font-extrabold">{EMPRESA}</p>
          <p className="text-xs text-slate-600">{DOMICILIO}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-extrabold uppercase tracking-wide">Boleta de pago</p>
          <p className="text-xs text-slate-600">{boleta.periodo.rango}</p>
        </div>
      </header>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
        {[
          ["Colaborador", colaborador.nombre],
          ["Puesto", colaborador.puesto],
          ["Depósito", `${NOMBRE_BANCO[colaborador.banco]} · ${colaborador.cuenta}`],
          ["Fecha de pago", fechaCorta(boleta.pagadaEl)],
        ].map(([etiqueta, valor]) => (
          <div key={etiqueta} className="min-w-0">
            <dt className="text-xs text-slate-500">{etiqueta}</dt>
            <dd className="font-bold">{valor}</dd>
          </div>
        ))}
      </dl>
      <table className="mt-5 w-full text-[0.82rem] tabular-nums sm:text-sm">
        <thead>
          <tr className="border-y border-slate-300 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="py-2 font-bold">Concepto</th>
            <th className="py-2 pl-2 text-right font-bold">Devengado</th>
            <th className="py-2 pl-2 text-right font-bold">Descuento</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.concepto} className="border-b border-slate-100">
              <td className="py-2">{f.concepto}</td>
              <td className="whitespace-nowrap py-2 pl-2 text-right">{f.devengado === undefined ? "" : qz(f.devengado)}</td>
              <td className="whitespace-nowrap py-2 pl-2 text-right">{f.descuento === undefined ? "" : qz(f.descuento)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#F1F5F9] px-4 py-3">
        <p className="text-sm font-bold">Líquido recibido</p>
        <p className="text-xl font-extrabold tabular-nums">{qz(boleta.liquido)}</p>
      </div>
      <Firmas nombres={["Planilla y Recursos Humanos", `Recibí conforme: ${colaborador.nombre}`]} />
    </article>
  );
}

function HojaConstancia({ colaborador, solicitud }: { colaborador: Colaborador; solicitud: SolicitudConstancia }) {
  const emitida = solicitud.resuelta ?? HOY;
  return (
    <article className="text-[0.92rem] leading-relaxed text-[#0F172A]">
      <header className="border-b-2 border-[#0F172A] pb-3">
        <p className="text-base font-extrabold">{EMPRESA}</p>
        <p className="text-xs text-slate-600">{DOMICILIO}</p>
      </header>
      <p className="mt-5 text-right">Guatemala, {fechaLarga(emitida)}</p>
      <p className="mt-4 font-bold">
        Señores
        <br />
        {solicitud.dirigida}
      </p>
      <p className="mt-4">
        Por este medio hacemos constar que <strong>{colaborador.nombre}</strong> labora en {EMPRESA} desde el{" "}
        {fechaLarga(colaborador.ingreso)}, en el puesto de <strong>{colaborador.puesto}</strong>.
      </p>
      <p className="mt-3 tabular-nums">
        Devenga un salario base mensual de <strong>{qz(colaborador.salario)}</strong>, más la Bonificación Incentivo de{" "}
        <strong>{qz(BONIFICACION_MENSUAL)}</strong>, con los descuentos de ley correspondientes.
      </p>
      <p className="mt-3">Se extiende la presente a solicitud de la persona interesada, para los usos que estime convenientes.</p>
      <p className="mt-4">Atentamente,</p>
      <div className="max-w-xs">
        <p className="mt-14 border-t border-slate-400 pt-2 text-xs font-semibold text-slate-600">Recursos Humanos · {solicitud.id}</p>
      </div>
    </article>
  );
}

function CopiaImpresa({ children }: { children: ReactNode }) {
  return createPortal(
    <div className="cn-impresion" style={TEMA}>
      {children}
    </div>,
    document.body,
  );
}

export function BoletaOficial({ colaborador, boleta, alCerrar }: { colaborador: Colaborador; boleta: Boleta; alCerrar: () => void }) {
  const mensaje = encodeURIComponent(resumenBoleta(colaborador, boleta));
  const asunto = encodeURIComponent(`Boleta de pago · ${boleta.periodo.nombre}`);
  return (
    <>
      <Dialogo titulo="Boleta oficial" detalle={boleta.periodo.nombre} alCerrar={alCerrar} ancho="42rem">
        <div className="rounded-xl border border-slate-200 p-4 sm:p-6">
          <HojaBoleta colaborador={colaborador} boleta={boleta} />
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.print()} className="cn-boton cn-primario">
            <Printer size={16} aria-hidden />
            Imprimir boleta
          </button>
          <a href={`https://wa.me/?text=${mensaje}`} target="_blank" rel="noopener noreferrer" className="cn-boton cn-borde">
            <MessageCircle size={16} aria-hidden />
            Enviar por WhatsApp
          </a>
          <a href={`mailto:?subject=${asunto}&body=${mensaje}`} className="cn-boton cn-borde">
            <Mail size={16} aria-hidden />
            Enviar por correo
          </a>
        </div>
      </Dialogo>
      <CopiaImpresa>
        <HojaBoleta colaborador={colaborador} boleta={boleta} />
      </CopiaImpresa>
    </>
  );
}

export function ConstanciaOficial({
  colaborador,
  solicitud,
  alCerrar,
}: {
  colaborador: Colaborador;
  solicitud: SolicitudConstancia;
  alCerrar: () => void;
}) {
  return (
    <>
      <Dialogo titulo="Constancia laboral" detalle="Carta de ingresos aprobada" alCerrar={alCerrar} ancho="40rem">
        <div className="rounded-xl border border-slate-200 p-4 sm:p-7">
          <HojaConstancia colaborador={colaborador} solicitud={solicitud} />
        </div>
        <button type="button" onClick={() => window.print()} className="cn-boton cn-primario mt-5">
          <Printer size={16} aria-hidden />
          Imprimir constancia
        </button>
      </Dialogo>
      <CopiaImpresa>
        <HojaConstancia colaborador={colaborador} solicitud={solicitud} />
      </CopiaImpresa>
    </>
  );
}
