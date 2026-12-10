import { useState, type FormEvent } from "react";
import { Campo, Pildoras, Sello, Vacio, type Tono } from "./Comunes";
import type { Dialogo } from "./Dialogos";
import { PAGOS_BANCO, PAGOS_TARJETA, SEDES, fecha, momento, momentoDe, netoDe, q, restante, type Metodo } from "./datos";
import { estaActivo, existencias, netoConsignacion, saldoApartado, type Apartado, type Controles, type EstadoCita, type EstadoConsignacion, type Medidas } from "./estado";

function TarjetaApartado({ a, b }: { a: Apartado; b: Controles }) {
  const [accion, setAccion] = useState<"pagar" | "enviar" | null>(null);
  const pieza = b.piezas.find((p) => p.codigo === a.piezaCodigo)!;
  const saldo = saldoApartado(a);
  const alcanza = b.saldoAFavor >= saldo;
  const opciones: Metodo[] = [...PAGOS_TARJETA, ...PAGOS_BANCO, "Saldo a favor"];
  const [metodo, setMetodo] = useState<Metodo>(alcanza ? "Saldo a favor" : PAGOS_TARJETA[0]);
  const elegido = metodo === "Saldo a favor" && !alcanza ? PAGOS_TARJETA[0] : metodo;
  const [direccion, setDireccion] = useState("14 avenida, zona 14, Ciudad de Guatemala");
  const activo = estaActivo(a);
  const vencido = activo && a.vence <= b.ahora;

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    b.pedirEnvio(a.codigo, direccion.trim());
    setAccion(null);
  };

  return (
    <li className="ms-tarjeta grid gap-5 p-5 sm:grid-cols-[8rem_1fr] sm:p-6">
      <img src={pieza.foto} alt={pieza.nombre} className="aspect-[4/5] w-32 rounded-2xl object-cover" style={{ objectPosition: pieza.encuadre }} />
      <div className="grid min-w-0 gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="ms-h3">{pieza.nombre}</h2>
            <p className="text-sm">{a.codigo}, talla {pieza.talla}, apartada a las {momentoDe(a.creado)}</p>
          </div>
          <Sello tono={vencido ? "alerta" : a.estado === "Liquidado" ? "neutro" : a.estado === "Apartada" ? "bien" : "aviso"}>{vencido ? "Plazo vencido" : a.estado}</Sello>
        </div>
        <dl className="ms-cifras">
          <div><dt>Anticipo pagado</dt><dd>{q(a.anticipo)}</dd><dd className="ms-nota">{a.metodo}</dd></div>
          <div><dt>Saldo pendiente</dt><dd>{q(activo ? saldo : 0)}</dd><dd className="ms-nota">{activo ? `Precio ${q(a.precio)}` : a.metodoSaldo}</dd></div>
          <div>
            <dt>{activo ? "Tiempo de reserva" : "Liquidada"}</dt>
            <dd>{activo ? restante(a.vence, b.ahora) : momentoDe(a.liquidado!).split(", ")[1]}</dd>
            <dd className="ms-nota">{activo ? `Vence ${momentoDe(a.vence)}` : "Pago completo"}</dd>
          </div>
        </dl>

        {a.estado === "Saldo por verificar" && <p className="ms-aviso">Estamos verificando su {a.metodoSaldo?.replace("Transferencia", "transferencia")}. La pieza sigue reservada para usted.</p>}
        {vencido && <p className="ms-aviso">El plazo terminó. Escríbanos antes de que la pieza regrese a vitrina.</p>}
        {a.envio && <p className="ms-aviso">{a.envio.entregado ? "Entregada en" : "Envío solicitado a"} {a.envio.direccion}.</p>}

        {accion === null && (
          <div className="flex flex-wrap gap-2">
            {(a.estado === "Apartada" || a.estado === "Anticipo por confirmar") && !vencido && <button type="button" className="ms-boton" onClick={() => setAccion("pagar")}>Liquidar saldo</button>}
            {a.estado === "Liquidado" && !a.envio && <button type="button" className="ms-boton" onClick={() => setAccion("enviar")}>Solicitar envío</button>}
          </div>
        )}
        {accion === "pagar" && (
          <div className="ms-panel grid gap-3">
            <p className="ms-rotulo">Cómo liquida {q(saldo)}</p>
            <Pildoras nombre="Forma de pago del saldo" opciones={opciones} actual={elegido} alElegir={setMetodo} bloqueada={(m) => m === "Saldo a favor" && !alcanza} />
            <p className="text-sm">Saldo a favor disponible: {q(b.saldoAFavor)}.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="ms-boton" onClick={() => { b.pagarSaldo(a.codigo, elegido); setAccion(null); }}>Pagar {q(saldo)}</button>
              <button type="button" className="ms-boton ms-boton-linea" onClick={() => setAccion(null)}>Cancelar</button>
            </div>
          </div>
        )}
        {accion === "enviar" && (
          <form onSubmit={enviar} className="ms-panel grid gap-3">
            <Campo rotulo="Dirección de entrega"><input required value={direccion} onChange={(e) => setDireccion(e.target.value)} /></Campo>
            <p className="text-sm">Entrega en la capital, Mixco y Santa Catarina Pinula en 24 a 48 horas.</p>
            <div className="flex flex-wrap gap-2">
              <button type="submit" className="ms-boton">Confirmar envío</button>
              <button type="button" className="ms-boton ms-boton-linea" onClick={() => setAccion(null)}>Cancelar</button>
            </div>
          </form>
        )}
      </div>
    </li>
  );
}

