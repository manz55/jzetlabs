import { Modal } from "@/components/Modal";
import { HORA_ENTRADA, HORA_SALIDA } from "./datos";
import { contratoCorto, rangoFechas, resortDe, type Club } from "./club";
import { CabezaModal, DORADO_COLOR, LogoCoralis } from "./piezas";

const LADO_QR = 25;
const LADO_ESQUINA = 7;

function celdaDeEsquina(fila: number, columna: number) {
  const anillo = Math.max(Math.abs(fila - 3), Math.abs(columna - 3));
  return anillo === 3 || anillo <= 1;
}

function celdasQR(codigo: string) {
  let semilla = [...codigo].reduce((acumulado, letra) => (acumulado * 31 + letra.charCodeAt(0)) % 2147483647, 7);
  return Array.from({ length: LADO_QR * LADO_QR }, (_, i) => {
    const fila = Math.floor(i / LADO_QR);
    const columna = i % LADO_QR;
    semilla = (semilla * 48271) % 2147483647;
    const filaLocal = fila >= LADO_QR - LADO_ESQUINA ? fila - (LADO_QR - LADO_ESQUINA) : fila;
    const columnaLocal = columna >= LADO_QR - LADO_ESQUINA ? columna - (LADO_QR - LADO_ESQUINA) : columna;
    const enBorde = (n: number) => n < LADO_ESQUINA + 1 || n >= LADO_QR - LADO_ESQUINA - 1;
    const enZonaEsquina = enBorde(fila) && enBorde(columna) && !(fila >= LADO_QR - 8 && columna >= LADO_QR - 8);
    if (!enZonaEsquina) return semilla % 100 < 48;
    return filaLocal >= 0 && filaLocal < LADO_ESQUINA && columnaLocal >= 0 && columnaLocal < LADO_ESQUINA && celdaDeEsquina(filaLocal, columnaLocal);
  });
}

export default function PaseDigital({ club, estadiaId, alCerrar }: { club: Club; estadiaId: string; alCerrar: () => void }) {
  const estadia = club.estadias.find((e) => e.id === estadiaId)!;
  const socio = club.socios.find((s) => s.id === estadia.socioId)!;
  const resort = resortDe(estadia.resortId);
  const autorizado = estadia.invitado?.nombre ?? socio.titular;
  const datos = [
    ["Titular autorizado", autorizado],
    ["Calidad", estadia.invitado ? `Invitado de ${socio.familia}` : `Socio ${socio.nivel}`],
    ["Fechas", rangoFechas(estadia.entrada, estadia.salida)],
    ["Horario", `Check-in ${HORA_ENTRADA} · Check-out ${estadia.horaSalida ?? HORA_SALIDA}`],
  ];

  return (
    <Modal abierto alCerrar={alCerrar} titulo="Pase digital de acceso" ancho="sm:w-[min(28rem,92vw)]">
      <div className="grid gap-4 p-5 pt-6">
        <CabezaModal titulo="Pase digital de acceso" detalle="Preséntelo en recepción junto con su documento de identificación." />
        <div className="overflow-hidden rounded-2xl bg-[var(--carbon)] text-white">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <LogoCoralis size="sm" />
            <span className="c-insignia whitespace-nowrap" style={{ background: DORADO_COLOR }}>
              VIP · {contratoCorto(socio)}
            </span>
          </div>
          <div className="px-5 py-4">
            <p className="c-serif text-[1.45rem] leading-tight">{estadia.villa}</p>
            <p className="text-[0.8rem] text-white/65">{resort.nombre}</p>
            <div
              role="img"
              aria-label={`Código QR de la reserva ${estadia.id}`}
              className="c-qr mx-auto mt-4 w-44"
            >
              {celdasQR(estadia.id).map((lleno, i) => (
                <span key={i} className={lleno ? "c-qr-lleno" : undefined} />
              ))}
            </div>
            <p className="mt-2 text-center text-[1.05rem] font-bold tracking-[0.18em]">{estadia.id}</p>
            <dl className="mt-4 grid gap-2.5 border-t border-white/10 pt-4 text-[0.82rem]">
              {datos.map(([etiqueta, valor]) => (
                <div key={etiqueta} className="flex justify-between gap-4">
                  <dt className="shrink-0 text-white/55">{etiqueta}</dt>
                  <dd className="text-right font-semibold">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="rounded-2xl bg-[var(--crema)] p-4 text-[0.82rem]">
          <p className="font-bold">Instrucciones de llegada</p>
          <p className="c-suave mt-1">{resort.llegada}</p>
          {estadia.traslado && <p className="mt-2 font-semibold">Traslado confirmado: {estadia.traslado}</p>}
        </div>
      </div>
    </Modal>
  );
}
