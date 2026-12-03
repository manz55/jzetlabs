import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { cuentaDe, dolares, entradaTexto, quetzalesExactos, salidaTexto, textoHuespedes } from "./cuentas";
import { EXTRAS, NOMBRE_ESTADO_RESERVA, tipoDeCuarto } from "./datos";
import type { Controles } from "./estado";
import Concierge from "./Concierge";
import PreCheckin from "./PreCheckin";

type Props = { controles: Controles; alReservar: () => void; alVerRecepcion: () => void };

export default function Estadia({ controles, alReservar, alVerRecepcion }: Props) {
  const { hotel, verReserva } = controles;
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const reserva = hotel.reservas.find((r) => r.codigo === hotel.miReserva) ?? hotel.reservas[0];
  const tipo = tipoDeCuarto(reserva.cuarto);
  const c = cuentaDe(reserva);
  const cerrada = reserva.estado === "finalizada" || reserva.estado === "cancelada";

  const buscar = (e: FormEvent) => {
    e.preventDefault();
    const cifras = codigo.replace(/\D/g, "");
    const hallada = hotel.reservas.find((r) => r.codigo === `CA-${cifras}`);
    if (!hallada) {
      setError("No encontramos ese código. Revise los cuatro números de su reserva.");
      return;
    }
    verReserva(hallada.codigo);
    setCodigo("");
    setError("");
  };

  return (
    <main className="ca-ancho py-8 sm:py-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="ca-h1-panel">Mi Estadía</h1>
          <p className="ca-suave mt-2">Hola, {reserva.nombre}. Aquí está todo lo de su visita.</p>
        </div>
        <form onSubmit={buscar} className="flex flex-wrap items-end gap-3">
          <label className="ca-campo min-w-0 flex-1 sm:w-56 sm:flex-none">
            Abrir otra reserva
            <input value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="CA-0000" autoCapitalize="characters" />
          </label>
          <button type="submit" className="ca-boton ca-boton-linea ca-boton-grande">
            <Search size={17} aria-hidden /> Buscar
          </button>
          {error && (
            <p role="alert" className="ca-alerta w-full text-[0.88rem]">
              {error}
            </p>
          )}
        </form>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="grid min-w-0 content-start gap-6 xl:col-span-5">
          <section className="ca-ficha" aria-label="Reserva activa">
            <img src={tipo.foto} alt={tipo.alt} width={900} height={400} className="h-48 w-full object-cover" />
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="ca-codigo ca-codigo-chico tabular-nums">{reserva.codigo}</p>
                <span className="ca-estado" data-estado={reserva.estado}>
                  {NOMBRE_ESTADO_RESERVA[reserva.estado]}
                </span>
              </div>
              <h2 className="ca-h2-chico mt-3 tabular-nums">
                {tipo.nombre}, número {reserva.cuarto}
              </h2>
              <dl className="ca-resumen mt-4 tabular-nums">
                <div>
                  <dt>Entrada</dt>
                  <dd>{entradaTexto(reserva.entrada)}</dd>
                </div>
                <div>
                  <dt>Salida</dt>
                  <dd>{salidaTexto(reserva.salida)}</dd>
                </div>
                <div>
                  <dt>Huéspedes</dt>
                  <dd>{textoHuespedes(reserva.huespedes)}</dd>
                </div>
                <div>
                  <dt>Extras</dt>
                  <dd>{reserva.extras.length ? EXTRAS.filter((x) => reserva.extras.includes(x.id)).map((x) => x.nombre).join(", ") : "Ninguno"}</dd>
                </div>
                <div>
                  <dt>Forma de pago</dt>
                  <dd>{reserva.pago}</dd>
                </div>
                <div className="ca-total">
                  <dt>{reserva.cobrada ? "Total pagado" : "Total por pagar"}</dt>
                  <dd>
                    {quetzalesExactos(c.total)}
                    <span className="ca-suave block text-[0.85rem] font-medium">{dolares(c.total)}</span>
                  </dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" className="ca-boton ca-boton-linea" onClick={alReservar}>
                  Hacer otra reserva
                </button>
                <button type="button" className="ca-boton ca-boton-linea" onClick={alVerRecepcion}>
                  Ver cómo la recibe recepción
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="grid min-w-0 content-start gap-6 xl:col-span-7">
          {cerrada ? (
            <section className="ca-ficha p-6">
              <h2 className="ca-h2-chico">{reserva.estado === "cancelada" ? "Esta reserva se canceló" : "Gracias por su visita"}</h2>
              <p className="ca-suave mt-2">Puede abrir otra reserva con su código o hacer una nueva desde la portada.</p>
            </section>
          ) : (
            <>
              <Concierge key={`pedidos-${reserva.codigo}`} controles={controles} reserva={reserva} />
              <PreCheckin key={`pre-${reserva.codigo}`} controles={controles} reserva={reserva} />
            </>
          )}
        </div>
      </div>
    </main>
  );
}
