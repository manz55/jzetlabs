import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type PuntoMapa = { id: string; lat: number; lon: number; etiqueta: string; titulo: string; tono: "verde" | "cobalto" | "ambar" | "rojo" | "carbon" };

type Props = { puntos: PuntoMapa[]; seleccionado?: string; alElegir: (id: string) => void };

export default function Mapa({ puntos, seleccionado, alElegir }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const capa = useRef<L.LayerGroup | null>(null);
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
      const icono = L.divIcon({ className: "cl-pin-caja", html: `<span class="cl-pin cl-pin-${p.tono}${p.id === seleccionado ? " cl-pin-activo" : ""}">${p.etiqueta}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] });
      L.marker([p.lat, p.lon], { icon: icono, title: p.titulo, keyboard: false }).on("click", () => alElegir(p.id)).addTo(g);
    });
  }, [puntos, seleccionado, alElegir]);

  useEffect(() => {
    const p = ultimos.current.find((x) => x.id === seleccionado);
    if (p && mapa.current) mapa.current.panTo([p.lat, p.lon], { animate: false });
  }, [seleccionado]);

  return <div ref={caja} className="cl-mapa" role="application" aria-label="Mapa en vivo de Ciudad de Guatemala y Mixco" />;
}
