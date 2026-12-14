import { useState } from "react";
import { Camera, Clock, MapPin } from "lucide-react";
import { Modal } from "@/components/Modal";
import { Pildoras, Sello } from "./Comunes";
import { PUNTOS, buscarPunto, coordenadas, hora, momentoDe } from "./datos";
import type { Colaborador, Controles } from "./estado";

const FILTROS = ["Todos", "En sitio", "En ruta"] as const;
type Filtro = (typeof FILTROS)[number];

const posicion = (c: Colaborador, indice: number, total: number) => {
  const p = buscarPunto(c.puntoId);
  const angulo = (indice / Math.max(total, 3)) * Math.PI * 2 + 0.6;
  const radio = c.entrada !== undefined ? 5 : 13;
  return { left: `${p.x + Math.cos(angulo) * radio}%`, top: `${p.y + Math.sin(angulo) * radio * 1.45}%` };
};

function Mapa({ b }: { b: Controles }) {
  return (
    <div className="co-mapa" role="img" aria-label="Mapa esquemático de puntos de trabajo en Ciudad de Guatemala">
      {PUNTOS.map((p) => {
        const dentro = b.colaboradores.filter((c) => c.puntoId === p.id && c.entrada !== undefined).length;
        return (
          <div key={p.id}>
            <span className="co-geocerca" style={{ left: `${p.x}%`, top: `${p.y}%` }} />
            <span className={`co-etiqueta-punto ${p.etiquetaALaIzquierda ? "co-etiqueta-izquierda" : ""}`} style={p.etiquetaALaIzquierda ? { left: `${p.x - 10}%`, top: `${p.y}%` } : { left: `${p.x}%`, top: `${p.y + 13.5}%` }}>{p.nombre}, {dentro} en sitio</span>
          </div>
        );
      })}
      {PUNTOS.flatMap((p) => {
        const grupo = b.colaboradores.filter((c) => c.puntoId === p.id);
        return grupo.map((c, i) => <span key={c.id} title={c.nombre} className={`co-pin ${c.entrada !== undefined ? "" : "co-pin-ambar"}`} style={posicion(c, i, grupo.length)} />);
      })}
    </div>
  );
}

export default function Marcajes({ b }: { b: Controles }) {
  const [filtro, setFiltro] = useState<Filtro>("Todos");
  const [verId, setVerId] = useState<string | null>(null);
  const lista = b.colaboradores.filter((c) => (filtro === "Todos" ? true : filtro === "En sitio" ? c.entrada !== undefined : c.entrada === undefined));
  const ultima = (id: string) => b.evidencias.filter((e) => e.colaboradorId === id).sort((x, y) => y.ts - x.ts)[0];
  const abierta = verId ? ultima(verId) : undefined;
  const dueno = b.colaboradores.find((c) => c.id === verId);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <section className="co-tarjeta grid min-w-0 content-start gap-4 p-5 xl:col-span-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="co-h2">Radar de puntos, Ciudad de Guatemala</h2>
          <div className="flex gap-3 text-xs font-semibold">
            <span className="flex items-center gap-1.5"><i className="co-pin !static !translate-x-0 !translate-y-0" />En sitio</span>
            <span className="flex items-center gap-1.5"><i className="co-pin co-pin-ambar !static !translate-x-0 !translate-y-0" />En ruta</span>
          </div>
        </div>
        <Mapa b={b} />
        <p className="text-xs">El círculo punteado marca la geocerca de cada punto. Un pin verde solo aparece dentro cuando el GPS del celular lo valida.</p>
      </section>

      <section className="co-tarjeta min-w-0 xl:col-span-5">
        <div className="co-tarjeta-titulo">
          <h2 className="co-h2">Marcajes en vivo</h2>
          <Pildoras nombre="Filtrar marcajes" opciones={FILTROS} actual={filtro} alElegir={setFiltro} />
        </div>
        <ul className="max-h-[36rem] overflow-y-auto">
          {lista.map((c) => {
            const enSitio = c.entrada !== undefined;
            const e = ultima(c.id);
            return (
              <li key={c.id} className="co-fila">
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--tinta)]">{c.nombre}</p>
                  <p className="flex flex-wrap items-center gap-x-3 text-xs">
                    <span className="flex items-center gap-1"><MapPin size={13} strokeWidth={1.5} aria-hidden />{buscarPunto(c.puntoId).nombre}</span>
                    <span className="flex items-center gap-1"><Clock size={13} strokeWidth={1.5} aria-hidden />{enSitio ? `Entrada ${hora(c.entrada!)}` : "Sin marcar"}</span>
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Sello tono={enSitio ? "verde" : "ambar"}>{enSitio ? "En sitio (GPS verificado)" : "En ruta / Fuera de geocerca"}</Sello>
                    {c.tarde && <Sello tono="rojo">Tarde</Sello>}
                  </div>
                </div>
                <button type="button" disabled={!e} onClick={() => setVerId(c.id)} className="co-boton co-boton-linea co-boton-chico">
                  <Camera size={15} strokeWidth={1.5} aria-hidden /> Evidencia
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <Modal abierto={!!abierta} alCerrar={() => setVerId(null)} titulo="Última evidencia" ancho="sm:w-[min(30rem,92vw)]">
        {abierta && dueno && (
          <div className="grid gap-3 p-5 text-[0.95rem]">
            <img src={abierta.foto} alt={abierta.tipo} className="aspect-[4/3] w-full rounded-xl object-cover" />
            <div>
              <h3 className="text-lg font-bold text-[var(--color-tinta)]">{dueno.nombre}</h3>
              <p className="text-sm">{abierta.tipo}, {buscarPunto(abierta.puntoId).nombre}</p>
            </div>
            <p>{abierta.nota || "Sin nota."}</p>
            <p className="text-sm">Sello de hora: <b>{momentoDe(abierta.ts)}</b></p>
            <p className="text-sm">Ubicación: <b>{coordenadas(buscarPunto(abierta.puntoId).lat, buscarPunto(abierta.puntoId).lon)}</b></p>
          </div>
        )}
      </Modal>
    </div>
  );
}
