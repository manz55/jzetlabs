import { Modal } from "@/components/Modal";
import {
  documentoCompleto,
  edadesDe,
  enMoneda,
  pagoPendienteDe,
  rangoFechas,
  resortDe,
  socioDe,
  ventanaDe,
  type Club,
} from "./club";
import { CabezaModal, CodigoQR, DORADO_COLOR, LogoCoralis } from "./piezas";

export default function PaseDigital({ club, estadiaId, alCerrar }: { club: Club; estadiaId: string; alCerrar: () => void }) {
  const estadia = club.estadias.find((e) => e.id === estadiaId)!;
  const socio = socioDe(club, estadia.socioId);
  const resort = resortDe(estadia.resortId);
  const responsable = estadia.huespedes[0];
  const ventana = ventanaDe(estadia);
  const porPagar = pagoPendienteDe(club, estadia.id);
  const datos = [
    ["Responsable", responsable.nombre],
    ["Documento", documentoCompleto(responsable)],
    ["Calidad", estadia.esInvitado ? `Invitado de ${socio.familia}` : `Socio ${socio.nivel}`],
    ["Viajan", `${estadia.huespedes.length} · ${edadesDe(estadia.huespedes)}`],
    ["Fechas", rangoFechas(estadia.entrada, estadia.salida)],
    ["Check-in", ventana.llegada],
    ["Check-out", ventana.regreso],
    ...(porPagar ? [["Por pagar en sala", enMoneda(porPagar, porPagar.moneda)]] : []),
  ];

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Pase digital de acceso" ancho="sm:w-[min(28rem,92vw)]">
      <div className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="Pase digital de acceso" detalle="Preséntelo en recepción junto con su documento de identificación." />
        <div className="overflow-hidden rounded-2xl bg-[var(--carbon)] text-white">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <LogoCoralis size="sm" />
            <span className="c-insignia whitespace-nowrap" style={{ background: DORADO_COLOR }}>
              VIP · #{socio.contrato}
            </span>
          </div>
          <div className="px-5 py-4">
            <p className="c-serif text-[1.45rem] leading-tight">{estadia.villa}</p>
            <p className="text-[0.8rem] text-white/65">
              {resort.nombre} · {resort.pais}
            </p>
            <CodigoQR codigo={estadia.id} etiqueta={`Código QR de la reserva ${estadia.id}`} className="mx-auto mt-4 w-44" />
            <p className="mt-2 text-center text-[1.05rem] font-bold tracking-[0.18em]">{estadia.id}</p>
            <dl className="mt-4 grid gap-2.5 border-t border-white/10 pt-4 text-[0.82rem]">
              {datos.map(([etiqueta, valor]) => (
                <div key={etiqueta} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-white/55">{etiqueta}</dt>
                  <dd className="text-right font-semibold">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="rounded-2xl bg-[var(--crema)] p-4 text-[0.82rem]">
          <p className="font-bold">Instrucciones de llegada</p>
          <p className="c-suave mt-1">{resort.llegada}</p>
          {estadia.traslado && <p className="mt-2 font-semibold">Traslado confirmado: {estadia.traslado}</p>}
        </div>
      </div>
    </Modal>
  );
}
