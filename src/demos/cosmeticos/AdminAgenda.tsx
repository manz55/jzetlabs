import { useState } from "react";
import { CABINAS, ESPECIALISTAS, HORAS, diaCorto, experiencia, hoyIso, momento, proximasFechas, quetzales, tonoDe, producto, STOCK_BAJO } from "./datos";
import { Muestra, Pildoras, Sello } from "./Comunes";
import { CLIENTAS_VIP, NIVEL, cuandoCita, resumenSolicitud, type Apartado, type Cita, type Controles, type Solicitud } from "./estado";

const FILTROS = ["Pendientes", "Confirmadas", "Cerradas"] as const;
type Filtro = (typeof FILTROS)[number];

const grupo = (s: Solicitud): Filtro => (s.estado === "Por confirmar" ? "Pendientes" : s.estado === "Entregado" || s.estado === "Atendida" ? "Cerradas" : "Confirmadas");

export default function AdminAgenda({ ambar }: { ambar: Controles }) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
      <Columna titulo="Citas de salón" ancho="xl:col-span-7" lista={[...ambar.citas].sort((a, b) => a.fecha.localeCompare(b.fecha))}>
        {(c: Cita) => <FilaCita key={c.codigo} c={c} ambar={ambar} />}
      </Columna>
      <Columna titulo="Apartados de productos" ancho="xl:col-span-5" lista={ambar.apartados}>
        {(a: Apartado) => <FilaApartado key={a.codigo} a={a} ambar={ambar} />}
      </Columna>
    </div>
  );
}

function Columna<T extends Solicitud>({ titulo, ancho, lista, children }: { titulo: string; ancho: string; lista: T[]; children: (s: T) => React.ReactNode }) {
  const [filtro, setFiltro] = useState<Filtro>("Pendientes");
  const visibles = lista.filter((s) => grupo(s) === filtro);
  return (
    <section className={`am-tarjeta min-w-0 p-5 sm:p-6 ${ancho}`} aria-label={titulo}>
      <h2 className="am-h3 mb-3">{titulo}</h2>
      <Pildoras nombre={`Filtrar ${titulo}`} opciones={FILTROS} actual={filtro} alElegir={setFiltro} rotulo={(f) => `${f} (${lista.filter((s) => grupo(s) === f).length})`} />
      <ul className="mt-2 divide-y divide-[#EDE7DF]">
        {visibles.map(children)}
        {!visibles.length && <li className="py-8 text-center">Nada en esta lista.</li>}
      </ul>
    </section>
  );
}

function Encabezado({ s, ambar }: { s: Solicitud; ambar: Controles }) {
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold text-[#1C1917]">{s.nombre}</p>
          <p className="text-[0.8rem]">
            {s.codigo}, WhatsApp {s.whatsapp}
            {CLIENTAS_VIP.includes(s.whatsapp) && `, ${NIVEL}`}
          </p>
        </div>
        <Sello estado={s.estado} />
      </div>
      <p className="mt-2 flex items-center gap-2 font-semibold text-[#1C1917]">
        {s.tipo === "apartado" && <Muestra color={tonoDe(s.productoId, s.tonoId).hex} />}
        {resumenSolicitud(s)}
      </p>
      {s.nota && <p className="text-[0.86rem]">Nota: {s.nota}</p>}
      {s.cupon && <p className="text-[0.84rem] font-bold text-[#1C1917]">Cupón {s.cupon}</p>}
      {s.propia && s.estado === "Por confirmar" && (
        <p className="mt-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-[0.82rem]">
          Ficha: {tonoDe("base", ambar.ficha.tonoId).nombre}, piel {ambar.ficha.piel.toLowerCase()}, prefiere a {ambar.datos.especialista}.
          {ambar.ficha.alergias && <b className="block text-[#9c4f38]">Alergias: {ambar.ficha.alergias}</b>}
        </p>
      )}
    </>
  );
}

