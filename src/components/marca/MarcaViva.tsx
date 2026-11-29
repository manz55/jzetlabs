import { MARCA } from "@/data/site";
import { IsotipoVivo } from "./IsotipoVivo";

export function MarcaViva({ claro = false, href = "#inicio" }: { claro?: boolean; href?: string }) {
  return (
    <a href={href} className={`group inline-flex min-h-11 items-center gap-2 ${claro ? "text-white" : "text-[#09090B]"}`} aria-label={`${MARCA}, inicio`}>
      <IsotipoVivo className="h-9 w-8" />
      <span className="whitespace-nowrap text-[1.2rem] font-extrabold tracking-[-0.03em]">{MARCA}</span>
    </a>
  );
}
