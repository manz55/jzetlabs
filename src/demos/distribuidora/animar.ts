import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import { animate, stagger } from "animejs";

export const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function irA(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: sinMovimiento() ? "instant" : "smooth", block: "start" });
}

export function useVista(ref: RefObject<HTMLElement | null>, vista: string) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || sinMovimiento()) return;
    const anim = animate(el, { opacity: [0, 1], duration: 360, ease: "outCubic" });
    const seguro = window.setTimeout(() => anim.complete(), 750);
    return () => {
      window.clearTimeout(seguro);
      anim.revert();
    };
  }, [ref, vista]);
}

export function useCarga(clave: string, ms: number) {
  const [lista, setLista] = useState(clave);
  const [primera, setPrimera] = useState(true);
  useEffect(() => {
    if (primera) {
      setPrimera(false);
      return;
    }
    const t = window.setTimeout(() => setLista(clave), ms);
    return () => window.clearTimeout(t);
  }, [clave, ms, primera]);
  return lista !== clave;
}

export function useEscalonado(ref: RefObject<HTMLElement | null>, clave: string, listo = true) {
  useLayoutEffect(() => {
    if (!listo || sinMovimiento()) return;
    const tarjetas = ref.current?.querySelectorAll<HTMLElement>("[data-entra]");
    if (!tarjetas?.length) return;
    const entrada = animate(tarjetas, {
      opacity: [0, 1],
      translateY: [16, 0],
      delay: stagger(45),
      duration: 400,
      ease: "outCubic",
    });
    const seguro = window.setTimeout(() => entrada.complete(), 1400);
    return () => {
      window.clearTimeout(seguro);
      entrada.revert();
    };
  }, [ref, clave, listo]);
}
