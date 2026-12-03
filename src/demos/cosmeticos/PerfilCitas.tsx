import { useState } from "react";
import { FRANJAS, diaCorto, hoyIso, momento, proximasFechas, quetzales, type Franja } from "./datos";
import { Pildoras, Sello } from "./Comunes";
import { cuandoCita, resumenSolicitud, type Cita, type Controles } from "./estado";

export default function PerfilCitas({ ambar, alVerTienda }: { ambar: Controles; alVerTienda: () => void }) {
  const proximas = ambar.citas
    .filter((c) => c.propia && c.estado !== "Atendida" && c.fecha >= hoyIso())
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  return (
    <div className="grid gap-6">
      <section className="am-tarjeta p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="am-h3">Próximas citas</h2>
          <button type="button" onClick={alVerTienda} className="am-boton am-boton-chico am-boton-linea">
            Pedir otra cita
          </button>
        </div>
        <ul className="mt-2 divide-y divide-[#EDE7DF]">
          {proximas.map((c) => (
            <Proxima key={c.codigo} c={c} ambar={ambar} />
          ))}
          {!proximas.length && <li className="py-5">No tienes citas pendientes.</li>}
        </ul>
      </section>
      <section className="am-tarjeta p-6">
        <h2 className="am-h3">Visitas anteriores</h2>
        <ul className="mt-2 divide-y divide-[#EDE7DF]">
          {ambar.visitas.map((v) => (
            <li key={v.id} className="flex flex-wrap justify-between gap-3 py-4">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-bold text-[#1C1917]">{v.titulo}</p>
                <p className="text-[0.84rem]">{momento(v.hora, v.fecha)}</p>
                <p className="text-[0.84rem]">{v.detalle}</p>
              </div>
              <p className="font-extrabold text-[#1C1917]">{quetzales(v.monto)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Proxima({ c, ambar }: { c: Cita; ambar: Controles }) {
  const fechas = proximasFechas();
  const [abierta, setAbierta] = useState(false);
  const [dia, setDia] = useState(fechas[0]);
  const [franja, setFranja] = useState<Franja>(c.franja);
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-[#1C1917]">{resumenSolicitud(c)}</p>
          <p className="text-[1.05rem] font-extrabold text-[#1C1917]">{cuandoCita(c)}</p>
          <p className="text-[0.82rem]">
            {c.codigo}
            {c.especialista && `, ${c.cabina} con ${c.especialista}`}
          </p>
        </div>
        <Sello estado={c.estado} />
      </div>
      <button type="button" aria-expanded={abierta} onClick={() => setAbierta(!abierta)} className="am-boton am-boton-chico am-boton-linea mt-3">
        {abierta ? "Dejar como está" : "Reprogramar"}
      </button>
      {abierta && (
        <div className="mt-3 grid gap-3 rounded-2xl bg-[#FAF8F5] p-4">
          <Pildoras blancas nombre="Nueva fecha" opciones={fechas} actual={dia} alElegir={setDia} rotulo={diaCorto} />
          <Pildoras blancas nombre="Momento del día" opciones={FRANJAS} actual={franja} alElegir={setFranja} />
          <button
            type="button"
            onClick={() => {
              ambar.reprogramar(c.codigo, dia, franja);
              setAbierta(false);
            }}
            className="am-boton am-boton-chico justify-self-start"
          >
            Enviar cambio
          </button>
          <p className="text-[0.8rem]">El salón vuelve a confirmarte la hora.</p>
        </div>
      )}
    </li>
  );
}
