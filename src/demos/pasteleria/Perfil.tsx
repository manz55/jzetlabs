import { useState, type FormEvent } from "react";
import { CalendarHeart, Trash2 } from "lucide-react";
import { Modulos } from "../panel";
import { CLIENTA, ENTREGADO, ETAPAS, aFecha, cuando, foto, masDias, mesCorto, qz, type Diseno, type Maison, type Pedido } from "./datos";
import { TEMA_PANEL } from "./tema";

type Pestana = "encargos" | "fechas" | "historial";

export function Perfil({ maison, alRepetir, alDisenarPara }: { maison: Maison; alRepetir: (d: Diseno | undefined, postre: string | undefined) => void; alDisenarPara: (dia: string) => void }) {
  const [pestana, setPestana] = useState<Pestana>("encargos");
  const mios = maison.pedidos.filter((p) => p.cliente === CLIENTA);
  const activos = mios.filter((p) => p.etapa < ENTREGADO).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora));
  const historial = mios.filter((p) => p.etapa === ENTREGADO).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const puntos = Math.floor(mios.reduce((s, p) => s + p.pagado, 0) / 5);

  return (
    <div className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titular text-[2.8rem] font-semibold leading-none">{CLIENTA}</h1>
          <p className="mt-2 text-[0.92rem] text-[#6B554C]">Clienta desde 2024, recoge en zona 14</p>
        </div>
        <dl className="flex gap-3">
          <div className="tarjeta min-w-32 px-5 py-3">
            <dt className="rotulo">Pedidos activos</dt>
            <dd className="text-[1.8rem] font-extrabold">{activos.length}</dd>
          </div>
          <div className="tarjeta min-w-32 px-5 py-3">
            <dt className="rotulo">Puntos dulces</dt>
            <dd className="text-[1.8rem] font-extrabold text-[#8A6532]">{puntos.toLocaleString("en-US")}</dd>
          </div>
        </dl>
      </div>

      <Modulos
        tema={TEMA_PANEL}
        actual={pestana}
        alCambiar={setPestana}
        items={[
          { id: "encargos", nombre: "Mis encargos", cuenta: activos.length },
          { id: "fechas", nombre: "Fechas especiales", cuenta: maison.especiales.length },
          { id: "historial", nombre: "Historial" },
        ]}
      />

      {pestana === "encargos" && (
        <div className="grid gap-5 lg:grid-cols-2">
          {activos.map((p) => (
            <Encargo key={p.id} pedido={p} />
          ))}
          {!activos.length && <p className="tarjeta p-6 text-[#6B554C]">No tiene pedidos activos.</p>}
        </div>
      )}

      {pestana === "fechas" && <Fechas maison={maison} alDisenarPara={alDisenarPara} />}

      {pestana === "historial" && (
        <ul className="grid gap-4">
          {historial.map((p) => (
            <li key={p.id} className="tarjeta flex flex-wrap items-center gap-4 p-4">
              <img src={foto(p.foto, 240, 180)} alt="" className="aspect-[4/3] w-24 rounded-xl object-cover" />
              <div className="min-w-0 flex-1 basis-48">
                <h3 className="titular text-[1.3rem] font-semibold leading-tight">{p.nombre}</h3>
                <p className="text-[0.84rem] text-[#6B554C]">{p.detalle}</p>
                <p className="mt-1 text-[0.8rem] text-[#7A655C]">Entregado {cuando(p.fecha, p.hora)}</p>
              </div>
              <span className="text-[1.15rem] font-extrabold">{qz(p.total)}</span>
              <button type="button" onClick={() => alRepetir(p.diseno, p.postre)} className="boton boton-cacao boton-chico">
                Volver a pedir
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Encargo({ pedido }: { pedido: Pedido }) {
  const pasos =
    pedido.tipo === "vitrina"
      ? [{ nombre: "Apartado", etapa: 0 }, { nombre: ETAPAS[ENTREGADO - 1], etapa: ENTREGADO - 1 }]
      : ETAPAS.slice(0, ENTREGADO).map((nombre, etapa) => ({ nombre, etapa }));
  return (
    <article className="tarjeta min-w-0 p-5">
      <div className="flex gap-4">
        <img src={foto(pedido.foto, 320, 240)} alt="" className="aspect-[4/3] w-28 shrink-0 self-start rounded-xl object-cover" />
        <div className="min-w-0">
          <p className="text-[0.78rem] font-semibold text-[#7A655C]">
            Pedido {pedido.folio}, {cuando(pedido.fecha, pedido.hora)}
          </p>
          <h3 className="titular text-[1.35rem] font-semibold leading-tight">{pedido.nombre}</h3>
          <p className="mt-1 text-[0.84rem] text-[#6B554C]">{pedido.detalle}</p>
          {pedido.dedicatoria && <p className="mt-1 text-[0.84rem] italic text-[#6B554C]">“{pedido.dedicatoria}”</p>}
        </div>
      </div>

      <ol className={`mt-5 grid gap-1.5 ${pedido.tipo === "vitrina" ? "grid-cols-2" : "grid-cols-4"}`}>
        {pasos.map(({ nombre, etapa }) => (
          <li key={nombre} aria-current={etapa === pedido.etapa ? "step" : undefined}>
            <span className={`block h-1.5 rounded-full ${etapa <= pedido.etapa ? "bg-[#A63A3A]" : "bg-[#EADFD3]"}`} />
            <span className={`mt-1.5 block text-[0.72rem] leading-tight ${etapa === pedido.etapa ? "font-bold" : "text-[#7A655C]"}`}>{nombre}</span>
          </li>
        ))}
      </ol>

      <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-[#EADFD3] pt-4 text-[0.8rem]">
        <div>
          <dt className="text-[#7A655C]">Total</dt>
          <dd className="text-[1.05rem] font-bold">{qz(pedido.total)}</dd>
        </div>
        <div>
          <dt className="text-[#7A655C]">{pedido.tipo === "vitrina" ? "Pagado" : "Anticipo pagado"}</dt>
          <dd className="text-[1.05rem] font-bold">{qz(pedido.pagado)}</dd>
        </div>
        <div>
          <dt className="text-[#7A655C]">Saldo al recibir</dt>
          <dd className="text-[1.05rem] font-bold text-[#A63A3A]">{qz(pedido.total - pedido.pagado)}</dd>
        </div>
      </dl>
    </article>
  );
}

function Fechas({ maison, alDisenarPara }: { maison: Maison; alDisenarPara: (dia: string) => void }) {
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const proxima = (dia: string) => {
    const anio = Number(masDias(0).slice(0, 4));
    const esteAnio = `${anio}-${dia}`;
    return esteAnio >= masDias(0) ? esteAnio : `${anio + 1}-${dia}`;
  };
  const ordenadas = [...maison.especiales].sort((a, b) => proxima(a.dia).localeCompare(proxima(b.dia)));

  function guardar(e: FormEvent) {
    e.preventDefault();
    if (!nombre.trim() || !fecha) return;
    maison.guardarEspecial(nombre.trim(), fecha);
    setNombre("");
    setFecha("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
      <ul className="grid gap-3">
        {ordenadas.map((f) => (
          <li key={f.id} className="tarjeta flex flex-wrap items-center gap-4 p-4">
            <span className="grid size-14 shrink-0 place-content-center rounded-xl bg-[#F2ECE4] text-center leading-tight">
              <b className="text-[1.25rem]">{aFecha(proxima(f.dia)).getDate()}</b>
              <span className="text-[0.72rem] font-semibold">{mesCorto(proxima(f.dia))}</span>
            </span>
            <div className="min-w-0 flex-1 basis-40">
              <h3 className="titular text-[1.3rem] font-semibold leading-tight">{f.nombre}</h3>
              <p className="text-[0.84rem] font-semibold text-[#A63A3A]">{f.descuento}% de descuento automático ese día</p>
            </div>
            <button type="button" onClick={() => alDisenarPara(f.dia)} className="boton boton-borde boton-chico">
              Diseñar pastel
            </button>
            <button type="button" onClick={() => maison.quitarEspecial(f.id)} aria-label={`Quitar ${f.nombre}`} className="grid size-10 place-items-center rounded-full text-[#7A655C] hover:bg-[#F2ECE4]">
              <Trash2 size={16} strokeWidth={1.6} />
            </button>
          </li>
        ))}
        {!ordenadas.length && <li className="tarjeta p-6 text-[#6B554C]">Aún no ha guardado fechas.</li>}
      </ul>

      <form onSubmit={guardar} className="tarjeta grid gap-3 p-5">
        <h3 className="titular flex items-center gap-2 text-[1.45rem] font-semibold">
          <CalendarHeart size={20} strokeWidth={1.5} className="text-[#A63A3A]" aria-hidden />
          Guardar una fecha
        </h3>
        <label className="block">
          <span className="rotulo">Qué celebra</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Cumpleaños de papá" className="campo mt-1.5" />
        </label>
        <label className="block">
          <span className="rotulo">Fecha</span>
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="campo mt-1.5" />
        </label>
        <button type="submit" disabled={!nombre.trim() || !fecha} className="boton boton-cacao">
          Guardar fecha
        </button>
      </form>
    </div>
  );
}
