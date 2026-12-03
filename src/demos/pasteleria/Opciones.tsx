import { aFecha, BIZCOCHOS, ACABADOS, RELLENOS, TAMANOS, HORAS, diaSemana, masDias, mesCorto, por, qz, type Diseno, type Maison, type Opcion } from "./datos";

function Grupo({ titulo, opciones, actual, alElegir }: { titulo: string; opciones: Opcion[]; actual: string; alElegir: (id: string) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="rotulo">{titulo}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {opciones.map((o) => (
          <button key={o.id} type="button" aria-pressed={actual === o.id} onClick={() => alElegir(o.id)} className="pildora">
            <span aria-hidden className="size-3 shrink-0 rounded-full border border-black/15" style={{ background: o.color }} />
            {o.nombre}
            {o.extra > 0 && <span className="pildora-extra">+{qz(o.extra)}</span>}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Opciones({ maison, diseno, alCambiar }: { maison: Maison; diseno: Diseno; alCambiar: (cambios: Partial<Diseno>) => void }) {
  const escalados = (lista: Opcion[]) => lista.map((o) => ({ ...o, extra: Math.round((o.extra * por(TAMANOS, diseno.tamano).factor) / 5) * 5 }));
  const minimo = por(TAMANOS, diseno.tamano).dias;
  const fechas = Array.from({ length: 12 }, (_, i) => masDias(i + minimo));

  return (
    <div className="grid min-w-0 gap-5">
      <fieldset>
        <legend className="rotulo">Tamaño</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TAMANOS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={diseno.tamano === t.id}
              onClick={() => alCambiar({ tamano: t.id, ...(diseno.fecha && diseno.fecha < masDias(t.dias) ? { fecha: "", hora: "" } : {}) })}
              className="pildora pildora-alta"
            >
              <b>{t.personas} personas</b>
              <span className="pildora-extra">{qz(t.precio)}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <Grupo titulo="Bizcocho" opciones={escalados(BIZCOCHOS)} actual={diseno.bizcocho} alElegir={(bizcocho) => alCambiar({ bizcocho })} />
      <Grupo titulo="Relleno" opciones={escalados(RELLENOS)} actual={diseno.relleno} alElegir={(relleno) => alCambiar({ relleno })} />
      <Grupo titulo="Acabado" opciones={escalados(ACABADOS)} actual={diseno.acabado} alElegir={(acabado) => alCambiar({ acabado })} />

      <label className="block">
        <span className="rotulo">Dedicatoria en el pastel</span>
        <input value={diseno.dedicatoria} maxLength={32} onChange={(e) => alCambiar({ dedicatoria: e.target.value })} placeholder="Feliz cumpleaños, Sofía" className="campo mt-2" />
      </label>

      <fieldset className="min-w-0">
        <legend className="rotulo">Fecha y hora de entrega</legend>
        <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {fechas.map((f) => {
            const dia = maison.ocupacion(f);
            return (
              <button key={f} type="button" disabled={!dia.disponible} aria-pressed={diseno.fecha === f} onClick={() => alCambiar({ fecha: f })} className="pildora pildora-fecha">
                <span>{diaSemana(f)}</span>
                <b>{aFecha(f).getDate()}</b>
                <span>{dia.disponible ? mesCorto(f) : "Lleno"}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {HORAS.map((h) => (
            <button key={h} type="button" aria-pressed={diseno.hora === h} onClick={() => alCambiar({ hora: h })} className="pildora">
              {h}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