function FilaCita({ c, ambar }: { c: Cita; ambar: Controles }) {
  return (
    <li className="py-5">
      <Encabezado s={c} ambar={ambar} />
      {c.estado === "Por confirmar" ? (
        <Asignar c={c} ambar={ambar} />
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[0.9rem]">
            <b className="block text-[1.05rem] text-[#1C1917]">{cuandoCita(c)}</b>
            {c.cabina}, {c.especialista}
          </p>
          {c.estado === "Cita agendada" && (
            <button type="button" onClick={() => ambar.cobrar(c)} className="am-boton am-boton-chico am-boton-linea">
              Registrar cobro de {quetzales(experiencia(c.experienciaId).precio)}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function Asignar({ c, ambar }: { c: Cita; ambar: Controles }) {
  const [abierto, setAbierto] = useState(false);
  const [dia, setDia] = useState(c.fecha);
  const [horaCita, setHora] = useState("");
  const [cabina, setCabina] = useState(CABINAS[0]);
  const [especialista, setEspecialista] = useState(c.propia ? ambar.datos.especialista : ESPECIALISTAS[0]);
  const turno = { fecha: dia, horaCita, cabina, especialista };
  const ocupado = horaCita !== "" && ambar.choque(turno, c.codigo);
  const fechas = [...new Set([c.fecha, hoyIso(), ...proximasFechas()])].sort();

  return (
    <div className="mt-3">
      <p className="text-[0.84rem]">Pidió {cuandoCita(c)}</p>
      <button type="button" aria-expanded={abierto} onClick={() => setAbierto(!abierto)} className="am-boton am-boton-chico mt-2">
        {abierto ? "Cerrar" : "Asignar y confirmar"}
      </button>
      {abierto && (
        <div className="mt-3 grid gap-3 rounded-2xl bg-[#FAF8F5] p-4">
          <p className="am-rotulo">Fecha y hora</p>
          <Pildoras blancas nombre="Fecha" opciones={fechas} actual={dia} alElegir={setDia} rotulo={diaCorto} />
          <Pildoras blancas nombre="Hora" opciones={HORAS} actual={horaCita} alElegir={setHora} />
          <p className="am-rotulo">Cabina</p>
          <Pildoras blancas nombre="Cabina" opciones={CABINAS} actual={cabina} alElegir={setCabina} />
          <p className="am-rotulo">Especialista</p>
          <Pildoras blancas nombre="Especialista" opciones={ESPECIALISTAS} actual={especialista} alElegir={setEspecialista} />
          {ocupado && <p className="am-stock am-stock-bajo">Esa cabina o especialista ya tiene cita a esa hora.</p>}
          <button type="button" disabled={!horaCita || ocupado} onClick={() => ambar.agendarCita(c.codigo, turno)} className="am-boton am-boton-chico">
            {horaCita ? `Confirmar ${momento(horaCita, dia)}` : "Elige una hora"}
          </button>
        </div>
      )}
    </div>
  );
}

function FilaApartado({ a, ambar }: { a: Apartado; ambar: Controles }) {
  const hay = ambar.existencias(a.productoId, a.tonoId);
  return (
    <li className="py-5">
      <Encabezado s={a} ambar={ambar} />
      <p className="text-[0.8rem]">Recibido a las {momento(a.hora, a.creada)}</p>
      {a.estado === "Por confirmar" && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" disabled={!hay} onClick={() => ambar.confirmarApartado(a)} className="am-boton am-boton-chico">
            Aprobar tono
          </button>
          <p className={`am-stock ${hay <= STOCK_BAJO ? "am-stock-bajo" : ""}`}>{hay ? `${hay} disponibles` : "Sin existencia, registra un ingreso"}</p>
        </div>
      )}
      {a.estado === "Apartado confirmado" && (
        <button type="button" onClick={() => ambar.cobrar(a)} className="am-boton am-boton-chico am-boton-linea mt-3">
          Registrar entrega y cobro de {quetzales(producto(a.productoId).precio)}
        </button>
      )}
    </li>
  );
}
