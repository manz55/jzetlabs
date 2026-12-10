import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Modal } from "@/components/Modal";
import { Campo, Pildoras } from "./Comunes";
import { HORAS_APARTADO, HORAS_CITA, HORA_MS, METODOS, SEDES, anticipoDe, esTransferencia, hoyIso, momentoDe, q, sumarDias, fecha, momento, type Pieza, type SedeId } from "./datos";
import { CLIENTA, existencias, type Controles } from "./estado";

function Confirmacion({ titulo, detalle, codigo, alCerrar, alVerPerfil }: { titulo: string; detalle: string; codigo: string; alCerrar: () => void; alVerPerfil: () => void }) {
  return (
    <div className="grid gap-4 p-7 text-center">
      <span className="ms-palomita"><Check size={26} strokeWidth={1.5} aria-hidden /></span>
      <h2 className="ms-h3">{titulo}</h2>
      <p>{detalle}</p>
      <p className="ms-codigo">{codigo}</p>
      <button type="button" onClick={alVerPerfil} className="ms-boton">Ver en Mi Perfil</button>
      <button type="button" onClick={alCerrar} className="ms-boton ms-boton-linea">Seguir viendo la colección</button>
    </div>
  );
}

function FormularioApartado({ pieza, b, alCerrar, alVerPerfil }: { pieza: Pieza; b: Controles; alCerrar: () => void; alVerPerfil: () => void }) {
  const [nombre, setNombre] = useState(CLIENTA.nombre);
  const [whatsapp, setWhatsapp] = useState(CLIENTA.whatsapp);
  const [metodo, setMetodo] = useState<(typeof METODOS)[number]>(METODOS[0]);
  const [hecho, setHecho] = useState<{ codigo: string; vence: number } | null>(null);
  const anticipo = anticipoDe(pieza.precio);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const codigo = b.apartar({ piezaCodigo: pieza.codigo, clienta: nombre.trim(), whatsapp: whatsapp.trim(), metodo, anticipo, canal: "En línea" });
    setHecho({ codigo, vence: Date.now() + HORAS_APARTADO * HORA_MS });
  };

  if (hecho)
    return (
      <Confirmacion
        titulo="La pieza quedó apartada"
        detalle={`${pieza.nombre} le espera hasta las ${momentoDe(hecho.vence)}. ${esTransferencia(metodo) ? "Confirmaremos su transferencia en horario de tienda." : `Anticipo de ${q(anticipo)} recibido.`}`}
        codigo={hecho.codigo}
        alCerrar={alCerrar}
        alVerPerfil={alVerPerfil}
      />
    );

  return (
    <form onSubmit={enviar} className="grid gap-5 p-6 sm:p-7">
      <div className="flex gap-4 pr-10">
        <img src={pieza.foto} alt="" className="h-28 w-22 shrink-0 rounded-2xl object-cover" style={{ objectPosition: pieza.encuadre }} />
        <div className="min-w-0">
          <h2 className="ms-h3">Apartar por 48 horas</h2>
          <p className="mt-1">{pieza.nombre}, talla {pieza.talla}</p>
        </div>
      </div>
      <dl className="ms-cuentas">
        <div><dt>Precio de la pieza</dt><dd>{q(pieza.precio)}</dd></div>
        <div><dt>Anticipo del 30% hoy</dt><dd>{q(anticipo)}</dd></div>
        <div><dt>Saldo para liquidar</dt><dd>{q(pieza.precio - anticipo)}</dd></div>
      </dl>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Nombre completo"><input required value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" /></Campo>
        <Campo rotulo="WhatsApp"><input required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} inputMode="tel" pattern="[0-9 +\-]{8,}" /></Campo>
      </div>
      <div className="grid gap-2">
        <p className="ms-rotulo">Forma de pago del anticipo</p>
        <Pildoras nombre="Forma de pago del anticipo" opciones={METODOS} actual={metodo} alElegir={setMetodo} />
      </div>
      <p className="text-sm">Si el saldo no se liquida en 48 horas, la pieza regresa a vitrina y el anticipo queda como saldo en la boutique por 60 días.</p>
      <button type="submit" className="ms-boton ms-boton-grande" disabled={existencias(b, pieza).disponibles === 0}>Apartar con {q(anticipo)}</button>
    </form>
  );
}

