import { useState } from "react";
import { Check, Clock } from "lucide-react";
import { qz } from "../comun";
import { irASeccion } from "./AuraDemo";
import {
  CLIENTA, ESPECIALISTAS, FOTOS, PAQUETES, TEL_CLIENTA, TRATAMIENTOS, conDescuento, cuando, cuponesPara, especialista, foto, horasLibres, porAgendar, precioPaquete, primerHueco, quienesAtienden, tratamiento,
  type Aura, type Cita, type EspecialistaId, type Sesiones, type TratamientoId,
} from "./datos";
import { Horario } from "./Piezas";

export type Eleccion = { tratamientoId: TratamientoId; sesiones: 1 | Sesiones; usarPaquete: boolean };

type Props = { aura: Aura; eleccion: Eleccion; alElegir: (e: Eleccion) => void; alVerPerfil: () => void };

export function Estudio({ aura, eleccion, alElegir, alVerPerfil }: Props) {
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:py-16">
        <div className="min-w-0">
          <p className="text-[0.88rem] font-semibold text-[var(--salvia-hondo)]">Zona 14, a cinco minutos de Zona 10, Ciudad de Guatemala</p>
          <h1 className="titular mt-3 text-[2.9rem] font-semibold leading-[1.02] sm:text-[4.2rem]">Cuidado pensado para su piel, su mirada y su descanso</h1>
          <p className="mt-5 max-w-xl text-[1.02rem] text-[var(--suave)]">
            Faciales, pestañas, cejas, manos y rituales de spa con una especialista que conoce su ficha. Aparte su horario en línea y lleve la cuenta de sus sesiones.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => irASeccion("agendar")} className="boton boton-tinta">
              Agendar mi cita
            </button>
            <button type="button" onClick={() => irASeccion("tratamientos")} className="boton boton-borde">
              Ver tratamientos
            </button>
          </div>
        </div>
        <img src={foto(FOTOS.portada, 1100, 880)} alt="Sala de cabinas del estudio con camillas, plantas y luz cálida" className="aspect-[5/4] w-full rounded-[1.75rem] object-cover" />
      </section>

      <section id="tratamientos" className="seccion bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="titular text-[2.5rem] font-semibold leading-tight">Tratamientos y paquetes</h2>
          <p className="mt-2 text-[var(--suave)]">Con el paquete de 3 sesiones ahorra el 10% y con el de 5, el 15%.</p>
          <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {TRATAMIENTOS.map((t) => (
              <Tarjeta
                key={t.id}
                aura={aura}
                id={t.id}
                alReservar={(sesiones) => {
                  alElegir({ tratamientoId: t.id, sesiones, usarPaquete: false });
                  irASeccion("agendar");
                }}
              />
            ))}
          </ul>
        </div>
      </section>

      <Agendador aura={aura} eleccion={eleccion} alElegir={alElegir} alVerPerfil={alVerPerfil} />

      <section id="estudio" className="seccion bg-[var(--arena)]">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-14">
          <img src={foto(FOTOS.estudio, 900, 640)} alt="Masaje facial en cabina" loading="lazy" className="aspect-[7/5] w-full rounded-[1.5rem] object-cover" />
          <div>
            <h2 className="titular text-[2.5rem] font-semibold leading-tight">Un estudio tranquilo, con cinco cabinas</h2>
            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
              {[
                ["Dónde estamos", "Zona 14, con parqueo para clientas"],
                ["Horario", "Todos los días, de 09:00 a 19:30"],
                ["Formas de pago", "Visanet, NeoNet, transferencia BI o BAC y efectivo"],
                ["Cambios de cita", "Desde Mi Perfil, con 12 horas de anticipación"],
              ].map(([a, b]) => (
                <div key={a}>
                  <dt className="text-[0.8rem] font-bold">{a}</dt>
                  <dd className="text-[0.92rem] text-[var(--suave)]">{b}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}

function Tarjeta({ aura, id, alReservar }: { aura: Aura; id: TratamientoId; alReservar: (s: 1 | Sesiones) => void }) {
  const t = tratamiento(id);
  const precio = aura.precios[id];
  const [sesiones, setSesiones] = useState<1 | Sesiones>(1);
  const total = sesiones === 1 ? precio : precioPaquete(precio, sesiones);
  const promo = aura.promos.find((p) => p.activa && p.tratamientoId === id);
  return (
    <li className="tarjeta flex min-w-0 flex-col overflow-hidden">
      <div className="relative">
        <img src={foto(t.foto, 700, 470)} alt={t.nombre} loading="lazy" className="aspect-[3/2] w-full object-cover" />
        {promo && <span className="sello">{promo.porcentaje}% con {promo.codigo}</span>}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3 className="titular text-[1.65rem] font-semibold leading-tight">{t.nombre}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-[0.82rem] font-semibold text-[var(--salvia-hondo)]">
            <Clock size={14} strokeWidth={1.6} aria-hidden /> {t.minutos} minutos
          </p>
        </div>
        <ul className="grid gap-1.5 text-[0.86rem] text-[var(--suave)]">
          {t.beneficios.map((b) => (
            <li key={b} className="flex gap-2">
              <Check size={15} strokeWidth={1.6} aria-hidden className="mt-1 shrink-0 text-[var(--salvia)]" /> {b}
            </li>
          ))}
        </ul>
        <div className="mt-auto grid grid-cols-3 gap-2" role="group" aria-label={`Modalidad de ${t.nombre}`}>
          {([1, ...PAQUETES] as const).map((n) => (
            <button key={n} type="button" aria-pressed={sesiones === n} onClick={() => setSesiones(n)} className="opcion opcion-alta">
              {n === 1 ? "1 sesión" : `${n} sesiones`}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p>
            <b className="block text-[1.6rem] leading-tight">{qz(total)}</b>
            <span className="text-[0.8rem] text-[var(--suave)]">{sesiones === 1 ? "Precio por sesión" : `Ahorra ${qz(precio * sesiones - total)}`}</span>
          </p>
          <button type="button" onClick={() => alReservar(sesiones)} className="boton boton-salvia boton-chico">
            Reservar
          </button>
        </div>
      </div>
    </li>
  );
}

function Agendador({ aura, eleccion, alElegir, alVerPerfil }: Props) {
  const { tratamientoId, sesiones, usarPaquete } = eleccion;
  const t = tratamiento(tratamientoId);
  const capaces = quienesAtienden(tratamientoId);
  const [preferida, setPreferida] = useState<EspecialistaId>("valeria");
  const especialistaId = capaces.some((e) => e.id === preferida) ? preferida : capaces[0].id;
  const [fechaElegida, setFecha] = useState("");
  const [horaElegida, setHora] = useState("");
  const [promoId, setPromo] = useState("");
  const [lista, setLista] = useState<Cita | null>(null);

  const fecha = fechaElegida && horasLibres(aura.estado, especialistaId, tratamientoId, fechaElegida).length ? fechaElegida : (primerHueco(aura.estado, especialistaId, tratamientoId)?.fecha ?? "");
  const hora = horasLibres(aura.estado, especialistaId, tratamientoId, fecha).includes(horaElegida) ? horaElegida : "";

  const propio = aura.paquetes.find((p) => p.clienta === CLIENTA && p.tratamientoId === tratamientoId && p.pagado && porAgendar(aura.estado, p) > 0);
  const conPropio = usarPaquete && !!propio;
  const cupones = cuponesPara(aura.promos, tratamientoId);
  const promo = cupones.find((p) => p.id === promoId);
  const precio = aura.precios[tratamientoId];
  const total = conPropio ? 0 : sesiones === 1 ? conDescuento(precio, promo) : precioPaquete(precio, sesiones);

  const cambiar = (c: Partial<Eleccion>) => {
    setLista(null);
    alElegir({ ...eleccion, ...c });
  };

  function enviar() {
    if (!hora) return;
    const cita = aura.crearCita({ clienta: CLIENTA, tel: TEL_CLIENTA, tratamientoId, especialistaId, fecha, hora, estado: "pendiente", sesiones: conPropio ? 1 : sesiones, paqueteId: conPropio ? propio.id : undefined, promoId: promo?.id });
    if (!cita) return;
    setLista(cita);
    setHora("");
    setPromo("");
    alElegir({ ...eleccion, sesiones: 1, usarPaquete: false });
  }

  return (
    <section id="agendar" className="seccion">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="titular text-[2.5rem] font-semibold leading-tight">Agende su cita</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="tarjeta grid min-w-0 gap-7 p-5 sm:p-6 lg:col-span-8">
            <fieldset className="min-w-0">
              <legend className="rotulo">Tratamiento</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {TRATAMIENTOS.map((x) => (
                  <button key={x.id} type="button" aria-pressed={x.id === tratamientoId} onClick={() => cambiar({ tratamientoId: x.id, usarPaquete: false })} className="opcion">
                    {x.corto}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {([1, ...PAQUETES] as const).map((n) => (
                  <button key={n} type="button" aria-pressed={!conPropio && sesiones === n} onClick={() => cambiar({ sesiones: n, usarPaquete: false })} className="opcion">
                    {n === 1 ? `1 sesión, ${qz(precio)}` : `${n} sesiones, ${qz(precioPaquete(precio, n))}`}
                  </button>
                ))}
                {propio && (
                  <button type="button" aria-pressed={conPropio} onClick={() => cambiar({ usarPaquete: true, sesiones: 1 })} className="opcion">
                    Usar mi paquete, quedan {porAgendar(aura.estado, propio)}
                  </button>
                )}
              </div>
            </fieldset>

            <fieldset className="min-w-0">
              <legend className="rotulo">Especialista</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {ESPECIALISTAS.map((e) => {
                  const puede = e.atiende.includes(tratamientoId);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      aria-pressed={e.id === especialistaId}
                      disabled={!puede}
                      onClick={() => {
                        setPreferida(e.id);
                        setLista(null);
                      }}
                      className="opcion opcion-persona"
                    >
                      <b>{e.nombre}</b>
                      <span>{puede ? e.oficio : "No atiende este servicio"}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="min-w-0">
              <legend className="rotulo mb-2">Fecha y horario disponible</legend>
              <Horario estado={aura.estado} especialistaId={especialistaId} tratamientoId={tratamientoId} fecha={fecha} hora={hora} alFecha={(f) => { setFecha(f); setLista(null); }} alHora={(h) => { setHora(h); setLista(null); }} />
            </fieldset>
          </div>

          <aside className="tarjeta overflow-hidden lg:sticky lg:top-36 lg:col-span-4">
            <img src={foto(t.foto, 600, 300)} alt="" className="aspect-[2/1] w-full object-cover" />
            <div className="grid gap-4 p-5" aria-live="polite">
              {lista ? (
                <>
                  <h3 className="titular text-[1.8rem] font-semibold leading-tight">Su solicitud ya está en el estudio</h3>
                  <p className="text-[0.92rem] text-[var(--suave)]">
                    {tratamiento(lista.tratamientoId).nombre} con {especialista(lista.especialistaId).nombre}, {cuando(lista.fecha, lista.hora)}. Queda pendiente de confirmar.
                  </p>
                  <button type="button" onClick={alVerPerfil} className="boton boton-tinta">
                    Ver en Mi Perfil
                  </button>
                  <button type="button" onClick={() => setLista(null)} className="boton boton-borde">
                    Agendar otra cita
                  </button>
                </>
              ) : (
                <>
                  <div>
                    <h3 className="titular text-[1.7rem] font-semibold leading-tight">{t.nombre}</h3>
                    <p className="text-[0.86rem] text-[var(--suave)]">{especialista(especialistaId).nombre}, {t.minutos} minutos</p>
                    <p className="mt-1 text-[0.86rem] font-semibold">{hora ? cuando(fecha, hora) : "Elija un horario"}</p>
                  </div>
                  {!conPropio && sesiones === 1 && cupones.length > 0 && (
                    <label className="block">
                      <span className="rotulo">Cupón</span>
                      <select value={promo?.id ?? ""} onChange={(e) => setPromo(e.target.value)} className="campo mt-1.5">
                        <option value="">Sin cupón</option>
                        {cupones.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.titulo}, {p.porcentaje}%
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <div className="border-t border-[var(--arena)] pt-4">
                    <p className="text-[0.8rem] text-[var(--suave)]">{conPropio ? "Se descuenta de su paquete" : sesiones === 1 ? "Se paga en el estudio" : `Paquete de ${sesiones} sesiones, se paga en la primera cita`}</p>
                    <p className="text-[2rem] font-extrabold leading-tight">{qz(total)}</p>
                  </div>
                  <p className="text-[0.82rem] text-[var(--suave)]">Reserva a nombre de {CLIENTA}, {TEL_CLIENTA}</p>
                  <button type="button" disabled={!hora} onClick={enviar} className="boton boton-salvia">
                    Solicitar cita
                  </button>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
