import { useState, type FormEvent } from "react";
import { CalendarClock, CalendarX2, Lock, Minus, PackagePlus, Plus, Unlock } from "lucide-react";
import { Modal } from "@/components/Modal";
import { Atajos, Kpis, Modulos, mostrarModulos } from "../panel";
import { AVANCES, DISENO_INICIAL, ENTREGADO, ETAPAS, VITRINA, aFecha, cuando, diaSemana, fechaCorta, foto, masDias, mesCorto, qz, totales, type Diseno, type Maison, type Pedido } from "./datos";
import { Opciones } from "./Opciones";
import { TEMA_PANEL } from "./tema";

type Modulo = "produccion" | "vitrina" | "cupos";
type Filtro = "hoy" | "semana" | "todos" | "entregados";

const FILTROS: { id: Filtro; nombre: string }[] = [
  { id: "hoy", nombre: "Hoy" },
  { id: "semana", nombre: "Esta semana" },
  { id: "todos", nombre: "Todos los activos" },
  { id: "entregados", nombre: "Entregados" },
];

export function Administracion({ maison }: { maison: Maison }) {
  const [modulo, setModulo] = useState<Modulo>("produccion");
  const [filtro, setFiltro] = useState<Filtro>("hoy");
  const [nuevo, setNuevo] = useState(false);
  const hoy = masDias(0);
  const finSemana = masDias(6);
  const enSemana = (p: Pedido) => p.fecha >= hoy && p.fecha <= finSemana;
  const activos = maison.pedidos.filter((p) => p.etapa < ENTREGADO);
  const entregasHoy = maison.pedidos.filter((p) => p.fecha === hoy);
  const pendientesHoy = entregasHoy.filter((p) => p.etapa < ENTREGADO);
  const encargosSemana = maison.pedidos.filter((p) => p.tipo === "encargo" && enSemana(p));
  const anticipos = activos.filter((p) => p.tipo === "encargo").reduce((s, p) => s + p.pagado, 0);
  const unidades = VITRINA.reduce((s, p) => s + (maison.stock[p.id] ?? 0), 0);
  const porAgotarse = VITRINA.filter((p) => (maison.stock[p.id] ?? 0) <= 3).length;

  function abrir(m: Modulo) {
    setModulo(m);
    mostrarModulos();
  }

  return (
    <div className="mx-auto min-h-[70vh] max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="titular text-[2.6rem] font-semibold leading-none">Cocina y mostrador</h1>
        <p className="text-[0.9rem] text-[#6B554C]">
          {diaSemana(hoy)}, {fechaCorta(hoy)}
        </p>
      </div>

      <Kpis
        tema={TEMA_PANEL}
        items={[
          { etiqueta: "Entregas programadas hoy", valor: entregasHoy.length, nota: `${pendientesHoy.length} por entregar` },
          { etiqueta: "Encargos de la semana", valor: encargosSemana.length, nota: `${qz(encargosSemana.reduce((s, p) => s + p.total, 0))} en pasteles` },
          { etiqueta: "Anticipos cobrados", valor: qz(anticipos), nota: "De encargos aún sin entregar" },
          { etiqueta: "Unidades en vitrina", valor: unidades, nota: porAgotarse === 1 ? "1 producto por agotarse" : `${porAgotarse} productos por agotarse` },
        ]}
      />

      <Atajos
        tema={TEMA_PANEL}
        items={[
          { texto: "Nuevo encargo en tienda", Icono: Plus, alTocar: () => setNuevo(true) },
          {
            texto: "Reponer vitrina de hoy",
            Icono: PackagePlus,
            alTocar: () => {
              maison.reponerVitrina();
              abrir("vitrina");
            },
          },
          { texto: "Cerrar fecha llena", Icono: CalendarX2, alTocar: () => abrir("cupos") },
          {
            texto: "Ver entregas de hoy",
            Icono: CalendarClock,
            alTocar: () => {
              setFiltro("hoy");
              abrir("produccion");
            },
          },
        ]}
      />

      <Modulos
        tema={TEMA_PANEL}
        actual={modulo}
        alCambiar={setModulo}
        items={[
          { id: "produccion", nombre: "Producción y Entregas", cuenta: pendientesHoy.length },
          { id: "vitrina", nombre: "Vitrina del Día" },
          { id: "cupos", nombre: "Calendario de Cupos" },
        ]}
      />

      {modulo === "produccion" && <Produccion maison={maison} filtro={filtro} alFiltrar={setFiltro} enSemana={enSemana} />}
      {modulo === "vitrina" && <Existencias maison={maison} />}
      {modulo === "cupos" && <Cupos maison={maison} />}

      <NuevoEncargo
        maison={maison}
        abierto={nuevo}
        alCerrar={() => setNuevo(false)}
        alCrear={() => {
          setNuevo(false);
          setFiltro("todos");
          abrir("produccion");
        }}
      />
    </div>
  );
}

