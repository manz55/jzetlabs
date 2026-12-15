import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type PuntoMapa = { id: string; lat: number; lon: number; etiqueta: string; titulo: string; nombre?: string; estado?: string; tono: "verde" | "cobalto" | "ambar" | "rojo" | "carbon" };

type Props = { puntos: PuntoMapa[]; seleccionado?: string; alElegir: (id: string) => void };

export default function Mapa({ puntos, seleccionado, alElegir }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const capa = useRef<L.LayerGroup | null>(null);
  const inicial = useRef(true);
  const ultimos = useRef(puntos);
  ultimos.current = puntos;

  useEffect(() => {
    if (!caja.current || mapa.current) return;
    const m = L.map(caja.current, { zoomControl: true, scrollWheelZoom: false }).setView([14.6, -90.545], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap" }).addTo(m);
    capa.current = L.layerGroup().addTo(m);
    mapa.current = m;
    return () => {
      m.remove();
      mapa.current = null;
    };
  }, []);

  useEffect(() => {
    const g = capa.current;
    if (!g) return;
    g.clearLayers();
    puntos.forEach((p) => {
      const activo = p.id === seleccionado;
      const rotulo = p.nombre ? `<span class="cl-pin-nombre${activo ? " cl-pin-nombre-activo" : ""}">${p.nombre}${activo && p.estado ? `<small>${p.estado}</small>` : ""}</span>` : "";
      const icono = L.divIcon({ className: "cl-pin-caja", html: `${rotulo}<span class="cl-pin cl-pin-${p.tono}${activo ? " cl-pin-activo" : ""}">${p.etiqueta}</span>`, iconSize: [42, 42], iconAnchor: [21, 21] });
      L.marker([p.lat, p.lon], { icon: icono, title: p.titulo, keyboard: false, zIndexOffset: activo ? 1000 : 0 }).on("click", () => alElegir(p.id)).addTo(g);
    });
  }, [puntos, seleccionado, alElegir]);

  useEffect(() => {
    const p = ultimos.current.find((x) => x.id === seleccionado);
    if (!p || !mapa.current) return;
    if (inicial.current) {
      inicial.current = false;
      return;
    }
    mapa.current.flyTo([p.lat, p.lon], Math.max(mapa.current.getZoom(), 14), { duration: 0.8 });
  }, [seleccionado]);

  return <div ref={caja} className="cl-mapa" role="application" aria-label="Mapa en vivo de Ciudad de Guatemala y Mixco" />;
}
