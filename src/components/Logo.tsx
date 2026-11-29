import { MARCA } from "@/data/site";
import { IsotipoVivo } from "./marca/IsotipoVivo";

export function Logo({ claro = false, href = "#inicio" }: { claro?: boolean; href?: string }) {
  return (
    <a href={href} className="group inline-flex items-center gap-2 no-underline" aria-label={`${MARCA}, inicio`}>
      <IsotipoVivo className={`w-8 h-9 ${claro ? "text-white" : "text-marino oscuro:text-tinta"}`} />
      <span className={`font-[family-name:var(--font-titulo)] font-bold text-[1.2rem] tracking-[-0.02em] whitespace-nowrap ${claro ? "text-white" : "text-marino oscuro:text-tinta"}`}>{MARCA}</span>
    </a>
  );
}