function Produccion({ maison, filtro, alFiltrar, enSemana }: { maison: Maison; filtro: Filtro; alFiltrar: (f: Filtro) => void; enSemana: (p: Pedido) => boolean }) {
  const hoy = masDias(0);
  const coincide: Record<Filtro, (p: Pedido) => boolean> = {
    hoy: (p) => p.fecha === hoy,
    semana: (p) => p.etapa < ENTREGADO && enSemana(p),
    todos: (p) => p.etapa < ENTREGADO,
    entregados: (p) => p.etapa === ENTREGADO,
  };
  const lista = maison.pedidos.filter(coincide[filtro]).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora));
  const activos = maison.pedidos.filter((p) => p.etapa < ENTREGADO);
  const saldo = lista.reduce((s, p) => s + p.total - p.pagado, 0);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
      <div className="min-w-0 xl:col-span-9">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar entregas">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => alFiltrar(f.id)} className="pildora">
              {f.nombre}
              <span className="pildora-extra">{maison.pedidos.filter(coincide[f.id]).length}</span>
            </button>
          ))}
        </div>
        <ul className="mt-4 grid gap-3">
          {lista.map((p) => (
            <li key={p.id} className="tarjeta grid gap-4 p-4 sm:grid-cols-[5.5rem_1fr_auto] sm:items-center">
              <div>
                <p className="text-[1.35rem] font-extrabold leading-tight">{p.hora}</p>
                <p className="text-[0.76rem] text-[#7A655C]">{p.fecha === hoy ? "Hoy" : fechaCorta(p.fecha)}</p>
              </div>
              <div className="min-w-0">
                <h3 className="titular text-[1.3rem] font-semibold leading-tight">{p.nombre}</h3>
                <p className="text-[0.84rem] text-[#6B554C]">{p.detalle}</p>
                {p.dedicatoria && <p className="text-[0.84rem] italic text-[#6B554C]">Dedicatoria: “{p.dedicatoria}”</p>}
                <p className="mt-1 text-[0.8rem] font-semibold">
                  {p.cliente}, {p.tel}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:w-48 sm:flex-col sm:items-stretch sm:gap-1.5 sm:text-right">
                <p className="text-[0.8rem] text-[#7A655C]">
                  Saldo por cobrar <b className={`text-[1.05rem] ${p.total > p.pagado ? "text-[#A63A3A]" : "text-[#3F6B4A]"}`}>{qz(p.total - p.pagado)}</b>
                </p>
                <p className="text-[0.76rem] font-semibold">{ETAPAS[p.etapa]}</p>
                {p.etapa < ENTREGADO && (
                  <button type="button" onClick={() => maison.avanzar(p.id)} className="boton boton-cacao boton-chico">
                    {AVANCES[p.etapa]}
                  </button>
                )}
              </div>
            </li>
          ))}
          {!lista.length && <li className="tarjeta p-6 text-[#6B554C]">No hay pedidos en este filtro.</li>}
        </ul>
      </div>

      <aside className="tarjeta p-5 xl:col-span-3">
        <h3 className="titular text-[1.4rem] font-semibold">En la cocina</h3>
        <dl className="mt-3 grid gap-2 text-[0.88rem]">
          {ETAPAS.slice(0, ENTREGADO).map((nombre, i) => (
            <div key={nombre} className="flex justify-between gap-3">
              <dt className="text-[#6B554C]">{nombre}</dt>
              <dd className="font-bold">{activos.filter((p) => p.etapa === i).length}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 border-t border-[#EADFD3] pt-4 text-[0.82rem] text-[#7A655C]">Saldo por cobrar en la lista</p>
        <p className="text-[1.6rem] font-extrabold text-[#A63A3A]">{qz(saldo)}</p>
      </aside>
    </div>
  );
}

function Existencias({ maison }: { maison: Maison }) {
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {VITRINA.map((p) => {
        const n = maison.stock[p.id] ?? 0;
        return (
          <li key={p.id} className="tarjeta flex items-center gap-3 p-3">
            <img src={foto(p.foto, 200, 150)} alt="" className="aspect-[4/3] w-20 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <h3 className="text-[0.9rem] font-bold leading-tight">{p.nombre}</h3>
              <p className={`text-[0.8rem] ${n <= 3 ? "font-semibold text-[#A63A3A]" : "text-[#7A655C]"}`}>
                {qz(p.precio)}, {n === 0 ? "agotado" : `${n} disponibles`}
              </p>
              <div className="mt-2 inline-flex items-center rounded-full bg-[#F2ECE4] p-1">
                <button type="button" aria-label={`Restar ${p.nombre}`} disabled={!n} onClick={() => maison.ponerStock(p.id, n - 1)} className="paso">
                  <Minus size={14} />
                </button>
                <span className="w-9 text-center font-extrabold">{n}</span>
                <button type="button" aria-label={`Sumar ${p.nombre}`} onClick={() => maison.ponerStock(p.id, n + 1)} className="paso">
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Cupos({ maison }: { maison: Maison }) {
  const fechas = Array.from({ length: 14 }, (_, i) => masDias(i));
  return (
    <div>
      <p className="text-[0.9rem] text-[#6B554C]">Al bloquear un día o llenar el cupo, deja de ofrecerse en el diseñador de pasteles.</p>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {fechas.map((f) => {
          const d = maison.ocupacion(f);
          const estado = d.bloqueada ? "Bloqueada" : d.disponible ? `${d.libres} libres` : "Cocina llena";
          return (
            <li key={f} className={`tarjeta flex flex-col gap-2 p-3 ${d.disponible ? "" : "!bg-[#F7F1EA]"}`}>
              <p className="font-bold">
                {diaSemana(f)} {aFecha(f).getDate()} {mesCorto(f)}
              </p>
              <p className={`text-[0.82rem] font-semibold ${d.disponible ? "text-[#3F6B4A]" : "text-[#A63A3A]"}`}>{estado}</p>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#EADFD3]">
                <span className="block h-full bg-[#C59B5F]" style={{ width: `${Math.min(100, d.cupo ? (d.ocupados / d.cupo) * 100 : 100)}%` }} />
              </div>
              <div className="flex items-center justify-between gap-1">
                <button type="button" aria-label={`Bajar cupo del ${fechaCorta(f)}`} onClick={() => maison.ponerCupo(f, d.cupo - 1)} className="paso bg-[#F2ECE4]">
                  <Minus size={13} />
                </button>
                <span className="text-[0.82rem] font-semibold">
                  {d.ocupados} de {d.cupo}
                </span>
                <button type="button" aria-label={`Subir cupo del ${fechaCorta(f)}`} onClick={() => maison.ponerCupo(f, d.cupo + 1)} className="paso bg-[#F2ECE4]">
                  <Plus size={13} />
                </button>
              </div>
              <button type="button" onClick={() => maison.alternarBloqueo(f)} className={`boton boton-chico mt-1 ${d.bloqueada ? "boton-cacao" : "boton-borde"}`}>
                {d.bloqueada ? <Unlock size={14} aria-hidden /> : <Lock size={14} aria-hidden />}
                {d.bloqueada ? "Abrir" : "Bloquear"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function NuevoEncargo({ maison, abierto, alCerrar, alCrear }: { maison: Maison; abierto: boolean; alCerrar: () => void; alCrear: () => void }) {
  const [diseno, setDiseno] = useState<Diseno>(DISENO_INICIAL);
  const [cliente, setCliente] = useState("");
  const [tel, setTel] = useState("");
  const t = totales(diseno, []);
  const listo = cliente.trim().length > 1 && tel.replace(/\D/g, "").length === 8 && !!diseno.fecha && !!diseno.hora && maison.ocupacion(diseno.fecha).disponible;

  function crear(e: FormEvent) {
    e.preventDefault();
    if (!listo) return;
    maison.encargar(diseno, cliente.trim(), tel);
    setDiseno(DISENO_INICIAL);
    setCliente("");
    setTel("");
    alCrear();
  }

  return (
    <Modal abierto={abierto} alCerrar={alCerrar} titulo="Nuevo encargo en tienda" ancho="sm:w-[min(40rem,94vw)]">
      <form onSubmit={crear} className="sucree grid gap-5 p-6 text-[#261815]">
        <h3 className="titular pr-10 text-[1.9rem] font-semibold leading-tight">Nuevo encargo en tienda</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="rotulo">Nombre del cliente</span>
            <input value={cliente} onChange={(e) => setCliente(e.target.value)} className="campo mt-1.5" />
          </label>
          <label className="block">
            <span className="rotulo">WhatsApp, 8 dígitos</span>
            <input value={tel} inputMode="numeric" onChange={(e) => setTel(e.target.value.replace(/[^\d ]/g, "").slice(0, 9))} className="campo mt-1.5" />
          </label>
        </div>
        <Opciones maison={maison} diseno={diseno} alCambiar={(c) => setDiseno((d) => ({ ...d, ...c }))} />
        <div className="rounded-xl bg-[#F2ECE4] px-4 py-3 text-[0.92rem]">
          Total <b>{qz(t.total)}</b>, anticipo en caja <b>{qz(t.anticipo)}</b>
          {diseno.fecha && diseno.hora && <span className="block text-[#6B554C]">Entrega {cuando(diseno.fecha, diseno.hora)}</span>}
        </div>
        <button type="submit" disabled={!listo} className="boton boton-frambuesa">
          Registrar encargo y anticipo
        </button>
      </form>
    </Modal>
  );
}
