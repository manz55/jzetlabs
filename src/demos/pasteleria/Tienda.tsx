import { useState } from "react";
import { Check } from "lucide-react";
import { Modal } from "@/components/Modal";
import { ACABADOS, BIZCOCHOS, CLIENTA, FOTOS, HORAS, PAGOS, RELLENOS, TAMANOS, VITRINA, cuando, foto, por, qz, totales, type Diseno, type Maison, type Pedido } from "./datos";
import { Opciones } from "./Opciones";
import { irASeccion } from "./PasteleriaDemo";

type Props = {
  maison: Maison;
  diseno: Diseno;
  alDisenar: (d: Diseno) => void;
  porApartar: string | null;
  alApartar: (id: string | null) => void;
  alVerPerfil: () => void;
};

export function Tienda({ maison, diseno, alDisenar, porApartar, alApartar, alVerPerfil }: Props) {
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 md:grid-cols-2 md:py-12">
        <div>
          <h1 className="titular text-[2.8rem] font-semibold leading-[1.02] sm:text-[3.8rem] lg:text-[4.4rem]">Pasteles de autor, horneados el mismo día</h1>
          <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed text-[#6B554C]">
            Mantequilla de verdad, cacao de Alta Verapaz y café de Antigua. Pase por la vitrina de hoy o diseñe el suyo y apártelo con la mitad.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => irASeccion("disenar")} className="boton boton-frambuesa">
              Diseñar pastel por encargo
            </button>
            <button type="button" onClick={() => irASeccion("vitrina")} className="boton boton-borde">
              Ver vitrina de hoy
            </button>
          </div>
          <p className="mt-6 text-[0.84rem] font-medium text-[#7A655C]">14 calle 7-12, zona 14. Abierto todos los días, de 9:00 a 19:00.</p>
        </div>
        <img src={foto(FOTOS.portada, 1000, 750)} alt="Pastel artesanal de dos pisos decorado con flores frescas" className="aspect-[4/3] w-full rounded-[1.75rem] bg-[#F2ECE4] object-cover" />
      </section>

      <Vitrina maison={maison} porApartar={porApartar} alApartar={alApartar} alVerPerfil={alVerPerfil} />
      <Disenador maison={maison} diseno={diseno} alDisenar={alDisenar} alVerPerfil={alVerPerfil} />
    </>
  );
}