export function MisApartados({ b, alVerColeccion }: { b: Controles; alVerColeccion: () => void }) {
  const ordenados = [...b.misApartados].sort((x, y) => Number(estaActivo(y)) - Number(estaActivo(x)) || y.creado - x.creado);
  if (!ordenados.length) return <Vacio>No tiene piezas apartadas. <button type="button" className="ms-subrayado" onClick={alVerColeccion}>Ver la colección</button></Vacio>;
  return <ul className="grid gap-5">{ordenados.map((a) => <TarjetaApartado key={a.codigo} a={a} b={b} />)}</ul>;
}

const TEXTO_CONSIGNACION: Record<EstadoConsignacion, [Tono, string]> = {
  "En evaluación": ["aviso", "En evaluación"],
  "En vitrina": ["bien", "En vitrina"],
  Vendida: ["alerta", "Vendida, saldo disponible"],
  "Pago transferido": ["neutro", "Pago entregado"],
  "No aceptada": ["neutro", "No aceptada"],
};

export function MisConsignaciones({ b, alVerColeccion }: { b: Controles; alVerColeccion: () => void }) {
  return (
    <div className="grid gap-4">
      {b.misConsignaciones.map((c) => {
        const [tono, texto] = TEXTO_CONSIGNACION[c.estado];
        const evaluando = c.estado === "En evaluación";
        return (
          <article key={c.codigo} className="ms-tarjeta grid gap-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="ms-h3">{c.prenda}</h2>
                <p className="text-sm">{c.codigo}, talla {c.talla}, ingresó el {fecha(c.ingreso)}</p>
              </div>
              <Sello tono={tono}>{texto}</Sello>
            </div>
            <dl className="ms-cifras">
              <div><dt>{evaluando ? "Precio esperado" : "Precio publicado"}</dt><dd>{q(c.precio)}</dd></div>
              <div><dt>{evaluando ? "Comisión estimada" : "Comisión acordada"}</dt><dd>{c.comision}%</dd></div>
              <div>
                <dt>{c.estado === "Vendida" ? "Saldo disponible" : c.estado === "Pago transferido" ? "Entregado a usted" : "Usted recibe"}</dt>
                <dd>{q(c.estado === "Vendida" ? netoConsignacion(c) : netoDe(c.precio, c.comision))}</dd>
                {c.usado > 0 && <dd className="ms-nota">Usó {q(c.usado)} como saldo</dd>}
              </div>
            </dl>
          </article>
        );
      })}
      <button type="button" className="ms-boton ms-boton-linea justify-self-start" onClick={() => { alVerColeccion(); setTimeout(() => document.getElementById("consignacion")?.scrollIntoView(), 80); }}>Postular otra pieza</button>
    </div>
  );
}

const TONO_CITA: Record<EstadoCita, Tono> = { Solicitada: "aviso", Confirmada: "bien", Realizada: "neutro", Cancelada: "neutro" };

