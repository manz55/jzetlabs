import { useEffect, useRef, useState } from "react";
import { Clock, MapPin, Navigation, Phone, RotateCcw } from "lucide-react";
import { SEDES_ATENCION } from "./datos";

type Sede = (typeof SEDES_ATENCION)[number];

const mapaEmbebido = (lugar: string) => `https://maps.google.com/maps?q=${encodeURIComponent(lugar)}&z=15&hl=es&output=embed`;
const rutaEnMapa = (lugar: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lugar)}`;

export default function SalasDeAtencion() {
  return (
    <ul className="mt-4 grid gap-5 md:grid-cols-3">
      {SEDES_ATENCION.map((sede) => (
        <li key={sede.nombre} className="min-w-0">
          <TarjetaGiratoria sede={sede} />
        </li>
      ))}
    </ul>
  );
}

function TarjetaGiratoria({ sede }: { sede: Sede }) {
  const [girada, setGirada] = useState(false);
  const [conMapa, setConMapa] = useState(false);
  const botonFrente = useRef<HTMLButtonElement>(null);
  const botonReverso = useRef<HTMLButtonElement>(null);
  const yaSeGiro = useRef(false);

  useEffect(() => {
    if (!yaSeGiro.current) return;
    (girada ? botonReverso : botonFrente).current?.focus({ preventScroll: true });
  }, [girada]);

  function girar(alReverso: boolean) {
    yaSeGiro.current = true;
    if (alReverso) setConMapa(true);
    setGirada(alReverso);
  }

  return (
    <div className="c-giro" data-girada={girada}>
      <div className="c-giro-interior">
        <div className="c-cara c-tarjeta cursor-pointer border-t-4 !border-t-[var(--dorado)] p-5" inert={girada} onClick={() => girar(true)}>
          <p className="c-serif text-[1.3rem] leading-tight">{sede.nombre}</p>
          <p className="c-suave mt-4 flex items-start gap-2 text-[0.84rem]">
            <MapPin size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" /> {sede.direccion}
          </p>
          <p className="c-suave mt-2 flex items-start gap-2 text-[0.84rem]">
            <Clock size={15} className="mt-0.5 shrink-0 text-[var(--turquesa)]" /> {sede.horario}
          </p>
          <p className="mt-4 border-t border-[var(--linea)] pt-4 text-[0.88rem] font-semibold">{sede.servicios}</p>
          <button ref={botonFrente} type="button" className="c-btn c-btn-carbon mt-auto">
            <MapPin size={15} /> Ver ubicación en mapa
          </button>
        </div>

        <div className="c-cara c-cara-reverso c-tarjeta overflow-hidden" inert={!girada}>
          <div className="relative min-h-44 flex-1 bg-[var(--crema)]">
            {conMapa && (
              <iframe
                title={`Mapa de ${sede.nombre}`}
                src={mapaEmbebido(sede.mapa)}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
          <div className="grid gap-2 p-4">
            <p className="text-[0.88rem] font-bold">{sede.nombre}</p>
            <p className="flex items-center gap-2 text-[0.82rem] font-semibold">
              <Phone size={14} className="shrink-0 text-[var(--turquesa)]" /> Recepción {sede.telefono}
            </p>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <a className="c-btn c-btn-turquesa" href={rutaEnMapa(sede.mapa)} target="_blank" rel="noreferrer">
                <Navigation size={15} /> Abrir ruta en Google Maps
              </a>
              <button ref={botonReverso} type="button" className="c-btn c-btn-borde" onClick={() => girar(false)}>
                <RotateCcw size={15} /> Volver
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