function Vitrina({ maison, porApartar, alApartar, alVerPerfil }: Pick<Props, "maison" | "porApartar" | "alApartar" | "alVerPerfil">) {
  const [hora, setHora] = useState("16:30");
  const [apartado, setApartado] = useState<Pedido | null>(null);
  const elegido = VITRINA.find((p) => p.id === porApartar);
  const cerrar = () => {
    alApartar(null);
    setApartado(null);
  };

  return (
    <section id="vitrina" className="scroll-mt-36 border-y border-[#EADFD3] bg-white xl:scroll-mt-24">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="titular text-[2.4rem] font-semibold leading-none">Vitrina de hoy</h2>
          <p className="text-[0.9rem] text-[#6B554C]">Lo aparta aquí y lo recoge esta misma tarde.</p>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {VITRINA.map((p) => {
            const quedan = maison.stock[p.id] ?? 0;
            return (
              <article key={p.id} className="tarjeta flex flex-col overflow-hidden">
                <div className="relative">
                  <img src={foto(p.foto)} alt={p.nombre} loading="lazy" className={`aspect-[4/3] w-full bg-[#F2ECE4] object-cover ${quedan ? "" : "grayscale"}`} />
                  <span className={`etiqueta-existencia ${quedan <= 3 ? "text-[#A63A3A]" : ""}`} aria-live="polite">
                    {quedan === 0 ? "Agotado por hoy" : quedan === 1 ? "Queda 1" : `Quedan ${quedan}`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="titular text-[1.45rem] font-semibold leading-tight">{p.nombre}</h3>
                  <p className="mt-1 text-[0.84rem] text-[#7A655C]">{p.nota}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <span className="text-[1.3rem] font-extrabold">{qz(p.precio)}</span>
                    <button type="button" disabled={!quedan} onClick={() => alApartar(p.id)} className="boton boton-cacao boton-chico">
                      Pedir para hoy
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <Modal abierto={!!elegido} alCerrar={cerrar} titulo="Pedir para hoy" ancho="sm:w-[min(26rem,92vw)]">
        {elegido && (
          <div className="sucree p-6 text-[#261815]">
            {apartado ? (
              <>
                <span className="grid size-11 place-items-center rounded-full bg-[#3F6B4A] text-white">
                  <Check size={22} aria-hidden />
                </span>
                <h3 className="titular mt-3 text-[1.8rem] font-semibold leading-tight">Apartado para hoy</h3>
                <p className="mt-2 text-[0.94rem] text-[#6B554C]">
                  Pedido {apartado.folio}: {apartado.nombre}. Recoger {cuando(apartado.fecha, apartado.hora)}. Paga {qz(apartado.total)} en mostrador.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    cerrar();
                    alVerPerfil();
                  }}
                  className="boton boton-cacao mt-5 w-full"
                >
                  Ver en Mi Perfil
                </button>
              </>
            ) : (
              <>
                <h3 className="titular pr-10 text-[1.7rem] font-semibold leading-tight">{elegido.nombre}</h3>
                <p className="mt-1 text-[0.86rem] text-[#7A655C]">
                  {elegido.nota}, {qz(elegido.precio)}
                </p>
                <p className="rotulo mt-5">Hora para recoger</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {HORAS.map((h) => (
                    <button key={h} type="button" aria-pressed={hora === h} onClick={() => setHora(h)} className="pildora">
                      {h}
                    </button>
                  ))}
                </div>
                <button type="button" disabled={!maison.stock[elegido.id]} onClick={() => setApartado(maison.apartar(elegido.id, hora))} className="boton boton-frambuesa mt-6 w-full">
                  {maison.stock[elegido.id] ? "Apartar pedido" : "Agotado por hoy"}
                </button>
              </>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}

function Disenador({ maison, diseno, alDisenar, alVerPerfil }: Pick<Props, "maison" | "diseno" | "alDisenar" | "alVerPerfil">) {
  const [pago, setPago] = useState(PAGOS[0]);
  const [confirmado, setConfirmado] = useState<Pedido | null>(null);
  const t = totales(diseno, maison.especiales);
  const fechaLibre = !!diseno.fecha && maison.ocupacion(diseno.fecha).disponible;
  const listo = fechaLibre && !!diseno.hora;
  const bizcocho = por(BIZCOCHOS, diseno.bizcocho);
  const relleno = por(RELLENOS, diseno.relleno);
  const acabado = por(ACABADOS, diseno.acabado);
  const pisos = por(TAMANOS, diseno.tamano).personas >= 35 ? 2 : 1;

  function cambiar(cambios: Partial<Diseno>) {
    setConfirmado(null);
    alDisenar({ ...diseno, ...cambios });
  }

  function confirmar() {
    if (!listo) return;
    setConfirmado(maison.encargar(diseno, CLIENTA, "5612 4480"));
    alDisenar({ ...diseno, fecha: "", hora: "", dedicatoria: "" });
  }

  return (
    <section id="disenar" className="mx-auto max-w-7xl scroll-mt-36 px-4 py-10 sm:px-6 xl:scroll-mt-24">
      <h2 className="titular text-[2.4rem] font-semibold leading-none">Diseñe su pastel</h2>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        <div className="tarjeta min-w-0 p-5 sm:p-6">
          <Opciones maison={maison} diseno={diseno} alCambiar={cambiar} />
        </div>

        <aside className="tarjeta min-w-0 p-5 sm:p-6 lg:sticky lg:top-24" aria-label="Resumen del encargo">
          {confirmado ? (
            <div role="status">
              <span className="grid size-11 place-items-center rounded-full bg-[#3F6B4A] text-white">
                <Check size={22} aria-hidden />
              </span>
              <h3 className="titular mt-3 text-[2rem] font-semibold leading-tight">Fecha reservada</h3>
              <p className="mt-2 text-[0.94rem] leading-relaxed text-[#6B554C]">
                Encargo {confirmado.folio}, entrega {cuando(confirmado.fecha, confirmado.hora)}. Anticipo de {qz(confirmado.pagado)} por {pago}. Saldo al recibir: {qz(confirmado.total - confirmado.pagado)}.
              </p>
              <button type="button" onClick={alVerPerfil} className="boton boton-cacao mt-5 w-full">
                Ver en Mi Perfil
              </button>
              <button type="button" onClick={() => setConfirmado(null)} className="boton boton-borde mt-3 w-full">
                Diseñar otro pastel
              </button>
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-[#F7F1EA] px-6 pb-4 pt-6">
                <div className="mx-auto flex max-w-[15rem] flex-col items-center" role="img" aria-label={`Corte del pastel: ${bizcocho.nombre} con ${relleno.nombre} y ${acabado.nombre}`}>
                  {diseno.acabado === "flores" && (
                    <div className="flex gap-1.5">
                      {["#A63A3A", "#C59B5F", "#E7A9A4", "#A63A3A"].map((c, i) => (
                        <span key={i} className="size-3.5 rounded-full" style={{ background: c }} />
                      ))}
                    </div>
                  )}
                  {Array.from({ length: pisos }, (_, i) => (
                    <div key={i} className={`corte-pastel ${pisos === 2 && i === 0 ? "w-3/5" : "w-full"}`} style={{ borderColor: acabado.color }}>
                      <span className="h-2.5" style={{ background: acabado.color }} />
                      <span className="h-6" style={{ background: bizcocho.color }} />
                      <span className="h-2" style={{ background: relleno.color }} />
                      <span className="h-6" style={{ background: bizcocho.color }} />
                    </div>
                  ))}
                  <span className="h-1.5 w-[118%] rounded-full bg-[#C59B5F]" />
                </div>
                <p className="titular mt-3 min-h-[1.6rem] text-center text-[1.25rem] italic">{diseno.dedicatoria}</p>
              </div>

              <dl className="mt-4 grid gap-2 text-[0.9rem]">
                {t.lineas.map((l) => (
                  <div key={l.concepto} className="flex justify-between gap-4">
                    <dt className="min-w-0 text-[#6B554C]">{l.concepto}</dt>
                    <dd className="font-semibold">{l.monto ? qz(l.monto) : "Incluido"}</dd>
                  </div>
                ))}
                {t.especial && (
                  <div className="flex justify-between gap-4 text-[#A63A3A]">
                    <dt>
                      {t.especial.nombre}, {t.especial.descuento}% menos
                    </dt>
                    <dd className="font-semibold">-{qz(t.rebaja)}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-4 border-t border-[#EADFD3] pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="text-[1.9rem] font-extrabold">{qz(t.total)}</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between rounded-xl bg-[#A63A3A]/8 px-3 py-2 text-[#A63A3A]">
                  <span className="text-[0.9rem] font-semibold">Anticipo del 50% para reservar</span>
                  <span className="text-[1.15rem] font-extrabold">{qz(t.anticipo)}</span>
                </div>
                <p className="mt-3 text-[0.84rem] text-[#6B554C]">{listo ? `Entrega ${cuando(diseno.fecha, diseno.hora)}` : "Elija fecha y hora de entrega para reservar."}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Forma de pago del anticipo">
                {PAGOS.map((p) => (
                  <button key={p} type="button" aria-pressed={pago === p} onClick={() => setPago(p)} className="pildora">
                    {p}
                  </button>
                ))}
              </div>
              <button type="button" disabled={!listo} onClick={confirmar} className="boton boton-frambuesa mt-4 w-full">
                Confirmar encargo y anticipo
              </button>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
