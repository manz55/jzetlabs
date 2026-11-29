import { COLITA, OREJAS } from "./trazos";

export function LogoGato({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 40" className={`logo-gato ${className}`} aria-hidden>
      <path className="colita stroke-mano" d={COLITA} fill="none" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d={OREJAS} className="fill-mano stroke-mano" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M10.5 10.2 L25.5 10.2" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
      <path d="M21 10.2 L21 26.5 C21 33.6 16 36.8 11 35 C7.6 33.7 6.4 30.6 7.8 28.2" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinejoin="round" />
    </svg>
  );
}
