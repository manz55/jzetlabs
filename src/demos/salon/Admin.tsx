import { useState, type FormEvent } from "react";
import { CalendarPlus, ClipboardCheck, Lock, PackagePlus } from "lucide-react";
import { qz } from "../comun";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { BloquearHorario, NuevaCita, VenderPaquete } from "./AdminModales";
import {
  CABINAS, CLIENTA, ESPECIALISTAS, METODOS, TRATAMIENTOS, TURNOS_DE_CABINA, agendadasDe, cuando, diaSemana, especialista, fechaCorta, masDias, paqueteActivo, porFechaHora, precioPaquete, tratamiento,
  type Aura, type Cita, type EspecialistaId, type TratamientoId,
} from "./datos";
import { Chip } from "./Piezas";
import { TEMA_PANEL } from "./tema";

type Modulo = "agenda" | "paquetes" | "tarifas";
type Filtro = "hoy" | "manana" | "porconfirmar" | "proximas";
type Ventana = "cita" | "paquete" | "bloqueo" | null;

const FILTROS: { id: Filtro; nombre: string }[] = [
  { id: "hoy", nombre: "Hoy" },
  { id: "manana", nombre: "Mañana" },
  { id: "porconfirmar", nombre: "Por confirmar" },
  { id: "proximas", nombre: "Próximas" },
];

export function Admin({ aura }: { aura: Aura }) {
  const [modulo, setModulo] = useState<Modulo>("agenda");
  const [filtro, setFiltro] = useState<Filtro>("hoy");
  const [ventana, setVentana] = useState<Ventana>(null);
  const hoy = masDias(0);
  const citasHoy = aura.citas.filter((c) => c.fecha === hoy);
  const bloqueosHoy = aura.bloqueos.filter((b) => b.fecha === hoy).length;
  const cobrosHoy = aura.cobros.filter((c) => c.fecha === hoy);
  const ingresos = cobrosHoy.reduce((s, c) => s + c.monto, 0);
  const activos = aura.paquetes.filter(paqueteActivo);
  const conPaquete = new Set(activos.map((p) => p.clienta)).size;
  const ocupados = Math.min(TURNOS_DE_CABINA, citasHoy.length + bloqueosHoy);
  const porConfirmar = aura.citas.filter((c) => c.fecha >= hoy && c.estado === "pendiente").length;

  function abrir(m: Modulo) {
    setModulo(m);
    mostrarModulos();
  }

  const cerrarYAbrir = (m: Modulo) => {
    setVentana(null);
    abrir(m);
  };

  return (
    <div className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="titular text-[2.6rem] font-semibold leading-none">Recepción y cabinas</h1>
        <p className="text-[0.9rem] text-[var(--suave)]">{diaSemana(hoy)}, {fechaCorta(hoy)}</p>
      </div>

      <Kpis
        tema={TEMA_PANEL}
        items={[
          { etiqueta: "Citas agendadas hoy", valor: `${citasHoy.length} citas`, nota: `${citasHoy.filter((c) => c.estado === "finalizada").length} finalizadas` },
          { etiqueta: "Ingresos del día", valor: qz(ingresos), nota: `${cobrosHoy.length} cobros registrados` },
          { etiqueta: "Paquetes activos en curso", valor: `${conPaquete} clientas`, nota: `${activos.reduce((s, p) => s + p.total - p.usadas, 0)} sesiones por dar` },
          { etiqueta: "Ocupación de cabinas", valor: `${Math.round((ocupados / TURNOS_DE_CABINA) * 100)}%`, nota: `${ocupados} de ${TURNOS_DE_CABINA} turnos tomados hoy` },
        ]}
      />

      <Atajos
        tema={TEMA_PANEL}
        items={[
          { texto: "Nueva cita en recepción", Icono: CalendarPlus, alTocar: () => setVentana("cita") },
          { texto: "Vender paquete de sesiones", Icono: PackagePlus, alTocar: () => setVentana("paquete") },
          { texto: "Bloquear horario de especialista", Icono: Lock, alTocar: () => setVentana("bloqueo") },
          { texto: "Ver citas por confirmar", Icono: ClipboardCheck, alTocar: () => { setFiltro("porconfirmar"); abrir("agenda"); } },
        ]}
      />

      <Modulos
        tema={TEMA_PANEL}
        actual={modulo}
        alCambiar={setModulo}
        items={[
          { id: "agenda", nombre: "Agenda y Cabinas", cuenta: porConfirmar },
          { id: "paquetes", nombre: "Control de Paquetes y Saldos" },
          { id: "tarifas", nombre: "Promociones y Tarifas" },
        ]}
      />

      {modulo === "agenda" && <Agenda aura={aura} filtro={filtro} alFiltrar={setFiltro} />}
      {modulo === "paquetes" && <Saldos aura={aura} />}
      {modulo === "tarifas" && <Tarifas aura={aura} />}

      {ventana === "cita" && <NuevaCita aura={aura} alCerrar={() => setVentana(null)} alListo={(f) => { setFiltro(f === hoy ? "hoy" : f === masDias(1) ? "manana" : "proximas"); cerrarYAbrir("agenda"); }} />}
      {ventana === "paquete" && <VenderPaquete aura={aura} alCerrar={() => setVentana(null)} alListo={() => cerrarYAbrir("paquetes")} />}
      {ventana === "bloqueo" && <BloquearHorario aura={aura} alCerrar={() => setVentana(null)} alListo={() => cerrarYAbrir("agenda")} />}
    </div>
  );
}