export function MisCitas({ b, alAbrir }: { b: Controles; alAbrir: (d: Dialogo) => void }) {
  const mias = b.citas.filter((c) => c.propia).sort((x, y) => (y.fecha + y.hora).localeCompare(x.fecha + x.hora));
  const proximas = mias.filter((c) => c.estado === "Solicitada" || c.estado === "Confirmada").reverse();
  const historial = mias.filter((c) => c.estado === "Realizada" || c.estado === "Cancelada");
  const lista = (citas: typeof mias, cancelable: boolean) => (
    <ul className="mt-3 grid gap-3">
      {citas.map((c) => (
        <li key={c.codigo} className="ms-tarjeta grid gap-3 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="ms-h3">{momento(c.hora, c.fecha)}</h3>
              <p className="text-sm">{SEDES.find((s) => s.id === c.sede)!.nombre}, con {c.estilista}</p>
            </div>
            <Sello tono={TONO_CITA[c.estado]}>{c.estado}</Sello>
          </div>
          {c.piezas.length > 0 && <p className="text-sm">Piezas: {c.piezas.map((x) => b.piezas.find((p) => p.codigo === x)?.nombre).join(", ")}.</p>}
          {c.nota && <p className="text-sm">{c.nota}</p>}
          {cancelable && <button type="button" className="ms-subrayado justify-self-start text-sm" onClick={() => b.cambiarCita(c.codigo, "Cancelada")}>Cancelar cita</button>}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
      <section className="min-w-0 xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="ms-h3">Próximas pruebas</h2>
          <button type="button" className="ms-boton ms-boton-chico" onClick={() => alAbrir({ tipo: "cita", piezas: [] })}>Agendar otra</button>
        </div>
        {proximas.length ? lista(proximas, true) : <Vacio>No tiene pruebas agendadas.</Vacio>}
      </section>
      <section className="min-w-0 xl:col-span-5">
        <h2 className="ms-h3">Historial de visitas</h2>
        {lista(historial, false)}
      </section>
    </div>
  );
}

const ESTILOS = ["Sastrería relajada", "Noche", "Minimalista", "Romántico", "Piezas vintage", "Fin de semana en Antigua"];
const CAMPOS_TALLA = [
  { id: "blusa", nombre: "Blusa", opciones: ["XS", "S", "M", "L"] },
  { id: "pantalon", nombre: "Pantalón", opciones: ["XS", "S", "M", "L"] },
  { id: "vestido", nombre: "Vestido", opciones: ["XS", "S", "M", "L"] },
  { id: "calzado", nombre: "Calzado", opciones: ["35", "36", "37", "38", "39"] },
] as const;

export function MisMedidas({ b, alAbrir }: { b: Controles; alAbrir: (d: Dialogo) => void }) {
  const m = b.medidas;
  const guardar = (cambio: Partial<Medidas>) => b.guardarMedidas({ ...m, ...cambio });
  const deSuTalla = b.piezas.filter((p) => {
    if (p.oculta || existencias(b, p).estado !== "Disponible") return false;
    if (p.categoria === "Vestidos") return p.talla === m.vestido;
    if (p.categoria === "Calzado") return p.talla === m.calzado;
    if (p.categoria === "Sastrería") return p.talla === m.blusa;
    return false;
  });
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="ms-tarjeta grid min-w-0 gap-6 p-6 xl:col-span-7">
        <h2 className="ms-h3">Tallas habituales y estilo</h2>
        {CAMPOS_TALLA.map((c) => (
          <div key={c.id} className="grid gap-2">
            <p className="ms-rotulo">{c.nombre}</p>
            <Pildoras nombre={c.nombre} opciones={c.opciones} actual={m[c.id]} alElegir={(v) => guardar({ [c.id]: v })} />
          </div>
        ))}
        <div className="grid gap-2">
          <p className="ms-rotulo">Estilos preferidos</p>
          <div className="ms-pildoras" role="group" aria-label="Estilos preferidos">
            {ESTILOS.map((e) => (
              <button key={e} type="button" aria-pressed={m.estilos.includes(e)} onClick={() => guardar({ estilos: m.estilos.includes(e) ? m.estilos.filter((x) => x !== e) : [...m.estilos, e] })}>{e}</button>
            ))}
          </div>
        </div>
        <Campo rotulo="Notas para su estilista"><textarea rows={3} value={m.nota} onChange={(e) => guardar({ nota: e.target.value })} /></Campo>
        <p className="text-sm" role="status">Los cambios se guardan al momento.</p>
      </section>
      <section className="ms-tarjeta grid min-w-0 content-start gap-4 p-6 xl:col-span-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="ms-h3">Alertas de su talla</h2>
          <button type="button" role="switch" aria-checked={m.alertas} aria-label="Recibir alertas por WhatsApp" className="ms-interruptor" onClick={() => guardar({ alertas: !m.alertas })}><span /></button>
        </div>
        <p className="text-sm">{m.alertas ? `Le avisamos por WhatsApp cuando entren vestidos talla ${m.vestido} o calzado ${m.calzado}.` : "Las alertas están apagadas."}</p>
        <p className="ms-rotulo">Disponibles hoy en su talla</p>
        {deSuTalla.length === 0 && <Vacio>Nada en su talla por ahora.</Vacio>}
        <ul className="grid gap-3">
          {deSuTalla.map((p) => (
            <li key={p.codigo} className="flex items-center gap-3">
              <img src={p.foto} alt="" className="h-16 w-13 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{p.nombre}</p>
                <p className="text-sm">Talla {p.talla}, {q(p.precio)}</p>
              </div>
              <button type="button" className="ms-boton ms-boton-chico ms-boton-linea" onClick={() => alAbrir({ tipo: "apartar", pieza: p })}>Apartar</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
