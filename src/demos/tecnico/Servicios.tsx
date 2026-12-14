import { useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { Campo, Pildoras } from "./Comunes";
import { CAPACIDAD_FRANJA, FRANJAS, METODOS, SERVICIOS, ZONAS, buscarServicio, diaDesdeHoy, etiquetaDia, fechaDe, q, type Franja, type Metodo } from "./datos";
import type { Controles, Solicitud } from "./estado";

const DIAS = [0, 1, 2].map(diaDesdeHoy);
const irA = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const PASOS = [
  ["Cuéntenos la falla", "Elige el servicio, la zona y una franja con técnico libre. Toma un minuto."],
  ["Llega con presupuesto claro", "El técnico revisa en su casa y le envía la cotización por WhatsApp antes de tocar nada."],
  ["Usted aprueba y paga", "Aprueba desde su perfil. Paga en efectivo, con transferencia o con tarjeta Visanet."],
];

function AgendaProxima({ b }: { b: Controles }) {
  const dia = DIAS.find((d) => FRANJAS.some((f) => b.franjaLibre(d, f))) ?? DIAS[1];
  return (
    <aside className="tc-tarjeta grid content-start gap-4 p-6">
      <div>
        <p className="tc-sobre">Agenda de {etiquetaDia(dia).toLowerCase()}</p>
        <h2 className="tc-h3 mt-1">Franjas con técnico libre</h2>
      </div>
      <ul className="grid gap-2">
        {FRANJAS.map((f) => {
          const libres = CAPACIDAD_FRANJA - b.ocupadas(dia, f);
          const disponible = b.franjaLibre(dia, f);
          return (
            <li key={f} className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--fondo)] px-4 py-3 text-sm">
              <b className="text-[var(--tinta)]">{f}</b>
              <span className={`tc-sello ${disponible ? "tc-sello-bien" : "tc-sello-neutro"}`}>{disponible ? `${libres} ${libres === 1 ? "libre" : "libres"}` : "No disponible"}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-sm">Los cupos bajan en cuanto alguien pide visita y el pedido llega al panel del taller.</p>
    </aside>
  );
}

function Confirmacion({ s, alVer, alOtra }: { s: Solicitud; alVer: () => void; alOtra: () => void }) {
  return (
    <div className="tc-tarjeta grid justify-items-start gap-4 p-6 sm:p-8" role="status">
      <CircleCheck size={32} strokeWidth={1.5} className="text-[var(--verde)]" aria-hidden />
      <h3 className="tc-h2">Visita pedida, {s.cliente.split(" ")[0]}</h3>
      <p>
        Su solicitud es la <b className="text-[var(--tinta)]">{s.codigo}</b>. Un técnico le escribe al {s.whatsapp} para confirmar la visita del {etiquetaDia(s.fecha).toLowerCase()}, {s.franja}.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={alVer} className="tc-boton">Ver mi servicio</button>
        <button type="button" onClick={alOtra} className="tc-boton tc-boton-linea">Pedir otra visita</button>
      </div>
    </div>
  );
}

function Formulario({ b, servicioId, alElegirServicio, alVer }: { b: Controles; servicioId: string; alElegirServicio: (id: string) => void; alVer: () => void }) {
  const fechaInicial = DIAS.find((d) => FRANJAS.some((f) => b.franjaLibre(d, f))) ?? DIAS[1];
  const [fecha, setFecha] = useState(fechaInicial);
  const [franja, setFranja] = useState<Franja | null>(null);
  const [metodo, setMetodo] = useState<Metodo>("Efectivo");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [creada, setCreada] = useState<Solicitud | null>(null);
  const servicio = buscarServicio(servicioId);
  const franjaValida = franja && b.franjaLibre(fecha, franja) ? franja : null;

  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const cliente = String(datos.get("cliente")).trim();
    const whatsapp = String(datos.get("whatsapp")).trim();
    const falla = String(datos.get("falla")).trim();
    const nuevos: Record<string, string> = {};
    if (cliente.length < 3) nuevos.cliente = "Escriba su nombre.";
    if (whatsapp.replace(/\D/g, "").length < 8) nuevos.whatsapp = "Escriba un número de 8 dígitos.";
    if (!falla) nuevos.falla = "Cuéntenos qué le está pasando al equipo.";
    if (!franjaValida) nuevos.franja = "Elija una franja disponible.";
    setErrores(nuevos);
    if (Object.keys(nuevos).length || !franjaValida) return;
    setCreada(b.crear({ cliente, whatsapp, zona: String(datos.get("zona")), servicioId, equipo: String(datos.get("equipo")).trim() || "Equipo sin detallar", falla, fecha, franja: franjaValida, metodo }));
  };

  if (creada) return <Confirmacion s={creada} alVer={alVer} alOtra={() => { setCreada(null); setFranja(null); }} />;

  return (
    <form onSubmit={enviar} noValidate className="tc-tarjeta grid gap-5 p-6 sm:p-8">
      <Campo rotulo="Servicio">
        <select value={servicioId} onChange={(e) => alElegirServicio(e.target.value)}>
          {SERVICIOS.map((s) => <option key={s.id} value={s.id}>{s.nombre}, desde {q(s.desde)}</option>)}
        </select>
      </Campo>
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo rotulo="Su nombre" error={errores.cliente}><input name="cliente" autoComplete="name" /></Campo>
        <Campo rotulo="WhatsApp" error={errores.whatsapp}><input name="whatsapp" inputMode="tel" autoComplete="tel" placeholder="5512 3456" /></Campo>
        <Campo rotulo="Zona o municipio"><select name="zona" defaultValue="Zona 14">{ZONAS.map((z) => <option key={z}>{z}</option>)}</select></Campo>
        <Campo rotulo="Equipo, marca y capacidad"><input name="equipo" placeholder="Mini split LG de 12,000 BTU" /></Campo>
      </div>
      <Campo rotulo="Qué le está pasando" error={errores.falla}><textarea name="falla" placeholder="Prende pero no enfría, gotea agua, hace ruido..." /></Campo>
      <div className="grid gap-2">
        <p className="text-sm font-extrabold text-[var(--tinta)]">Día de la visita</p>
        <Pildoras nombre="Día de la visita" opciones={DIAS.map(etiquetaDia)} actual={etiquetaDia(fecha)} alElegir={(v) => setFecha(DIAS.find((d) => etiquetaDia(d) === v)!)} />
      </div>
      <div className="grid gap-2">
        <p className="text-sm font-extrabold text-[var(--tinta)]">Franja, {fechaDe(fecha)}</p>
        <Pildoras nombre="Franja de la visita" opciones={FRANJAS} actual={franjaValida ?? ("" as Franja)} alElegir={setFranja} deshabilitada={(f) => !b.franjaLibre(fecha, f)} />
        {errores.franja && <span className="tc-error">{errores.franja}</span>}
      </div>
      <div className="grid gap-2">
        <p className="text-sm font-extrabold text-[var(--tinta)]">Cómo prefiere pagar</p>
        <Pildoras nombre="Forma de pago" opciones={METODOS} actual={metodo} alElegir={setMetodo} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--linea)] pt-5">
        <p className="text-sm">{servicio.fijo ? "Precio publicado" : "Diagnóstico"}: <b className="tc-precio">{q(servicio.desde)}</b></p>
        <button type="submit" className="tc-boton tc-boton-acento tc-boton-grande">Pedir visita</button>
      </div>
    </form>
  );
}