function Agenda({ aura, filtro, alFiltrar }: { aura: Aura; filtro: Filtro; alFiltrar: (f: Filtro) => void }) {
  const [quien, setQuien] = useState<EspecialistaId | "todas">("todas");
  const hoy = masDias(0);
  const coincide: Record<Filtro, (c: Cita) => boolean> = {
    hoy: (c) => c.fecha === hoy,
    manana: (c) => c.fecha === masDias(1),
    porconfirmar: (c) => c.fecha >= hoy && c.estado === "pendiente",
    proximas: (c) => c.fecha > hoy,
  };
  const lista = aura.citas.filter((c) => coincide[filtro](c) && (quien === "todas" || c.especialistaId === quien)).sort(porFechaHora);
  const enCabina = aura.citas.filter((c) => c.fecha === hoy && c.estado === "cabina");
  const bloqueos = aura.bloqueos.filter((b) => b.fecha >= hoy).sort(porFechaHora);
  const cobros = aura.cobros.filter((c) => c.fecha === hoy).slice(-5).reverse();

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
      <div className="min-w-0 xl:col-span-8">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por fecha">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => alFiltrar(f.id)} className="opcion">
              {f.nombre} <span className="opacity-70">{aura.citas.filter(coincide[f.id]).length}</span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Filtrar por especialista">
          <button type="button" aria-pressed={quien === "todas"} onClick={() => setQuien("todas")} className="opcion">Todo el equipo</button>
          {ESPECIALISTAS.map((e) => (
            <button key={e.id} type="button" aria-pressed={quien === e.id} onClick={() => setQuien(e.id)} className="opcion">{e.nombre}</button>
          ))}
        </div>
        <ul className="mt-4 grid gap-3">
          {lista.map((c) => (
            <Fila key={c.id} aura={aura} cita={c} />
          ))}
          {!lista.length && <li className="tarjeta p-6 text-[var(--suave)]">No hay citas en este filtro.</li>}
        </ul>
      </div>

      <aside className="grid gap-4 xl:col-span-4">
        <div className="tarjeta p-5">
          <h3 className="titular text-[1.5rem] font-semibold">Cabinas ahora</h3>
          <ul className="mt-3 grid gap-3">
            {CABINAS.map((nombre) => {
              const c = enCabina.find((x) => x.cabina === nombre);
              return (
                <li key={nombre} className="flex items-start justify-between gap-3 text-[0.88rem]">
                  <div>
                    <p className="font-bold">{nombre}</p>
                    {c && <p className="text-[0.8rem] text-[var(--suave)]">{c.clienta}, {especialista(c.especialistaId).nombre}</p>}
                  </div>
                  <span className={`chip ${c ? "chip-cabina" : "chip-confirmada"}`}>{c ? "En uso" : "Libre"}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="tarjeta p-5">
          <h3 className="titular text-[1.5rem] font-semibold">Últimos cobros de hoy</h3>
          <ul className="mt-3 grid gap-3">
            {cobros.map((c) => (
              <li key={c.id} className="flex justify-between gap-3 text-[0.84rem]">
                <div>
                  <p className="font-bold">{c.clienta}</p>
                  <p className="text-[var(--suave)]">{c.concepto}, {c.metodo}</p>
                </div>
                <b className="shrink-0">{qz(c.monto)}</b>
              </li>
            ))}
          </ul>
        </div>
        <div className="tarjeta p-5">
          <h3 className="titular text-[1.5rem] font-semibold">Horarios bloqueados</h3>
          <ul className="mt-3 grid gap-3">
            {bloqueos.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 text-[0.84rem]">
                <div>
                  <p className="font-bold">{especialista(b.especialistaId).nombre}</p>
                  <p className="text-[var(--suave)]">{b.motivo}, {cuando(b.fecha, b.hora)}</p>
                </div>
                <button type="button" onClick={() => aura.liberar(b.id)} className="boton boton-borde boton-chico">Liberar</button>
              </li>
            ))}
            {!bloqueos.length && <li className="text-[0.84rem] text-[var(--suave)]">Sin bloqueos próximos.</li>}
          </ul>
        </div>
      </aside>
    </div>
  );
}

function Fila({ aura, cita: c }: { aura: Aura; cita: Cita }) {
  const [metodo, setMetodo] = useState(METODOS[0]);
  const paquete = aura.paquetes.find((p) => p.id === c.paqueteId);
  const porCobrar = paquete ? (paquete.pagado ? 0 : paquete.precio) : c.precio;
  const hoy = c.fecha === masDias(0);
  const ocupada = aura.citas.some((x) => x.id !== c.id && x.fecha === c.fecha && x.estado === "cabina" && x.cabina === c.cabina);
  return (
    <li className="tarjeta grid gap-3 p-4 sm:grid-cols-[5.5rem_1fr_auto] sm:items-start">
      <div>
        <p className="text-[1.35rem] font-extrabold leading-tight">{c.hora}</p>
        <p className="text-[0.76rem] text-[var(--suave)]">{hoy ? "Hoy" : fechaCorta(c.fecha)}</p>
      </div>
      <div className="min-w-0">
        <h3 className="text-[0.98rem] font-bold leading-tight">{c.clienta}</h3>
        <p className="text-[0.84rem] text-[var(--suave)]">{tratamiento(c.tratamientoId).nombre}</p>
        <p className="text-[0.84rem] text-[var(--suave)]">{especialista(c.especialistaId).nombre}, {c.cabina}</p>
        <p className="mt-1 text-[0.8rem] font-semibold">
          {c.estado === "finalizada" ? "Cuenta cerrada" : porCobrar ? `Por cobrar ${qz(porCobrar)}` : "Sesión de paquete"}
          {paquete ? `, paquete de ${paquete.total}` : ""}
          {c.cupon ? `, cupón ${c.cupon}` : ""}
        </p>
        {c.clienta === CLIENTA && <p className="mt-1 text-[0.8rem] text-[#8a3b2e]">Piel {aura.ficha.piel.toLowerCase()}, sensibilidad {aura.ficha.sensibilidad.toLowerCase()}. Alergias: {aura.ficha.alergias || "ninguna anotada"}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:w-52 sm:flex-col sm:items-stretch">
        <Chip estado={c.estado} />
        {c.estado === "pendiente" && <button type="button" onClick={() => aura.confirmar(c.id)} className="boton boton-salvia boton-chico">Confirmar</button>}
        {c.estado === "confirmada" && hoy && <button type="button" disabled={ocupada} onClick={() => aura.pasarACabina(c.id)} className="boton boton-tinta boton-chico">{ocupada ? "Cabina ocupada" : "Marcar en cabina"}</button>}
        {c.estado === "cabina" && (
          <>
            {porCobrar > 0 && (
              <select aria-label={`Método de pago de ${c.clienta}`} value={metodo} onChange={(e) => setMetodo(e.target.value)} className="campo campo-chico">
                {METODOS.map((m) => <option key={m}>{m}</option>)}
              </select>
            )}
            <button type="button" onClick={() => aura.finalizar(c.id, metodo)} className="boton boton-tinta boton-chico">{porCobrar ? "Finalizar y cobrar" : "Finalizar sesión"}</button>
          </>
        )}
      </div>
    </li>
  );
}

function Saldos({ aura }: { aura: Aura }) {
  const [filtro, setFiltro] = useState<"activos" | "ultima" | "completados">("activos");
  const [buscar, setBuscar] = useState("");
  const [metodo, setMetodo] = useState(METODOS[0]);
  const grupos = {
    activos: aura.paquetes.filter(paqueteActivo),
    ultima: aura.paquetes.filter((p) => paqueteActivo(p) && p.total - p.usadas === 1),
    completados: aura.paquetes.filter((p) => p.usadas >= p.total),
  };
  const lista = grupos[filtro].filter((p) => p.clienta.toLowerCase().includes(buscar.trim().toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar paquetes">
          {([["activos", "Activos"], ["ultima", "Les queda 1 sesión"], ["completados", "Completados"]] as const).map(([id, nombre]) => (
            <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} className="opcion">
              {nombre} <span className="opacity-70">{grupos[id].length}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <input aria-label="Buscar clienta" placeholder="Buscar clienta" value={buscar} onChange={(e) => setBuscar(e.target.value)} className="campo campo-chico !w-52" />
          <select aria-label="Método de pago para renovaciones" value={metodo} onChange={(e) => setMetodo(e.target.value)} className="campo campo-chico !w-48">
            {METODOS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {lista.map((p) => {
          const quedan = p.total - p.usadas;
          const enAgenda = agendadasDe(aura.estado, p.id);
          return (
            <li key={p.id} className="tarjeta grid content-start gap-3 p-4">
              <div>
                <h3 className="text-[0.98rem] font-bold">{p.clienta}</h3>
                <p className="text-[0.82rem] text-[var(--suave)]">{tratamiento(p.tratamientoId).nombre}</p>
                <p className="text-[0.78rem] text-[var(--suave)]">{p.tel}, comprado el {fechaCorta(p.comprado)}</p>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--arena)]">
                <span className="block h-full bg-[var(--salvia)]" style={{ width: `${(p.usadas / p.total) * 100}%` }} />
              </div>
              <p className="text-[0.86rem] font-semibold">{p.usadas} de {p.total} realizadas, saldo {quedan}{enAgenda ? `, ${enAgenda} en agenda` : ""}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={!quedan} onClick={() => aura.descontarSesion(p.id)} className="boton boton-tinta boton-chico">-1 sesión</button>
                <button type="button" onClick={() => aura.venderPaquete(p.clienta, p.tel, p.tratamientoId, p.total === 3 ? 3 : 5, metodo)} className="boton boton-borde boton-chico">
                  Renovar, {qz(precioPaquete(aura.precios[p.tratamientoId], p.total === 3 ? 3 : 5))}
                </button>
              </div>
            </li>
          );
        })}
        {!lista.length && <li className="tarjeta p-6 text-[var(--suave)]">No hay paquetes en este filtro.</li>}
      </ul>
    </div>
  );
}

function Tarifas({ aura }: { aura: Aura }) {
  const [titulo, setTitulo] = useState("");
  const [porcentaje, setPorcentaje] = useState("10");
  const [para, setPara] = useState<TratamientoId | "todos">("todos");
  const n = Number(porcentaje);
  const listo = titulo.trim().length > 2 && n >= 5 && n <= 50;

  function crear(e: FormEvent) {
    e.preventDefault();
    if (!listo) return;
    aura.crearPromo(titulo.trim(), n, para);
    setTitulo("");
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
      <div className="grid gap-4 xl:col-span-7">
        <form onSubmit={crear} className="tarjeta grid gap-3 p-5 sm:grid-cols-[1fr_5.5rem_11rem_auto] sm:items-end">
          <label className="block min-w-0">
            <span className="rotulo">Nueva promoción</span>
            <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Tarde de manos" className="campo campo-chico mt-1" />
          </label>
          <label className="block">
            <span className="rotulo">%, 5 a 50</span>
            <input value={porcentaje} inputMode="numeric" onChange={(e) => setPorcentaje(e.target.value.replace(/\D/g, "").slice(0, 2))} className="campo campo-chico mt-1" />
          </label>
          <label className="block min-w-0">
            <span className="rotulo">Aplica a</span>
            <select value={para} onChange={(e) => setPara(e.target.value as TratamientoId | "todos")} className="campo campo-chico mt-1">
              <option value="todos">Todos</option>
              {TRATAMIENTOS.map((t) => <option key={t.id} value={t.id}>{t.corto}</option>)}
            </select>
          </label>
          <button type="submit" disabled={!listo} className="boton boton-salvia boton-chico">Publicar</button>
        </form>
        <ul className="grid gap-3">
          {aura.promos.map((p) => (
            <li key={p.id} className="tarjeta flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <h3 className="font-bold">{p.titulo}, {p.porcentaje}%</h3>
                <p className="text-[0.82rem] text-[var(--suave)]">{p.detalle} Código {p.codigo}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`chip ${p.activa ? "chip-confirmada" : "chip-finalizada"}`}>{p.activa ? "Activa" : "En pausa"}</span>
                <button type="button" onClick={() => aura.alternarPromo(p.id)} className={`boton boton-chico ${p.activa ? "boton-borde" : "boton-tinta"}`}>{p.activa ? "Pausar" : "Activar"}</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="tarjeta p-5 xl:col-span-5">
        <h3 className="titular text-[1.5rem] font-semibold">Tarifa por sesión</h3>
        <p className="text-[0.82rem] text-[var(--suave)]">El menú y los paquetes se recalculan al momento.</p>
        <ul className="mt-4 grid gap-4">
          {TRATAMIENTOS.map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-3 border-t border-[var(--arena)] pt-3">
              <div className="min-w-0">
                <p className="text-[0.9rem] font-bold leading-tight">{t.nombre}</p>
                <p className="text-[0.78rem] text-[var(--suave)]">3 sesiones {qz(precioPaquete(aura.precios[t.id], 3))}, 5 sesiones {qz(precioPaquete(aura.precios[t.id], 5))}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1 rounded-full bg-[#F1ECE6] p-1">
                <button type="button" aria-label={`Bajar precio de ${t.nombre}`} onClick={() => aura.ponerPrecio(t.id, aura.precios[t.id] - 5)} className="paso">-</button>
                <span className="w-14 text-center text-[0.9rem] font-extrabold">{qz(aura.precios[t.id])}</span>
                <button type="button" aria-label={`Subir precio de ${t.nombre}`} onClick={() => aura.ponerPrecio(t.id, aura.precios[t.id] + 5)} className="paso">+</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
