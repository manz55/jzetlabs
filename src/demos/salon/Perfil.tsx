import { useState } from "react";
import { CalendarClock, Gift } from "lucide-react";
import { qz } from "../comun";
import { Modulos } from "../panel";
import {
  CLIENTA, TEL_CLIENTA, agendadasDe, cuando, especialista, fechaCorta, foto, masDias, porAgendar, porFechaHora, tratamiento,
  type Aura, type Cita, type TratamientoId,
} from "./datos";
import { Chip, Horario } from "./Piezas";
import { TEMA_PANEL } from "./tema";

type Pestana = "citas" | "paquetes" | "ficha" | "promos";

export function Perfil({ aura, alReservar }: { aura: Aura; alReservar: (id: TratamientoId) => void }) {
  const [pestana, setPestana] = useState<Pestana>("citas");
  const hoy = masDias(0);
  const mias = aura.citas.filter((c) => c.clienta === CLIENTA).sort(porFechaHora);
  const proximas = mias.filter((c) => c.fecha >= hoy && c.estado !== "finalizada");
  const paquetes = aura.paquetes.filter((p) => p.clienta === CLIENTA && p.usadas < p.total);
  const disponibles = paquetes.filter((p) => p.pagado).reduce((s, p) => s + p.total - p.usadas, 0);
  const promos = aura.promos.filter((p) => p.activa);

  return (
    <div className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8 sm:px-6">
      <div className="tarjeta flex flex-wrap items-center justify-between gap-6 p-6">
        <div>
          <h1 className="titular text-[2.6rem] font-semibold leading-none">{CLIENTA}</h1>
          <p className="mt-2 text-[0.9rem] text-[var(--suave)]">{TEL_CLIENTA}, clienta del estudio desde marzo de 2025</p>
        </div>
        <dl className="grid grid-cols-3 gap-6 text-center">
          {[
            ["Sesiones disponibles", disponibles],
            ["Puntos de bienestar", aura.puntos.toLocaleString("en-US")],
            ["Citas próximas", proximas.length],
          ].map(([nombre, valor]) => (
            <div key={nombre} className="flex max-w-28 flex-col-reverse justify-end">
              <dt className="text-[0.76rem] font-semibold leading-tight text-[var(--suave)]">{nombre}</dt>
              <dd className="text-[2rem] font-extrabold leading-tight">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Modulos
        tema={TEMA_PANEL}
        actual={pestana}
        alCambiar={setPestana}
        items={[
          { id: "citas", nombre: "Mis citas", cuenta: proximas.length },
          { id: "paquetes", nombre: "Mis paquetes y sesiones", cuenta: paquetes.length },
          { id: "ficha", nombre: "Ficha estética y preferencias" },
          { id: "promos", nombre: "Promociones y beneficios", cuenta: promos.length },
        ]}
      />

      {pestana === "citas" && <Citas aura={aura} proximas={proximas} pasadas={mias.filter((c) => c.estado === "finalizada")} />}
      {pestana === "paquetes" && <Paquetes aura={aura} alVerCitas={() => setPestana("citas")} alReservar={alReservar} />}
      {pestana === "ficha" && <FichaEstetica aura={aura} />}
      {pestana === "promos" && (
        <ul className="grid gap-4 md:grid-cols-2">
          {promos.map((p) => (
            <li key={p.id} className="tarjeta grid content-start gap-3 p-5">
              <p className="flex items-center gap-2 text-[0.8rem] font-bold text-[var(--salvia-hondo)]">
                <Gift size={15} strokeWidth={1.6} aria-hidden /> {p.grupo}
              </p>
              <h3 className="titular text-[1.7rem] font-semibold leading-tight">{p.titulo}, {p.porcentaje}% menos</h3>
              <p className="text-[0.9rem] text-[var(--suave)]">{p.detalle}</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="codigo">{p.codigo}</span>
                <button type="button" onClick={() => alReservar(p.tratamientoId === "todos" ? "facial" : p.tratamientoId)} className="boton boton-tinta boton-chico">
                  Usar al agendar
                </button>
              </div>
            </li>
          ))}
          {!promos.length && <li className="tarjeta p-6 text-[var(--suave)]">En este momento no hay promociones activas.</li>}
        </ul>
      )}
    </div>
  );
}

function Citas({ aura, proximas, pasadas }: { aura: Aura; proximas: Cita[]; pasadas: Cita[] }) {
  const [moviendo, setMoviendo] = useState("");
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");
  return (
    <div className="grid gap-4">
      {proximas.map((c) => {
        const t = tratamiento(c.tratamientoId);
        const abierta = moviendo === c.id;
        return (
          <article key={c.id} className="tarjeta p-4">
            <div className="grid gap-4 sm:grid-cols-[6rem_1fr_auto] sm:items-center">
              <img src={foto(t.foto, 240, 200)} alt="" className="aspect-[6/5] w-24 rounded-xl object-cover" />
              <div className="min-w-0">
                <h3 className="titular text-[1.5rem] font-semibold leading-tight">{t.nombre}</h3>
                <p className="text-[0.92rem] font-bold">{cuando(c.fecha, c.hora)}</p>
                <p className="text-[0.84rem] text-[var(--suave)]">{especialista(c.especialistaId).nombre}, {c.cabina}</p>
                <p className="text-[0.84rem] text-[var(--suave)]">{c.precio ? `Por pagar en el estudio: ${qz(c.precio)}` : "Incluida en su paquete"}{c.cupon ? `, cupón ${c.cupon}` : ""}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
                <Chip estado={c.estado} />
                {c.estado !== "cabina" && (
                  <button type="button" aria-expanded={abierta} onClick={() => { setMoviendo(abierta ? "" : c.id); setFecha(c.fecha); setHora(""); }} className="boton boton-borde boton-chico">
                    <CalendarClock size={15} strokeWidth={1.6} aria-hidden /> {abierta ? "Cerrar" : "Reprogramar"}
                  </button>
                )}
              </div>
            </div>
            {abierta && (
              <div className="mt-4 grid gap-4 border-t border-[var(--arena)] pt-4">
                <Horario estado={aura.estado} especialistaId={c.especialistaId} tratamientoId={c.tratamientoId} fecha={fecha} hora={hora} alFecha={(f) => { setFecha(f); setHora(""); }} alHora={setHora} ignorar={c.id} />
                <button type="button" disabled={!hora} onClick={() => { aura.reprogramar(c.id, fecha, hora); setMoviendo(""); }} className="boton boton-salvia justify-self-start">
                  {hora ? `Mover a ${cuando(fecha, hora)}` : "Elija el nuevo horario"}
                </button>
              </div>
            )}
          </article>
        );
      })}
      {!proximas.length && <p className="tarjeta p-6 text-[var(--suave)]">No tiene citas próximas.</p>}
      {pasadas.length > 0 && (
        <div className="tarjeta p-5">
          <h3 className="rotulo">Visitas realizadas</h3>
          <ul className="mt-2 grid gap-1 text-[0.88rem] text-[var(--suave)]">
            {pasadas.map((c) => (
              <li key={c.id}>{tratamiento(c.tratamientoId).nombre}, {cuando(c.fecha, c.hora)}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Paquetes({ aura, alVerCitas, alReservar }: { aura: Aura; alVerCitas: () => void; alReservar: (id: TratamientoId) => void }) {
  const [aviso, setAviso] = useState<Cita | null>(null);
  const mios = aura.paquetes.filter((p) => p.clienta === CLIENTA);
  return (
    <div className="grid gap-4">
      {aviso && (
        <div role="status" className="aviso flex flex-wrap items-center justify-between gap-3">
          <p>Apartamos {cuando(aviso.fecha, aviso.hora)} con {especialista(aviso.especialistaId).nombre}. Puede moverla en Mis citas.</p>
          <button type="button" onClick={alVerCitas} className="boton boton-tinta boton-chico">Ver mis citas</button>
        </div>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {mios.map((p) => {
          const agendadas = agendadasDe(aura.estado, p.id);
          const quedan = p.total - p.usadas;
          return (
            <li key={p.id} className="tarjeta grid content-start gap-4 p-5">
              <div>
                <h3 className="titular text-[1.6rem] font-semibold leading-tight">Paquete de {p.total} sesiones, {tratamiento(p.tratamientoId).corto}</h3>
                <p className="text-[0.84rem] text-[var(--suave)]">{p.pagado ? `${qz(p.precio)} pagado el ${fechaCorta(p.comprado)}` : `${qz(p.precio)}, se paga en su primera cita`}</p>
              </div>
              <ol className="flex gap-2" aria-label={`${p.usadas} de ${p.total} sesiones realizadas`}>
                {Array.from({ length: p.total }, (_, i) => (
                  <li key={i} className={`sesion ${i < p.usadas ? "sesion-hecha" : i < p.usadas + agendadas ? "sesion-agendada" : ""}`}>{i + 1}</li>
                ))}
              </ol>
              <p className="text-[0.92rem] font-semibold">
                {p.usadas} realizadas, {quedan} {quedan === 1 ? "disponible" : "disponibles"}{agendadas > 0 ? `, ${agendadas} ya en agenda` : ""}
              </p>
              {porAgendar(aura.estado, p) > 0 ? (
                <button type="button" onClick={() => setAviso(aura.siguienteSesion(p))} className="boton boton-salvia">Agendar siguiente sesión</button>
              ) : quedan > 0 ? (
                <button type="button" onClick={alVerCitas} className="boton boton-borde">Ver sesiones en agenda</button>
              ) : (
                <button type="button" onClick={() => alReservar(p.tratamientoId)} className="boton boton-borde">Renovar este tratamiento</button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const PIELES = ["Seca", "Mixta", "Grasa", "Normal"];
const NIVELES = ["Baja", "Media", "Alta"];
const PRESIONES = ["Suave", "Media", "Firme"];

function FichaEstetica({ aura }: { aura: Aura }) {
  const f = aura.ficha;
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div className="tarjeta grid gap-5 p-6 lg:col-span-7">
        {([
          ["Tipo de piel", "piel", PIELES],
          ["Sensibilidad", "sensibilidad", NIVELES],
          ["Presión en masajes", "presion", PRESIONES],
        ] as const).map(([nombre, campo, opciones]) => (
          <fieldset key={campo}>
            <legend className="rotulo">{nombre}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {opciones.map((o) => (
                <button key={o} type="button" aria-pressed={f[campo] === o} onClick={() => aura.editarFicha({ [campo]: o })} className="opcion">{o}</button>
              ))}
            </div>
          </fieldset>
        ))}
        <label className="block">
          <span className="rotulo">Alergias</span>
          <textarea value={f.alergias} rows={2} onChange={(e) => aura.editarFicha({ alergias: e.target.value })} className="campo mt-1.5" />
        </label>
        <label className="block">
          <span className="rotulo">Preferencias en cabina</span>
          <textarea value={f.preferencias} rows={2} onChange={(e) => aura.editarFicha({ preferencias: e.target.value })} className="campo mt-1.5" />
        </label>
        <p className="text-[0.82rem] text-[var(--suave)]">Los cambios se guardan al momento y su especialista los ve en la agenda.</p>
      </div>
      <div className="tarjeta p-6 lg:col-span-5">
        <h3 className="titular text-[1.6rem] font-semibold">Notas de sus especialistas</h3>
        <ul className="mt-3 grid gap-4">
          {f.notas.map((n) => (
            <li key={n.id} className="border-t border-[var(--arena)] pt-3">
              <p className="text-[0.9rem]">{n.texto}</p>
              <p className="mt-1 text-[0.78rem] text-[var(--suave)]">{n.autor}, {fechaCorta(n.fecha)}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
