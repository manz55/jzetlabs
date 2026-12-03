import { useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  ACABADOS,
  PIELES,
  PRODUCTOS,
  SUBTONOS,
  cifra,
  fecha,
  hoyIso,
  momento,
  producto,
  quetzales,
  tonoDe,
  type Producto,
  type Subtono,
} from "./datos";
import { META_PUNTOS, SOFIA, detalleSolicitud, historial, resumenSolicitud, type Controles, type Ficha } from "./estado";
import type { Interes } from "./Solicitar";
import type { Vista } from "./CosmeticosDemo";

const sinTildes = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

const tonoSugerido = (p: Producto, f: Ficha) => p.tonos.find((t) => t.id === f.tonoId) ?? p.tonos.find((t) => t.subtono === f.subtono) ?? p.tonos[0];

export default function Perfil({ ambar, alIr, alSolicitar }: { ambar: Controles; alIr: (v: Vista) => void; alSolicitar: (i: Interes) => void }) {
  const [copiado, setCopiado] = useState("");
  const { ficha } = ambar;
  const base = producto("base");
  const mias = ambar.solicitudes.filter((s) => s.whatsapp.replace(/\D/g, "") === SOFIA.whatsapp.replace(/\D/g, ""));
  const alergias = sinTildes(ficha.alergias);
  const recomendados = PRODUCTOS.filter((p) => p.pieles.includes(ficha.piel)).map((p) => ({
    p,
    tono: tonoSugerido(p, ficha),
    alerta: p.activos.filter((a) => alergias.includes(sinTildes(a))),
    acabado: p.acabados.includes(ficha.acabado),
  }));
  recomendados.sort((a, b) => Number(a.alerta.length > 0) - Number(b.alerta.length > 0) || Number(b.acabado) - Number(a.acabado));

  const cambiarSubtono = (subtono: Subtono) => {
    const posicion = Number(ficha.tonoId.slice(1));
    ambar.guardarFicha({ subtono, tonoId: base.tonos.filter((t) => t.subtono === subtono)[posicion - 1].id });
  };

  const copiar = async (codigo: string) => {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(codigo);
    } catch {
      setCopiado("");
    }
  };

  return (
    <main className="mx-auto min-h-[80vh] max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="grid min-w-0 gap-6 xl:col-span-5">
          <section className="am-membresia">
            <p className="text-[0.86rem] font-bold">Miembro {SOFIA.nivel}</p>
            <h1 className="am-h2 mt-6">{SOFIA.nombre}</h1>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
              <p>
                <b className="block text-[2.2rem] font-extrabold leading-none text-[#1C1917]">{cifra(SOFIA.puntos)}</b>
                <span className="text-[0.86rem]">puntos acumulados</span>
              </p>
              <p className="text-[0.86rem]">Te faltan {cifra(META_PUNTOS - SOFIA.puntos)} para Ámbar Platino</p>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70">
              <div className="h-full rounded-full bg-[#1C1917]" style={{ width: `${(SOFIA.puntos / META_PUNTOS) * 100}%` }} />
            </div>
          </section>

          <section className="am-tarjeta p-5 sm:p-6">
            <h2 className="am-h3">Mi ficha de piel y preferencias</h2>
            <p className="mt-1 text-[0.86rem]">Se guarda al instante y el estudio la ve cuando atiende tus solicitudes.</p>
            <Grupo titulo="Subtono" opciones={SUBTONOS} actual={ficha.subtono} alElegir={cambiarSubtono} />
            <p className="am-rotulo mt-5">Mi tono exacto</p>
            <div className="mt-2 flex flex-wrap items-center gap-3" role="group" aria-label="Tono exacto">
              {base.tonos
                .filter((t) => t.subtono === ficha.subtono)
                .map((t) => (
                  <button key={t.id} type="button" aria-label={t.nombre} aria-pressed={t.id === ficha.tonoId} onClick={() => ambar.guardarFicha({ tonoId: t.id })} className="am-swatch am-swatch-grande" style={{ backgroundColor: t.hex }} />
                ))}
              <b className="text-[0.92rem] text-[#1C1917]">{tonoDe("base", ficha.tonoId).nombre}</b>
            </div>
            <Grupo titulo="Tipo de piel" opciones={PIELES} actual={ficha.piel} alElegir={(piel) => ambar.guardarFicha({ piel })} />
            <Grupo titulo="Acabado favorito" opciones={ACABADOS} actual={ficha.acabado} alElegir={(acabado) => ambar.guardarFicha({ acabado })} />
            <label className="am-campo mt-5">
              Alergias y notas
              <textarea rows={3} value={ficha.alergias} onChange={(e) => ambar.guardarFicha({ alergias: e.target.value })} placeholder="Por ejemplo: niacinamida, aloe vera, fragancias" />
            </label>
          </section>
        </div>

        <div className="grid min-w-0 gap-6 xl:col-span-7">
          <section className="am-tarjeta p-5 sm:p-6">
            <h2 className="am-h3">Mis beneficios</h2>
            {ambar.vigentes.length ? (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {ambar.vigentes.map((c) => {
                  const activo = ambar.activados.includes(c.codigo);
                  return (
                    <li key={c.id} className="am-cupon">
                      <div className="p-4">
                        <h3 className="font-bold leading-snug !text-[1.25rem]">{c.titulo}</h3>
                        <p className="mt-1 text-[0.86rem]">{c.detalle}</p>
                        <p className="mt-2 text-[0.78rem]">Vence el {fecha(c.vence)}</p>
                      </div>
                      <div className="am-cupon-talon">
                        <button type="button" onClick={() => copiar(c.codigo)} className="flex min-w-0 items-center gap-2 text-[0.86rem] font-extrabold text-[#1C1917]" aria-label={`Copiar código ${c.codigo}`}>
                          <span className="truncate">{c.codigo}</span>
                          {copiado === c.codigo ? <Check size={15} aria-hidden /> : <Copy size={15} strokeWidth={1.5} aria-hidden />}
                        </button>
                        <button type="button" aria-pressed={activo} onClick={() => ambar.alternarCupon(c.codigo)} className={`am-boton am-boton-chico ${activo ? "" : "am-boton-linea"}`}>
                          {activo ? "Activado" : "Activar"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3">Por ahora no hay beneficios abiertos. Aquí aparecen apenas el estudio los publique.</p>
            )}
            <p role="status" className="mt-3 min-h-5 text-[0.82rem] font-semibold">{copiado && `Copiaste ${copiado}`}</p>
          </section>

          <section className="am-tarjeta p-5 sm:p-6">
            <h2 className="am-h3">Va con tu piel</h2>
            <p className="mt-1 text-[0.86rem]">
              Según tu ficha: piel {ficha.piel.toLowerCase()}, subtono {ficha.subtono.toLowerCase()}, acabado {ficha.acabado.toLowerCase()}.
            </p>
            <ul className="mt-3 divide-y divide-[#EDE7DF]">
              {recomendados.map(({ p, tono, alerta, acabado }) => (
                <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
                  <img src={p.foto} alt="" className="size-16 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1 basis-44">
                    <p className="font-bold text-[#1C1917]">{p.nombre}</p>
                    <p className="flex items-center gap-2 text-[0.86rem]">
                      <span className="size-3.5 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: tono.hex }} /> {tono.nombre}
                    </p>
                    <p className={`am-stock ${alerta.length ? "am-stock-bajo" : ""}`}>
                      {alerta.length ? `Revisa con nosotras: contiene ${alerta.join(", ")}` : acabado ? "Coincide con tu acabado favorito" : p.acabado}
                    </p>
                  </div>
                  <button type="button" onClick={() => alSolicitar({ tipo: "apartado", productoId: p.id, tonoId: tono.id })} className="am-boton am-boton-chico am-boton-linea">
                    {alerta.length ? "Pedir asesoría" : "Apartar tono"}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="am-tarjeta p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="am-h3">Mis solicitudes</h2>
              <button type="button" onClick={() => alIr("marca")} className="am-boton am-boton-chico am-boton-linea">
                Nueva solicitud
              </button>
            </div>
            <ul className="mt-2 divide-y divide-[#EDE7DF]">
              {mias.map((s) => (
                <li key={s.codigo} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="font-bold text-[#1C1917]">{resumenSolicitud(s)}</p>
                    <p className="text-[0.84rem]">
                      {s.codigo}. {detalleSolicitud(s)}
                      {s.cupon && `. Cupón ${s.cupon}`}
                    </p>
                  </div>
                  <span className={`am-estado ${s.estado === "Por confirmar" ? "am-estado-nuevo" : "am-estado-listo"}`}>{s.estado}</span>
                </li>
              ))}
              {!mias.length && <li className="py-5">Todavía no tienes solicitudes abiertas.</li>}
            </ul>
          </section>

          <section className="am-tarjeta p-5 sm:p-6">
            <h2 className="am-h3">Visitas y tonos anteriores</h2>
            <ul className="mt-2 divide-y divide-[#EDE7DF]">
              {historial(hoyIso()).map((h) => (
                <li key={h.titulo} className="flex flex-wrap justify-between gap-2 py-4">
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="font-bold text-[#1C1917]">{h.titulo}</p>
                    <p className="text-[0.84rem]">{momento(h.hora, h.fecha)}. {h.detalle}</p>
                  </div>
                  <p className="font-extrabold text-[#1C1917]">{quetzales(h.monto)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}

function Grupo<T extends string>({ titulo, opciones, actual, alElegir }: { titulo: string; opciones: readonly T[]; actual: T; alElegir: (v: T) => void }) {
  return (
    <>
      <p className="am-rotulo mt-5">{titulo}</p>
      <div className="am-pildoras mt-2" role="group" aria-label={titulo}>
        {opciones.map((o) => (
          <button key={o} type="button" aria-pressed={actual === o} onClick={() => alElegir(o)}>
            {o}
          </button>
        ))}
      </div>
    </>
  );
}
