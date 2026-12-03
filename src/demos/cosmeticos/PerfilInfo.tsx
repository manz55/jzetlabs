import { ACABADOS, ESPECIALISTAS, FRANJAS, PIELES, PRODUCTOS, SUBTONOS, producto, tonoDe, type Producto, type Subtono } from "./datos";
import { Muestra, Pildoras } from "./Comunes";
import type { Controles, Datos, Ficha } from "./estado";
import type { Interes } from "./Solicitar";

const CONTACTOS: Datos["contacto"][] = ["WhatsApp", "Llamada", "Correo"];

const sinTildes = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

const tonoSugerido = (p: Producto, f: Ficha) => p.tonos.find((t) => t.id === f.tonoId) ?? p.tonos.find((t) => t.subtono === f.subtono) ?? p.tonos[0];

export default function PerfilInfo({ ambar, alSolicitar }: { ambar: Controles; alSolicitar: (i: Interes) => void }) {
  const { datos, ficha, guardarDatos, guardarFicha } = ambar;
  const base = producto("base");
  const alergias = sinTildes(ficha.alergias);
  const recomendados = PRODUCTOS.filter((p) => p.pieles.includes(ficha.piel))
    .map((p) => ({ p, tono: tonoSugerido(p, ficha), alerta: p.activos.filter((a) => alergias.includes(sinTildes(a))), acabado: p.acabados.includes(ficha.acabado) }))
    .sort((a, b) => Number(a.alerta.length > 0) - Number(b.alerta.length > 0) || Number(b.acabado) - Number(a.acabado));

  const cambiarSubtono = (subtono: Subtono) => {
    const posicion = base.tonos.filter((t) => t.subtono === ficha.subtono).findIndex((t) => t.id === ficha.tonoId);
    guardarFicha({ subtono, tonoId: base.tonos.filter((t) => t.subtono === subtono)[Math.max(0, posicion)].id });
  };

  const campo = (clave: "nombre" | "whatsapp" | "correo" | "zona" | "cumple", etiqueta: string, tipo = "text") => (
    <label className="am-campo">
      {etiqueta}
      <input type={tipo} value={datos[clave]} onChange={(e) => guardarDatos({ [clave]: e.target.value })} />
    </label>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
      <div className="grid min-w-0 gap-6">
        <section className="am-tarjeta grid gap-4 p-6">
          <h2 className="am-h3">Datos personales</h2>
          {campo("nombre", "Nombre completo")}
          {campo("whatsapp", "WhatsApp", "tel")}
          {campo("correo", "Correo", "email")}
          {campo("zona", "Zona o municipio")}
          {campo("cumple", "Fecha de nacimiento", "date")}
        </section>
        <section className="am-tarjeta grid gap-5 p-6">
          <h2 className="am-h3">Preferencias de salón</h2>
          <Grupo titulo="Especialista preferida">
            <Pildoras nombre="Especialista preferida" opciones={ESPECIALISTAS} actual={datos.especialista} alElegir={(especialista) => guardarDatos({ especialista })} />
          </Grupo>
          <Grupo titulo="Horario preferido">
            <Pildoras nombre="Horario preferido" opciones={FRANJAS} actual={datos.horario} alElegir={(horario) => guardarDatos({ horario })} />
          </Grupo>
          <Grupo titulo="Cómo te contactamos">
            <Pildoras nombre="Contacto" opciones={CONTACTOS} actual={datos.contacto} alElegir={(contacto) => guardarDatos({ contacto })} />
          </Grupo>
          <label className="am-campo">
            Algo que debamos saber
            <textarea rows={2} value={datos.notaSalon} onChange={(e) => guardarDatos({ notaSalon: e.target.value })} />
          </label>
        </section>
        <p className="text-[0.82rem] font-semibold">Los cambios se guardan al instante.</p>
      </div>

      <div className="grid min-w-0 gap-6">
        <section className="am-tarjeta grid gap-5 p-6">
          <h2 className="am-h3">Ficha de piel</h2>
          <div className="flex items-center gap-4 rounded-2xl bg-[#FAF8F5] p-4">
            <span className="size-14 shrink-0 rounded-full ring-4 ring-white" style={{ background: tonoDe("base", ficha.tonoId).hex }} />
            <p className="min-w-0">
              <span className="block text-[0.8rem] font-bold">Tono base guardado</span>
              <b className="text-[1.1rem] text-[#1C1917]">{tonoDe("base", ficha.tonoId).nombre}</b>
            </p>
          </div>
          <Grupo titulo="Subtono">
            <Pildoras nombre="Subtono" opciones={SUBTONOS} actual={ficha.subtono} alElegir={cambiarSubtono} />
          </Grupo>
          <Grupo titulo="Mi tono exacto">
            <div className="flex flex-wrap gap-3" role="group" aria-label="Tono exacto">
              {base.tonos
                .filter((t) => t.subtono === ficha.subtono)
                .map((t) => (
                  <button key={t.id} type="button" title={t.nombre} aria-label={t.nombre} aria-pressed={t.id === ficha.tonoId} onClick={() => guardarFicha({ tonoId: t.id })} className="am-swatch am-swatch-grande" style={{ backgroundColor: t.hex }} />
                ))}
            </div>
          </Grupo>
          <Grupo titulo="Tipo de piel">
            <Pildoras nombre="Tipo de piel" opciones={PIELES} actual={ficha.piel} alElegir={(piel) => guardarFicha({ piel })} />
          </Grupo>
          <Grupo titulo="Acabado favorito">
            <Pildoras nombre="Acabado" opciones={ACABADOS} actual={ficha.acabado} alElegir={(acabado) => guardarFicha({ acabado })} />
          </Grupo>
          <label className="am-campo">
            Alergias
            <textarea rows={2} value={ficha.alergias} onChange={(e) => guardarFicha({ alergias: e.target.value })} placeholder="Por ejemplo: niacinamida, aloe vera, fragancias" />
          </label>
        </section>
        <section className="am-tarjeta p-6">
          <h2 className="am-h3">Recomendado para ti</h2>
          <ul className="mt-2 divide-y divide-[#EDE7DF]">
            {recomendados.map(({ p, tono, alerta, acabado }) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0 flex-1 basis-40">
                  <p className="font-bold text-[#1C1917]">{p.nombre}</p>
                  <p className="flex items-center gap-2 text-[0.84rem]">
                    <Muestra color={tono.hex} /> {tono.nombre}
                  </p>
                  <p className={`am-stock ${alerta.length ? "am-stock-bajo" : ""}`}>
                    {alerta.length ? `Revisa con nosotras: contiene ${alerta.join(", ")}` : acabado ? "Coincide con tu acabado" : p.acabado}
                  </p>
                </div>
                <button type="button" onClick={() => alSolicitar({ tipo: "apartado", productoId: p.id, tonoId: tono.id })} className="am-boton am-boton-chico am-boton-linea">
                  {alerta.length ? "Pedir asesoría" : "Apartar tono"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="am-rotulo mb-2">{titulo}</p>
      {children}
    </div>
  );
}
