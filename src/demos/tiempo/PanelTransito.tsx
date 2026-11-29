import { ArrowRight, ArrowRightLeft, Check } from "lucide-react";
import { HOY, type Estadia } from "./datos";
import {
  conexionesInterSede,
  diasEntre,
  documentoCompleto,
  fechaCorta,
  plural,
  resortDe,
  socioDe,
  titularDe,
  type Accion,
  type Club,
} from "./club";

const salidaDeOrigen = (origen: Estadia) => {
  if (origen.estado === "transito") return "registró salida y está en tránsito desde";
  if (origen.estado === "checkout") return "registró salida en";
  return origen.salida === HOY ? "sale hoy de" : `tiene salida programada el ${fechaCorta(origen.salida)} de`;
};

const llegadaADestino = (destino: Estadia) => {
  const horas = diasEntre(HOY, destino.entrada) * 24;
  return horas <= 0 ? "tiene llegada programada hoy" : `tiene llegada programada en ${horas} horas`;
};

export default function PanelTransito({
  club,
  despachar,
  avisar,
  onFicha,
}: {
  club: Club;
  despachar: (accion: Accion) => void;
  avisar: (mensaje: string) => void;
  onFicha: (estadiaId: string) => void;
}) {
  const conexiones = conexionesInterSede(club);
  const porConfirmar = conexiones.filter((c) => !c.destino.recepcionConfirmada).length;

  return (
    <section
      id="transito"
      aria-labelledby="titulo-transito"
      className="scroll-mt-28 overflow-hidden rounded-[1.125rem] bg-[var(--carbon)] text-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <h2 id="titulo-transito" className="flex items-center gap-2.5 text-[1.05rem] font-bold">
          <ArrowRightLeft size={20} className="shrink-0 text-[#f59e0b]" /> Tránsito Regional entre Sedes
        </h2>
        <span className={`c-insignia ${porConfirmar ? "c-ambar" : "c-verde"}`}>
          {porConfirmar ? `${plural(porConfirmar, "recepción", "recepciones")} por confirmar` : "Todo confirmado en destino"}
        </span>
      </div>
      {conexiones.length === 0 ? (
        <p className="px-5 py-6 text-[0.88rem] text-white/70 sm:px-6">No hay socios moviéndose entre sedes en los próximos días.</p>
      ) : (
        <ul className="divide-y divide-white/10">
          {conexiones.map(({ origen, destino }) => {
            const socio = socioDe(club, origen.socioId);
            const desde = resortDe(origen.resortId);
            const hacia = resortDe(destino.resortId);
            const responsable = destino.huespedes[0] ?? titularDe(socio);
            return (
              <li key={origen.id} className="grid gap-3 px-5 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-[0.78rem] font-bold text-white/70">
                    {desde.nombreCorto} {desde.codigo}
                    <ArrowRight size={14} className="text-[#f59e0b]" />
                    {hacia.nombreCorto} {hacia.codigo}
                    <span>Contrato #{socio.contrato}</span>
                  </p>
                  <p className="mt-1.5 text-[0.92rem] leading-relaxed">
                    <b>Aviso Inter-Sede:</b> {socio.familia}, {plural(destino.huespedes.length, "huésped", "huéspedes")} (
                    {documentoCompleto(responsable)}) {salidaDeOrigen(origen)}{" "}
                    <b>
                      Coralis {desde.pais} ({desde.nombreCorto})
                    </b>{" "}
                    y {llegadaADestino(destino)} a{" "}
                    <b>
                      Coralis {hacia.pais} ({hacia.nombre})
                    </b>
                    , {destino.villa}.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <button
                    type="button"
                    className="c-btn border-white/25 text-white hover:bg-white/10"
                    onClick={() => onFicha(destino.id)}
                  >
                    Ver huéspedes
                  </button>
                  {destino.recepcionConfirmada ? (
                    <span className="c-insignia c-verde !px-4 !py-2.5 !text-[0.8rem]">
                      <Check size={15} /> Recepción confirmada en {hacia.nombreCorto}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="c-btn c-btn-dorado"
                      onClick={() => {
                        despachar({ tipo: "confirmarRecepcion", estadiaId: destino.id });
                        avisar(`${hacia.nombreCorto} confirmó que recibirá a ${socio.familia}.`);
                      }}
                    >
                      <Check size={15} /> Confirmar recepción en sede destino
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
