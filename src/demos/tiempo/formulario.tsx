import { type ReactNode } from "react";

export function Campo({
  etiqueta,
  error,
  className = "",
  children,
}: {
  etiqueta: string;
  error?: string | null;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`c-etiqueta content-start ${className}`}>
      {etiqueta}
      {children}
      {error && <span className="font-bold text-[#991b1b]">{error}</span>}
    </label>
  );
}
