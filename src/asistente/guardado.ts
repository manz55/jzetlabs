import { useEffect, useState } from "react";

export function useGuardado<T>(clave: string, inicial: T) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const texto = localStorage.getItem(clave);
      return texto ? (JSON.parse(texto) as T) : inicial;
    } catch {
      return inicial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Si no caben en el almacenamiento del navegador, se guarda todo menos las fotos.
      localStorage.setItem(clave, JSON.stringify(valor, (campo, dato) => (campo === "foto" ? undefined : dato)));
    }
  }, [clave, valor]);

  return [valor, setValor] as const;
}
