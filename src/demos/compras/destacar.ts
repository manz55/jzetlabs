export function destacar(clave: string) {
  setTimeout(() => {
    const destino = document.querySelector<HTMLElement>(`[data-foco="${clave}"]`);
    if (!destino) return;
    destino.classList.remove("cb-destello");
    void destino.offsetWidth;
    destino.classList.add("cb-destello");
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const esFila = destino.matches("tr, li");
    destino.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: esFila ? "center" : "start" });
    setTimeout(() => destino.classList.remove("cb-destello"), 2600);
  }, 80);
}
