import { useState } from "react";
import { TRASLADO, VISITA, agendarServicio } from "../codigo/agendarServicio";
import { Contador } from "../piezas";
import { BotonPaso, Cuerpo, Estado, Llamada, Opciones } from "./Resultado";

const SERVICIOS: Record<keyof typeof VISITA, string> = { fuga: "Fuga de agua", destape: "Destape", calentador: "Calentador" };
const ZONAS: Record<keyof typeof TRASLADO, string> = { zona10: "Zona 10", mixco: "Mixco", villaNueva: "Villa Nueva" };

export function TarjetaServicio() {
  const [servicio, setServicio] = useState<keyof typeof VISITA>("fuga");
  const [zona, setZona] = useState<keyof typeof TRASLADO>("mixco");
  const [paso, setPaso] = useState(0);
  const visita = agendarServicio(servicio, zona);
  const estados = [visita.estado, "Confirmada", "En camino"];

  const elegir = <Valor,>(guardar: (valor: Valor) => void) => (valor: Valor) => {
    guardar(valor);
    setPaso(0);
  };

  return (
    <>
      <Llamada funcion="agendarServicio" argumentos={`"${servicio}", "${zona}"`} />
      <Cuerpo titulo="Solicitud de visita" subtitulo="Entra desde la página, a cualquier hora" estado={<Estado paso={paso} nombres={estados} />}>
        <Opciones etiqueta="Servicio" opciones={SERVICIOS} activa={servicio} alElegir={elegir(setServicio)} />
        <Opciones etiqueta="Zona" opciones={ZONAS} activa={zona} alElegir={elegir(setZona)} />
        <p className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-3">
          <span className="text-[0.84rem] font-bold text-slate-600">Visita y traslado</span>
          <span className="text-[1.6rem] font-extrabold tracking-[-0.03em] text-[#09090B]">
            <Contador valor={visita.total} moneda />
          </span>
        </p>
        <BotonPaso paso={paso} acciones={["Confirmar visita", "Enviar técnico", "Recibir otra solicitud"]} alAvanzar={() => setPaso((paso + 1) % estados.length)} />
      </Cuerpo>
    </>
  );
}
