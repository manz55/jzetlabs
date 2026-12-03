import { useState, type FormEvent } from "react";
import { BadgePercent, Inbox, Minus, Palette, Plus, RotateCcw, Store } from "lucide-react";
import { HORAS, PRODUCTOS, STOCK_BAJO, diaCorto, fecha, hoyIso, momento, proximasFechas, sumarDias, tonoDe } from "./datos";
import { CLIENTAS, SOFIA, resumenSolicitud, type Cita, type Controles, type Solicitud } from "./estado";
import type { Vista } from "./CosmeticosDemo";

const FILTROS = ["Por confirmar", "Apartados", "Citas", "Todas"] as const;
const VIGENCIAS = [7, 15, 30] as const;

const bajar = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

const coincide = (s: Solicitud, f: (typeof FILTROS)[number]) => {
  if (f === "Todas") return true;
  if (f === "Por confirmar") return s.estado === "Por confirmar";
  return s.estado !== "Por confirmar" && s.tipo === (f === "Citas" ? "cita" : "apartado");
};

export default function Estudio({ ambar, alIr }: { ambar: Controles; alIr: (v: Vista) => void }) {
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]>("Por confirmar");
  const [filtroStock, setFiltroStock] = useState("base");
  const { resumen } = ambar;
  const solicitudes = ambar.solicitudes.filter((s) => coincide(s, filtro));
  const filas = PRODUCTOS.flatMap((p) => p.tonos.map((t) => ({ p, t, hay: ambar.existencias(p.id, t.id) }))).filter((f) =>
    filtroStock === "bajo" ? f.hay <= STOCK_BAJO : f.p.id === filtroStock,
  );

  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="am-sobre">Cabina Zona 10</p>
          <h1 className="am-h2 mt-1">Control de Estudio</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { texto: "Solicitudes", Icono: Inbox, alTocar: () => bajar("solicitudes") },
            { texto: "Promociones", Icono: BadgePercent, alTocar: () => bajar("promociones") },
            { texto: "Existencias", Icono: Palette, alTocar: () => bajar("existencias") },
            { texto: "Ver la marca", Icono: Store, alTocar: () => alIr("marca") },
            { texto: "Restablecer", Icono: RotateCcw, alTocar: ambar.restablecer },
          ].map(({ texto, Icono, alTocar }) => (
            <button key={texto} type="button" onClick={alTocar} className="am-boton am-boton-chico am-boton-linea">
              <Icono size={15} strokeWidth={1.5} aria-hidden /> {texto}
            </button>
          ))}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Apartados solicitados hoy", resumen.apartadosHoy],
          ["Citas agendadas en cabina", resumen.citas],
          ["Clientas VIP activas", resumen.clientas],
          ["Promociones vigentes", resumen.vigentes],
        ].map(([nombre, valor]) => (
          <div key={nombre} className="am-tarjeta p-5">
            <dt className="text-[0.82rem] font-semibold">{nombre}</dt>
            <dd className="mt-1 text-[1.9rem] font-extrabold leading-tight text-[#1C1917]">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <section id="solicitudes" className="am-tarjeta min-w-0 scroll-mt-4 p-5 sm:p-6 xl:col-span-7">
          <h2 className="am-h3">Solicitudes y citas</h2>
          <div className="am-pildoras mt-3" role="group" aria-label="Filtrar solicitudes">
            {FILTROS.map((f) => (
              <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
                {f === "Por confirmar" ? `${f} (${resumen.porAtender})` : f}
              </button>
            ))}
          </div>
          <ul className="mt-2 divide-y divide-[#EDE7DF]">
            {solicitudes.map((s) => (
              <Fila key={s.codigo} s={s} ambar={ambar} />
            ))}
            {!solicitudes.length && <li className="py-6 text-center">No hay solicitudes en esta lista.</li>}
          </ul>
        </section>

        <div className="grid min-w-0 gap-6 xl:col-span-5">
          <Promociones ambar={ambar} />
          <section id="existencias" className="am-tarjeta scroll-mt-4 p-5 sm:p-6">
            <h2 className="am-h3">Existencias por tono</h2>
            <div className="am-pildoras mt-3" role="group" aria-label="Filtrar existencias">
              {[...PRODUCTOS.map((p) => [p.id, p.nombre.split(" ")[0]]), ["bajo", `Stock bajo (${resumen.stockBajo})`]].map(([id, texto]) => (
                <button key={id} type="button" aria-pressed={filtroStock === id} onClick={() => setFiltroStock(id)}>
                  {texto}
                </button>
              ))}
            </div>
            <ul className="mt-2 divide-y divide-[#EDE7DF]">
              {filas.map(({ p, t, hay }) => (
                <li key={p.id + t.id} className="flex items-center gap-3 py-2.5">
                  <span className="size-8 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: t.hex }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.9rem] font-bold leading-tight text-[#1C1917]">{t.nombre}</p>
                    <p className={`am-stock ${hay <= STOCK_BAJO ? "am-stock-bajo" : ""}`}>
                      {p.nombre}
                      {hay === 0 ? ", agotado" : hay <= STOCK_BAJO ? ", se acaba" : ""}
                    </p>
                  </div>
                  <button type="button" className="am-redondo" aria-label={`Restar ${p.nombre} ${t.nombre}`} disabled={!hay} onClick={() => ambar.ajustarStock(p.id, t.id, -1)}>
                    <Minus size={15} />
                  </button>
                  <span className="w-7 text-center font-extrabold text-[#1C1917]">{hay}</span>
                  <button type="button" className="am-redondo" aria-label={`Sumar ${p.nombre} ${t.nombre}`} onClick={() => ambar.ajustarStock(p.id, t.id, 1)}>
                    <Plus size={15} />
                  </button>
                </li>
              ))}
              {!filas.length && <li className="py-6 text-center">Todos los tonos tienen existencias suficientes.</li>}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}

function Fila({ s, ambar }: { s: Solicitud; ambar: Controles }) {
  const clienta = CLIENTAS.find((c) => c.whatsapp.replace(/\D/g, "") === s.whatsapp.replace(/\D/g, ""));
  const hay = s.tipo === "apartado" ? ambar.existencias(s.productoId, s.tonoId) : 0;
  return (
    <li className="py-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold text-[#1C1917]">{s.nombre}</p>
          <p className="text-[0.8rem]">
            {s.codigo}, WhatsApp {s.whatsapp}
            {clienta && `, ${clienta.nivel}`}
          </p>
        </div>
        <span className={`am-estado ${s.estado === "Por confirmar" ? "am-estado-nuevo" : "am-estado-listo"}`}>{s.estado}</span>
      </div>
      <p className="mt-2 flex items-center gap-2 font-semibold text-[#1C1917]">
        {s.tipo === "apartado" && <span className="size-4 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: tonoDe(s.productoId, s.tonoId).hex }} />}
        {resumenSolicitud(s)}
      </p>
      <p className="text-[0.84rem]">Recibida a las {momento(s.hora, s.creada)}</p>
      {s.nota && <p className="mt-1 text-[0.88rem]">“{s.nota}”</p>}
      {s.cupon && <p className="mt-1 text-[0.84rem] font-bold text-[#1C1917]">Cupón {s.cupon}</p>}
      {s.whatsapp.replace(/\D/g, "") === SOFIA.whatsapp.replace(/\D/g, "") && (
        <p className="mt-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-[0.84rem]">
          Ficha: {tonoDe("base", ambar.ficha.tonoId).nombre}, piel {ambar.ficha.piel.toLowerCase()}, acabado {ambar.ficha.acabado.toLowerCase()}.
          {ambar.ficha.alergias && <b className="block text-[#9c4f38]">Alergias y notas: {ambar.ficha.alergias}</b>}
        </p>
      )}
      {s.tipo === "apartado" && s.estado === "Por confirmar" && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" disabled={!hay} onClick={() => ambar.confirmarApartado(s)} className="am-boton am-boton-chico">
            Confirmar apartado
          </button>
          <p className={`am-stock ${hay <= STOCK_BAJO ? "am-stock-bajo" : ""}`}>{hay ? `${hay} en cabina` : "Sin existencia, súmala en Existencias"}</p>
        </div>
      )}
      {s.tipo === "cita" &&
        (s.estado === "Por confirmar" ? (
          <Agendar s={s} ambar={ambar} />
        ) : (
          <p className="mt-2 font-extrabold text-[#1C1917]">{momento(s.horaCita, s.fecha)}</p>
        ))}
    </li>
  );
}

function Agendar({ s, ambar }: { s: Cita; ambar: Controles }) {
  const fechas = proximasFechas();
  const [dia, setDia] = useState(s.fecha);
  const [hora, setHora] = useState("");
  const libre = hora && !ambar.horaOcupada(dia, hora);
  return (
    <div className="mt-3 rounded-2xl bg-[#FAF8F5] p-3">
      <p className="text-[0.84rem]">
        Pidió {fecha(s.fecha)}, {s.franja.toLowerCase()}.
      </p>
      <div className="am-pildoras am-pildoras-blancas mt-2" role="group" aria-label={`Fecha para ${s.nombre}`}>
        {[...new Set([s.fecha, ...fechas])].sort().map((f) => (
          <button key={f} type="button" aria-pressed={dia === f} onClick={() => setDia(f)}>
            {diaCorto(f)}
          </button>
        ))}
      </div>
      <div className="am-pildoras am-pildoras-blancas mt-2" role="group" aria-label={`Hora para ${s.nombre}`}>
        {HORAS.map((h) => (
          <button key={h} type="button" aria-pressed={hora === h} disabled={ambar.horaOcupada(dia, h)} onClick={() => setHora(h)}>
            {h}
          </button>
        ))}
      </div>
      <button type="button" disabled={!libre} onClick={() => ambar.agendarCita(s.codigo, dia, hora)} className="am-boton am-boton-chico mt-3">
        {libre ? `Agendar a las ${momento(hora, dia)}` : "Elige una hora"}
      </button>
    </div>
  );
}

function Promociones({ ambar }: { ambar: Controles }) {
  const [abierto, setAbierto] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [detalle, setDetalle] = useState("");
  const [codigo, setCodigo] = useState("");
  const [dias, setDias] = useState<number>(15);
  const [error, setError] = useState("");
  const hoy = hoyIso();

  const crear = (e: FormEvent) => {
    e.preventDefault();
    if (titulo.trim().length < 5) return setError("Escribe el beneficio.");
    if (codigo.length < 4) return setError("El código necesita al menos 4 letras o números.");
    if (!ambar.crearPromo({ titulo: titulo.trim(), detalle: detalle.trim(), codigo, vence: sumarDias(hoy, dias) })) return setError("Ese código ya existe.");
    setTitulo("");
    setDetalle("");
    setCodigo("");
    setError("");
    setAbierto(false);
  };

  return (
    <section id="promociones" className="am-tarjeta scroll-mt-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="am-h3">Promociones y cupones VIP</h2>
        <button type="button" aria-expanded={abierto} onClick={() => setAbierto(!abierto)} className="am-boton am-boton-chico">
          {abierto ? "Cerrar" : "Nueva promoción"}
        </button>
      </div>
      {abierto && (
        <form onSubmit={crear} noValidate className="mt-4 grid gap-3 rounded-2xl bg-[#FAF8F5] p-4">
          <label className="am-campo">
            Beneficio
            <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="20% en rubor este fin de semana" />
          </label>
          <label className="am-campo">
            Condición
            <input value={detalle} onChange={(e) => setDetalle(e.target.value)} placeholder="Al apartar desde tu perfil" />
          </label>
          <label className="am-campo">
            Código
            <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} placeholder="RUBOR20" maxLength={14} />
          </label>
          <div className="am-pildoras am-pildoras-blancas" role="group" aria-label="Vigencia">
            {VIGENCIAS.map((v) => (
              <button key={v} type="button" aria-pressed={dias === v} onClick={() => setDias(v)}>
                {v} días
              </button>
            ))}
          </div>
          {error && (
            <p role="alert" className="am-stock am-stock-bajo">
              {error}
            </p>
          )}
          <button type="submit" className="am-boton">
            Publicar en Mi Perfil VIP
          </button>
        </form>
      )}
      <ul className="mt-2 divide-y divide-[#EDE7DF]">
        {ambar.promos.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[0.92rem] font-bold leading-snug text-[#1C1917]">{p.titulo}</p>
              <p className="text-[0.8rem]">
                {p.codigo}, vence el {fecha(p.vence)}
              </p>
            </div>
            <button type="button" role="switch" aria-checked={p.activa} aria-label={`Promoción ${p.titulo}`} onClick={() => ambar.alternarPromo(p.id)} className="am-interruptor">
              <span />
            </button>
            <span className="w-14 text-[0.78rem] font-bold text-[#1C1917]">{p.activa ? "Activa" : "En pausa"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
