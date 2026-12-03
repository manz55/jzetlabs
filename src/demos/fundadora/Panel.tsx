import { useState } from "react";
import { cuposVendidos, diaMes, diaSemana, diasHabiles, fechaTaller, horaFecha, horasLibres, quetzales, sumarDias, aIso, deIso, type Reserva } from "./agenda";
import { SERVICIOS, servicio } from "./datos";
import type { Controles } from "./estado";

const FILTROS = {
  Todas: () => true,
  "Por validar": (r: Reserva) => !r.pagada,
  Confirmadas: (r: Reserva) => r.pagada,
  Sesiones: (r: Reserva) => servicio(r.servicioId).tipo === "sesion",
  Talleres: (r: Reserva) => servicio(r.servicioId).tipo === "taller",
};
type Filtro = keyof typeof FILTROS;
const PAGINA = 8;

export default function Panel({ agenda, confirmarPago, reprogramar, alternarBloqueo, restablecer, alNueva, alVerPagina }: Controles & { alNueva: () => void; alVerPagina: () => void }) {
  const [filtro, setFiltro] = useState<Filtro>("Todas");
  const [visibles, setVisibles] = useState(PAGINA);
  const [moviendo, setMoviendo] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");

  const hoy = aIso(new Date());
  const limite = sumarDias(hoy, 7);
  const sesionesSemana = agenda.reservas.filter((r) => servicio(r.servicioId).tipo === "sesion" && r.fecha >= hoy && r.fecha <= limite).length;
  const talleres = SERVICIOS.filter((s) => s.tipo === "taller");
  const vendidos = talleres.reduce((n, s) => n + cuposVendidos(agenda, s.id), 0);
  const capacidad = talleres.reduce((n, s) => n + s.cupos!, 0);
  const suma = (lista: Reserva[]) => lista.reduce((n, r) => n + servicio(r.servicioId).precio, 0);
  const pendientes = agenda.reservas.filter((r) => !r.pagada);

  const filtradas = agenda.reservas.filter(FILTROS[filtro]).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const dias = [...new Set([...diasHabiles(agenda.sembrada, 12), ...talleres.map((s) => fechaTaller(agenda, s.id).fecha)])].sort();

  const bloquear = (fecha: string) => {
    const bloqueada = agenda.bloqueadas.includes(fecha);
    alternarBloqueo(fecha);
    setAviso(bloqueada ? `${diaMes(fecha)} vuelve a estar disponible en la página.` : `${diaMes(fecha)} quedó bloqueado en la página. Las reservas ya hechas se mantienen.`);
  };

  const kpis = [
    ["Sesiones en los próximos 7 días", String(sesionesSemana)],
    ["Cupos vendidos en talleres", `${vendidos} de ${capacidad}`],
    ["Ingresos confirmados", quetzales(suma(agenda.reservas.filter((r) => r.pagada)))],
    [`Por validar, ${pendientes.length} ${pendientes.length === 1 ? "cobro" : "cobros"}`, quetzales(suma(pendientes))],
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="vm-h2">Panel de Valeria</h1>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="vm-boton" onClick={alNueva}>Nueva reserva</button>
          <button type="button" className="vm-boton vm-boton-claro" onClick={alVerPagina}>Ver página pública</button>
          <button type="button" className="vm-boton vm-boton-claro" onClick={() => { restablecer(); setMoviendo(null); setAviso("La agenda volvió a su estado inicial."); }}>Reiniciar agenda</button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map(([t, v]) => (
          <div key={t} className="vm-kpi">
            <dt>{t}</dt>
            <dd className="tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>

      <p className="vm-aviso" role="status">{aviso}</p>

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="vm-tarjeta min-w-0 xl:col-span-8" aria-label="Clientas agendadas">
          <h2>Clientas agendadas</h2>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar reservas">
            {(Object.keys(FILTROS) as Filtro[]).map((f) => (
              <button key={f} type="button" className="vm-pildora" aria-pressed={f === filtro} onClick={() => { setFiltro(f); setVisibles(PAGINA); }}>
                {f} <span>{agenda.reservas.filter(FILTROS[f]).length}</span>
              </button>
            ))}
          </div>
          <ul className="mt-4">
            {filtradas.slice(0, visibles).map((r) => {
              const s = servicio(r.servicioId);
              const bloqueada = agenda.bloqueadas.includes(r.fecha);
              return (
                <li key={r.codigo} className="vm-reserva">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3>{r.nombre}</h3>
                      <p>{s.nombre}</p>
                      <p className="vm-menor">{horaFecha(r.hora, r.fecha)}, WhatsApp {r.whatsapp}, código {r.codigo}</p>
                    </div>
                    <div className="text-right">
                      <strong>{quetzales(s.precio)}</strong>
                      <p className={r.pagada ? "vm-estado" : "vm-estado vm-estado-pendiente"}>{r.pagada ? "Pagado" : "Por validar"}, {r.pago}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {!r.pagada && <button type="button" className="vm-boton vm-boton-chico" onClick={() => { confirmarPago(r.codigo); setAviso(`Pago de ${r.nombre} confirmado.`); }}>Confirmar pago</button>}
                    {s.tipo === "sesion" && <button type="button" className="vm-boton vm-boton-claro vm-boton-chico" aria-expanded={moviendo === r.codigo} onClick={() => setMoviendo(moviendo === r.codigo ? null : r.codigo)}>Reprogramar horario</button>}
                    <button type="button" className="vm-boton vm-boton-claro vm-boton-chico" onClick={() => bloquear(r.fecha)}>{bloqueada ? "Liberar fecha" : "Bloquear fecha"}</button>
                  </div>
                  {moviendo === r.codigo && (
                    <Reprogramar
                      dias={diasHabiles(agenda.sembrada, 12).filter((d) => horasLibres(agenda, d).length)}
                      horas={(d) => horasLibres(agenda, d)}
                      alGuardar={(fecha, hora) => {
                        reprogramar(r.codigo, fecha, hora);
                        setMoviendo(null);
                        setAviso(`${r.nombre} quedó para las ${horaFecha(hora, fecha)}.`);
                      }}
                    />
                  )}
                </li>
              );
            })}
          </ul>
          {filtradas.length === 0 && <p className="vm-menor mt-4">No hay reservas en este filtro.</p>}
          {filtradas.length > visibles && <button type="button" className="vm-boton vm-boton-claro mt-4 w-full" onClick={() => setVisibles((v) => v + PAGINA)}>Ver más, faltan {filtradas.length - visibles}</button>}
        </section>

        <aside className="grid min-w-0 content-start gap-6 xl:col-span-4">
          <section className="vm-tarjeta">
            <h2>Talleres</h2>
            {talleres.map((s) => {
              const n = cuposVendidos(agenda, s.id);
              const { fecha, hora } = fechaTaller(agenda, s.id);
              return (
                <div key={s.id} className="vm-cupos">
                  <p>{s.nombre}</p>
                  <div className="vm-barra" aria-hidden><span style={{ width: `${(n / s.cupos!) * 100}%` }} /></div>
                  <p className="vm-menor">{n} de {s.cupos} vendidos, {horaFecha(hora, fecha)}</p>
                </div>
              );
            })}
          </section>
          <section className="vm-tarjeta">
            <h2>Agenda pública</h2>
            <ul className="mt-2">
              {dias.map((d) => {
                const bloqueada = agenda.bloqueadas.includes(d);
                const sabado = deIso(d).getDay() === 6;
                const taller = talleres.some((s) => fechaTaller(agenda, s.id).fecha === d);
                const libres = horasLibres(agenda, d).length;
                const estado = bloqueada ? "Bloqueado" : sabado ? "Taller presencial" : `${libres ? `${libres} ${libres === 1 ? "horario libre" : "horarios libres"}` : "Lleno"}${taller ? ", taller en la noche" : ""}`;
                return (
                  <li key={d} className="vm-diaagenda">
                    <div>
                      <p>{diaSemana(d)} {diaMes(d)}</p>
                      <p className="vm-menor">{estado}</p>
                    </div>
                    <button type="button" className="vm-boton vm-boton-claro vm-boton-chico" onClick={() => bloquear(d)}>{bloqueada ? "Liberar" : "Bloquear"}</button>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}

function Reprogramar({ dias, horas, alGuardar }: { dias: string[]; horas: (d: string) => string[]; alGuardar: (fecha: string, hora: string) => void }) {
  const [dia, setDia] = useState(dias[0] ?? "");
  const [hora, setHora] = useState("");
  if (!dias.length) return <p className="vm-menor mt-3">No hay otro horario libre en las próximas dos semanas.</p>;
  const libres = horas(dia);
  const elegida = libres.includes(hora) ? hora : libres[0];
  return (
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <label className="vm-campo">Nueva fecha
        <select value={dia} onChange={(e) => setDia(e.target.value)}>
          {dias.map((d) => <option key={d} value={d}>{diaSemana(d)} {diaMes(d)}</option>)}
        </select>
      </label>
      <label className="vm-campo">Hora libre
        <select value={elegida} onChange={(e) => setHora(e.target.value)}>
          {libres.map((h) => <option key={h}>{h}</option>)}
        </select>
      </label>
      <button type="button" className="vm-boton vm-boton-chico" onClick={() => alGuardar(dia, elegida)}>Guardar cambio</button>
    </div>
  );
}