export default function Servicios({ b, alVerMiServicio }: { b: Controles; alVerMiServicio: () => void }) {
  const [servicioId, setServicioId] = useState(SERVICIOS[0].id);
  const pedir = (id: string) => {
    setServicioId(id);
    irA("pedir");
  };

  return (
    <main>
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="grid content-center gap-6 lg:col-span-7">
          <p className="tc-sobre">Servicio técnico a domicilio, Ciudad de Guatemala, Mixco y Villa Nueva</p>
          <h1 className="tc-h1">Aire que no enfría, lavadora parada: técnico en su casa hoy</h1>
          <p className="max-w-xl text-lg">Visitamos con herramienta y repuestos básicos. Usted ve el precio antes de aprobar y sigue la visita desde su celular.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => irA("pedir")} className="tc-boton tc-boton-acento tc-boton-grande">Pedir visita</button>
            <button type="button" onClick={() => irA("servicios")} className="tc-boton tc-boton-linea tc-boton-grande">Ver precios</button>
          </div>
        </div>
        <div className="lg:col-span-5"><AgendaProxima b={b} /></div>
      </section>

      <section id="servicios" className="tc-seccion bg-[var(--blanco)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="tc-h2 max-w-2xl">Precios publicados, sin sorpresas en la puerta</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICIOS.map(({ id, nombre, desde, fijo, incluye, Icono }) => (
              <li key={id} className="tc-tarjeta grid min-w-0 content-between gap-5 p-6">
                <div className="grid gap-3">
                  <span className="tc-icono"><Icono size={22} strokeWidth={1.5} aria-hidden /></span>
                  <h3 className="tc-h3">{nombre}</h3>
                  <p className="text-sm">{incluye}</p>
                </div>
                <div className="flex items-end justify-between gap-3">
                  <p><span className="block text-xs font-bold">{fijo ? "Precio" : "Diagnóstico"}</span><b className="tc-precio">{q(desde)}</b></p>
                  <button type="button" onClick={() => pedir(id)} className="tc-boton tc-boton-chico tc-boton-linea">Pedir este</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="como" className="tc-seccion mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="tc-h2 max-w-2xl">Así funciona la visita</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {PASOS.map(([titulo, texto], i) => (
            <li key={titulo} className="tc-tarjeta grid gap-2 p-6">
              <span className="tc-contador w-fit">{i + 1}</span>
              <h3 className="tc-h3">{titulo}</h3>
              <p className="text-sm">{texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="pedir" className="tc-seccion mx-auto grid max-w-3xl gap-6 px-4 pt-0 sm:px-6">
        <div>
          <p className="tc-sobre">Pedir visita</p>
          <h2 className="tc-h2 mt-1">Elija día y franja, le confirmamos por WhatsApp</h2>
        </div>
        <Formulario b={b} servicioId={servicioId} alElegirServicio={setServicioId} alVer={alVerMiServicio} />
      </section>
    </main>
  );
}
