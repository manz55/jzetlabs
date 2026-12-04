import { useState, type FormEvent } from "react";
import { CalendarCheck, Check, Copy } from "lucide-react";
import Calendario from "./Calendario";
import { ESTADOS, HOY, NOMBRE_ESTADO, OCUPADAS, fechaCorta, fechaLarga, mesInicial, quetzales, saldo, type EstadoFecha, type Jardin } from "./datos";

type Props = {
  jardin: Jardin;
  publicacion: string;
  copia: { texto: string; fallo: boolean };
  alCopiar: () => void;
  bloqueando: boolean;
  alBloquear: (abierto: boolean) => void;
};

export default function Agenda({ jardin, publicacion, copia, alCopiar, bloqueando, alBloquear }: Props) {
  const [mes, setMes] = useState(() => mesInicial([HOY]));
  const [fecha, setFecha] = useState("");
  const [aviso, setAviso] = useState("");
  const vigente = copia.texto === publicacion;
  const copiada = vigente && !copia.fallo;
  const evento = fecha ? jardin.eventoDe(fecha) : undefined;
  const ocupadas = jardin.con(...OCUPADAS);

  const elegir = (f: string) => {
    setFecha(f);
    setMes(mesInicial([f]));
  };

  function bloquear(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const dia = String(datos.get("dia"));
    if (jardin.eventoDe(dia)) {
      setAviso("Esa fecha ya tiene un evento registrado.");
      return;
    }
    jardin.marcar(dia, datos.get("estado") as EstadoFecha);
    jardin.anotar(dia, String(datos.get("nota")).trim());
    setAviso("");
    elegir(dia);
    alBloquear(false);
  }

  return (
    <>
      {bloqueando && (
        <form className="tl-caja tl-bloqueo" onSubmit={bloquear}>
          <label className="tl-campo"><span>Fecha</span><input type="date" name="dia" min={HOY} defaultValue={fecha} required /></label>
          <label className="tl-campo"><span>Estado</span><select name="estado" defaultValue="reservada">{OCUPADAS.map((e) => <option key={e} value={e}>{NOMBRE_ESTADO[e]}</option>)}</select></label>
          <label className="tl-campo"><span>Nota (opcional)</span><input name="nota" placeholder="Boda familia López" /></label>
          <div className="tl-acciones">
            <button className="tl-boton" type="submit">Bloquear fecha</button>
            <button className="tl-boton tl-boton-borde" type="button" onClick={() => { setAviso(""); alBloquear(false); }}>Cancelar</button>
          </div>
          {aviso && <p className="tl-direccion" role="alert">{aviso}</p>}
        </form>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <section className="tl-caja min-w-0 xl:col-span-7">
          <h2><CalendarCheck size={20} strokeWidth={1.5} /> Control del calendario</h2>
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
            <Calendario mes={mes} alCambiarMes={setMes} estadoDe={jardin.estadoDe} elegida={fecha} alElegir={setFecha} />
            <div className="min-w-0">
              {!fecha && <p className="tl-direccion">Toque un día para cambiar su estado. El cambio se ve al instante en la página.</p>}
              {fecha && <h3>{fechaLarga(fecha)}</h3>}
              {fecha && evento && (
                <p className="tl-direccion">{evento.tipo} de {evento.cliente}. Fecha {NOMBRE_ESTADO[jardin.estadoDe(fecha)].toLowerCase()}, saldo {quetzales(saldo(evento))}.</p>
              )}
              {fecha && !evento && (
                <>
                  <div className="tl-opciones tl-estados" role="group" aria-label="Estado de la fecha">
                    {ESTADOS.map((e) => (
                      <button key={e} type="button" data-estado={e} aria-pressed={jardin.estadoDe(fecha) === e} onClick={() => jardin.marcar(fecha, e)}>{NOMBRE_ESTADO[e]}</button>
                    ))}
                  </div>
                  <label className="tl-campo">
                    <span>Nota de la fecha (opcional)</span>
                    <input value={jardin.notas[fecha] ?? ""} onChange={(e) => jardin.anotar(fecha, e.target.value)} placeholder="Quién y qué celebra" />
                  </label>
                </>
              )}
              <ul className="tl-agenda">
                {ocupadas.slice(0, 6).map((f) => {
                  const e = jardin.eventoDe(f);
                  const detalle = e ? `${e.tipo} de ${e.cliente}` : jardin.notas[f];
                  return (
                    <li key={f}>
                      <button type="button" onClick={() => elegir(f)}>
                        <b>{fechaCorta(f)}</b>
                        <span>{NOMBRE_ESTADO[jardin.estadoDe(f)]}{detalle ? `, ${detalle}` : ""}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        <section className="tl-caja min-w-0 xl:col-span-5">
          <h2><Copy size={20} strokeWidth={1.5} /> Lista para Facebook</h2>
          <pre>{publicacion}</pre>
          <button type="button" className="tl-boton" onClick={alCopiar}>
            {copiada ? <Check size={17} /> : <Copy size={17} strokeWidth={1.5} />}
            Copiar lista para Facebook
          </button>
          <p className="tl-ayuda" role="status">
            {copiada ? "Lista copiada. Ya puede pegarla en su publicación." : vigente && copia.fallo ? "No se pudo copiar. Seleccione el texto y cópielo a mano." : "Se actualiza sola con las fechas que siguen libres."}
          </p>
        </section>
      </div>
    </>
  );
}
