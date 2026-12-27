import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

export function Codigo({ valor }: { valor: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (ref.current) JsBarcode(ref.current, valor, { format: "CODE128", height: 46, width: 1.6, fontSize: 14, margin: 4 });
  }, [valor]);
  return <svg ref={ref} role="img" aria-label={`Código de barras ${valor}`} className="mx-auto h-auto max-w-full" />;
}