function FormularioCita({ inicial, b, alCerrar, alVerPerfil }: { inicial: string[]; b: Controles; alCerrar: () => void; alVerPerfil: () => void }) {
  const [elegidas, setElegidas] = useState(inicial);
  const [sede, setSede] = useState<SedeId>("cayala");
  const [dia, setDia] = useState(() => sumarDias(hoyIso(), 1));
  const [hora, setHora] = useState("");
  const [nombre, setNombre] = useState(CLIENTA.nombre);
  const [whatsapp, setWhatsapp] = useState(CLIENTA.whatsapp);
  const [nota, setNota] = useState("");
  const [codigo, setCodigo] = useState("");

  const ocupada = (h: string) => b.citas.some((c) => c.sede === sede && c.fecha === dia && c.hora === h && c.estado !== "Cancelada");
  const horaValida = hora && !ocupada(hora) ? hora : "";
  const alternar = (c: string) => setElegidas((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!horaValida) return;
    setCodigo(b.agendar({ clienta: nombre.trim(), whatsapp: whatsapp.trim(), sede, fecha: dia, hora: horaValida, piezas: elegidas, nota: nota.trim() }));
  };

  if (codigo)
    return (
      <Confirmacion titulo="Su cita quedó solicitada" detalle={`${momento(horaValida, dia)} en ${SEDES.find((s) => s.id === sede)!.nombre}. Su estilista la confirma por WhatsApp.`} codigo={codigo} alCerrar={alCerrar} alVerPerfil={alVerPerfil} />
    );

  return (
    <form onSubmit={enviar} className="grid gap-5 p-6 sm:p-7">
      <div className="pr-10">
        <h2 className="ms-h3">Prueba privada en showroom</h2>
        <p className="mt-1">Una hora con su estilista y las piezas ya listas en el probador.</p>
      </div>
      <div className="grid gap-2">
        <p className="ms-rotulo">Piezas para probarse ({elegidas.length})</p>
        <div className="ms-selector">
          {b.piezas.filter((p) => !p.oculta && existencias(b, p).estado === "Disponible").map((p) => (
            <button key={p.codigo} type="button" aria-pressed={elegidas.includes(p.codigo)} onClick={() => alternar(p.codigo)}>
              <img src={p.foto} alt="" style={{ objectPosition: p.encuadre }} />
              <span>{p.nombre}</span>
              {elegidas.includes(p.codigo) && <Check size={16} aria-hidden />}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-2">
        <p className="ms-rotulo">Showroom</p>
        <Pildoras nombre="Showroom" opciones={SEDES.map((s) => s.id)} actual={sede} alElegir={setSede} rotulo={(id) => SEDES.find((s) => s.id === id)!.nombre} />
      </div>
      <Campo rotulo={`Fecha, ${fecha(dia)}`}><input type="date" required value={dia} min={hoyIso()} max={sumarDias(hoyIso(), 45)} onChange={(e) => e.target.value && setDia(e.target.value)} /></Campo>
      <div className="grid gap-2">
        <p className="ms-rotulo">Hora</p>
        <Pildoras nombre="Hora" opciones={HORAS_CITA} actual={horaValida} alElegir={setHora} bloqueada={ocupada} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo rotulo="Nombre completo"><input required value={nombre} onChange={(e) => setNombre(e.target.value)} /></Campo>
        <Campo rotulo="WhatsApp"><input required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} inputMode="tel" pattern="[0-9 +\-]{8,}" /></Campo>
      </div>
      <Campo rotulo="Ocasión o detalle para su estilista"><textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} /></Campo>
      <button type="submit" className="ms-boton ms-boton-grande" disabled={!horaValida}>{horaValida ? "Solicitar cita" : "Elija una hora"}</button>
    </form>
  );
}

export type Dialogo = { tipo: "apartar"; pieza: Pieza } | { tipo: "cita"; piezas: string[] };

export default function Dialogos({ dialogo, b, alCerrar, alVerPerfil }: { dialogo: Dialogo | null; b: Controles; alCerrar: () => void; alVerPerfil: (d: Dialogo) => void }) {
  return (
    <Modal abierto={dialogo !== null} alCerrar={alCerrar} titulo={dialogo?.tipo === "cita" ? "Agendar prueba en showroom" : "Apartar pieza"}>
      {dialogo?.tipo === "apartar" && <FormularioApartado key={dialogo.pieza.codigo} pieza={dialogo.pieza} b={b} alCerrar={alCerrar} alVerPerfil={() => alVerPerfil(dialogo)} />}
      {dialogo?.tipo === "cita" && <FormularioCita inicial={dialogo.piezas} b={b} alCerrar={alCerrar} alVerPerfil={() => alVerPerfil(dialogo)} />}
    </Modal>
  );
}
