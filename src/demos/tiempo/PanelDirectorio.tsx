import { enMora, numero, plural, puntosDe, titularDe, type Accion, type Club } from "./club";
import { Pildoras } from "./piezas";

export type FiltroDirectorio = "todos" | "aldia" | "pendiente" | "restringidos" | "enlinea";

type PropsBandeja = { club: Club; despachar: (accion: Accion) => void; avisar: (mensaje: string) => void };

export default function PanelDirectorio({
  club,
  despachar,
  avisar,
  filtro,
  onFiltro,
}: PropsBandeja & { filtro: FiltroDirectorio; onFiltro: (f: FiltroDirectorio) => void }) {
  const cumple: Record<FiltroDirectorio, (s: Club["socios"][number]) => boolean> = {
    todos: () => true,
    aldia: (s) => !enMora(s),
    pendiente: enMora,
    restringidos: (s) => s.restringido,
    enlinea: (s) => Boolean(s.inscripcion),
  };
  const opciones: [FiltroDirectorio, string][] = [
    ["todos", "Todos"],
    ["aldia", "Al día"],
    ["pendiente", "Cuota pendiente"],
    ["restringidos", "Restringidos"],
    ["enlinea", "Altas en línea"],
  ];
  const visibles = club.socios.filter(cumple[filtro]).sort((a, b) => Number(Boolean(b.inscripcion)) - Number(Boolean(a.inscripcion)));

  return (
    <>
      <div className="border-b border-[var(--linea)] px-4 py-3 sm:px-5">
        <Pildoras
          etiqueta="Filtrar socios"
          activa={filtro}
          onElegir={onFiltro}
          opciones={opciones.map(([id, texto]) => ({ id, texto: `${texto} (${club.socios.filter(cumple[id]).length})` }))}
        />
      </div>
      {visibles.length === 0 ? (
        <p className="c-suave p-8 text-center text-[0.88rem]">No hay contratos en este filtro.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-[0.82rem]">
            <thead>
              <tr className="c-suave border-b border-[var(--linea)] text-[0.72rem]">
                <th className="py-3 pl-5 pr-3 font-bold">Contrato y socio</th>
                <th className="py-3 pr-3 font-bold">Nivel</th>
                <th className="py-3 pr-3 text-right font-bold">Puntos disponibles</th>
                <th className="py-3 pr-3 font-bold">Pago</th>
                <th className="py-3 pr-5 font-bold">Reservas</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((s) => {
                const puntos = puntosDe(club, s);
                const mora = enMora(s);
                return (
                  <tr key={s.id} className="border-b border-[var(--linea)] last:border-0">
                    <td className="py-3 pl-5 pr-3">
                      <p className="whitespace-nowrap font-bold">#{s.contrato}</p>
                      <p className="c-suave text-[0.76rem]">{s.familia}</p>
                      <p className="c-suave text-[0.72rem]">
                        {titularDe(s).nombre} · {s.telefono} · {plural(s.grupo.length, "autorizado")}
                      </p>
                      <p className="c-suave text-[0.72rem]">NIT {s.facturacion.nit}</p>
                      {s.emergencia.nombre && (
                        <p className="c-suave text-[0.72rem]">
                          Emergencia: {s.emergencia.nombre} · {s.emergencia.telefono}
                        </p>
                      )}
                      {s.inscripcion && <span className="c-insignia c-azul mt-1">Alta en línea</span>}
                    </td>
                    <td className="py-3 pr-3 font-semibold">{s.nivel}</td>
                    <td className="py-3 pr-3 text-right">
                      <p className="font-bold">{numero(puntos.disponibles)}</p>
                      <p className="c-suave text-[0.72rem]">de {numero(puntos.asignados)}</p>
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`c-insignia whitespace-nowrap ${mora ? "c-rojo" : "c-verde"}`}>
                        {mora ? "Cuota pendiente" : "Al día"}
                      </span>
                      {s.cuota.estado === "verificacion" && (
                        <p className="mt-1 whitespace-nowrap text-[0.7rem] font-bold text-[#92400e]">Boleta en verificación</p>
                      )}
                    </td>
                    <td className="py-3 pr-5">
                      {s.restringido || mora ? (
                        <button
                          type="button"
                          className={`c-btn whitespace-nowrap ${s.restringido ? "c-btn-turquesa" : "c-btn-borde"}`}
                          onClick={() => {
                            despachar({ tipo: "restringir", socioId: s.id, restringido: !s.restringido });
                            avisar(`Reservas ${s.restringido ? "activadas" : "restringidas"} para ${s.familia}.`);
                          }}
                        >
                          {s.restringido ? "Activar reservas" : "Restringir reservas"}
                        </button>
                      ) : (
                        <span className="c-suave font-semibold">Activas</span>
                      )}
                      {s.restringido && <p className="mt-1 text-[0.7rem] font-bold text-[#991b1b]">Restringidas por mora</p>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
