import { useState } from "react";
import { House, Ticket } from "lucide-react";
import { Modal } from "@/components/Modal";
import { BENEFICIOS, type Beneficio, type Cupon } from "./datos";
import { beneficioDe, fechaCorta, nuevoCupon, numero, puntosDe, sumarDias, titularDe } from "./club";
import { CabezaModal, CodigoQR } from "./piezas";
import { ICONO_ALIADO } from "./iconos";
import type { PropsPortal } from "./VistaPortal";

const DIAS_DE_VIGENCIA_DEL_CUPON = 90;

const costo = (beneficio: Beneficio) => (beneficio.puntos === 0 ? "Con su carné" : `${numero(beneficio.puntos)} pts`);

export default function PortalCanje({ club, socio, despachar }: PropsPortal) {
  const [porCanjear, setPorCanjear] = useState<Beneficio | null>(null);
  const [cuponAbierto, setCuponAbierto] = useState<Cupon | null>(null);
  const { disponibles } = puntosDe(club, socio);
  const cupones = club.cupones.filter((c) => c.socioId === socio.id).reverse();

  function canjear(beneficio: Beneficio) {
    const cupon = nuevoCupon(club, socio.id, beneficio.id);
    despachar({ tipo: "canjear", cupon });
    setPorCanjear(null);
    setCuponAbierto(cupon);
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
      <section className="min-w-0 xl:col-span-8">
        <h2 className="c-serif text-[1.35rem]">Beneficios para canjear</h2>
        <p className="c-suave text-[0.82rem]">Con puntos o presentando su carné. Usted tiene {numero(disponibles)} pts.</p>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {BENEFICIOS.map((b) => {
            const Icono = b.categoria === "En su resort" ? House : ICONO_ALIADO[b.categoria];
            const falta = b.puntos - disponibles;
            const restringido = socio.restringido && b.puntos > 0;
            return (
              <li key={b.id} className="c-tarjeta flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#ccfbf1] text-[#115e59]">
                    <Icono size={20} />
                  </span>
                  <span className="c-insignia c-ambar whitespace-nowrap !text-[0.78rem]">{costo(b)}</span>
                </div>
                <div>
                  <h3 className="text-[1.02rem] font-bold leading-snug">{b.titulo}</h3>
                  <p className="c-suave text-[0.76rem] font-semibold">{b.aliado}</p>
                  <p className="mt-2 text-[0.84rem]">{b.detalle}</p>
                </div>
                <button
                  type="button"
                  className="c-btn c-btn-turquesa mt-auto"
                  disabled={falta > 0 || restringido}
                  onClick={() => setPorCanjear(b)}
                >
                  {restringido ? "Canje restringido" : falta > 0 ? `Le faltan ${numero(falta)} pts` : "Canjear beneficio"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="c-tarjeta min-w-0 p-5 sm:p-6 xl:sticky xl:top-20 xl:col-span-4">
        <h2 className="flex items-center gap-2 text-[1rem] font-bold">
          <Ticket size={18} className="text-[var(--dorado)]" /> Mis cupones digitales
        </h2>
        {cupones.length === 0 ? (
          <p className="c-suave mt-3 text-[0.84rem]">Cuando canjee un beneficio, su cupón aparece aquí.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[var(--linea)]">
            {cupones.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-[0.84rem] font-bold">{beneficioDe(c.beneficioId).titulo}</p>
                  <p className="c-suave text-[0.74rem]">{c.id}</p>
                </div>
                <button type="button" className="c-btn c-btn-borde" onClick={() => setCuponAbierto(c)}>
                  Ver cupón
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {porCanjear && (
        <Modal abierto alCerrar={() => setPorCanjear(null)} titulo="Confirmar canje" ancho="sm:w-[min(27rem,92vw)]">
          <div className="grid gap-4 p-5 pt-6">
            <CabezaModal titulo="Confirmar canje" detalle={porCanjear.titulo} />
            <p className="rounded-xl bg-[var(--crema)] p-4 text-[0.9rem]">
              {porCanjear.puntos === 0 ? (
                "Este beneficio no descuenta puntos. Se genera un cupón ligado a su carné."
              ) : (
                <>
                  Se descontarán <b>{numero(porCanjear.puntos)} pts</b>. Le quedarán{" "}
                  <b>{numero(disponibles - porCanjear.puntos)} pts</b>.
                </>
              )}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="c-btn c-btn-borde" onClick={() => setPorCanjear(null)}>
                Cancelar
              </button>
              <button type="button" className="c-btn c-btn-turquesa" onClick={() => canjear(porCanjear)}>
                Confirmar canje
              </button>
            </div>
          </div>
        </Modal>
      )}

      {cuponAbierto && (
        <ModalCupon cupon={cuponAbierto} titular={titularDe(socio).nombre} contrato={socio.contrato} alCerrar={() => setCuponAbierto(null)} />
      )}
    </div>
  );
}

function ModalCupon({
  cupon,
  titular,
  contrato,
  alCerrar,
}: {
  cupon: Cupon;
  titular: string;
  contrato: string;
  alCerrar: () => void;
}) {
  const beneficio = beneficioDe(cupon.beneficioId);
  return (
    <Modal abierto alCerrar={alCerrar} titulo="Cupón digital" ancho="sm:w-[min(26rem,92vw)]">
      <div className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="Cupón digital" detalle="Muéstrelo junto con su carné antes de pagar." />
        <div className="rounded-2xl border-2 border-dashed border-[var(--dorado)] p-5 text-center">
          <p className="c-serif text-[1.3rem] leading-tight">{beneficio.titulo}</p>
          <p className="c-suave mt-1 text-[0.8rem] font-semibold">{beneficio.aliado}</p>
          <CodigoQR codigo={cupon.id} etiqueta={`Código QR del cupón ${cupon.id}`} className="mx-auto mt-4 w-40" />
          <p className="mt-2 text-[1.1rem] font-extrabold tracking-[0.18em]">{cupon.id}</p>
          <p className="mt-3 border-t border-[var(--linea)] pt-3 text-[0.8rem] font-semibold">
            {titular} · #{contrato}
          </p>
          <p className="c-suave text-[0.76rem]">
            Válido hasta el {fechaCorta(sumarDias(cupon.fecha, DIAS_DE_VIGENCIA_DEL_CUPON))}
          </p>
        </div>
      </div>
    </Modal>
  );
}
