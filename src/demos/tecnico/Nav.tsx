import { useCallback, useMemo, useState, type ReactNode } from "react";
import { Nav, NOMBRE_PESTANA, NOMBRE_SUB, claveId, type Contexto, type Destino, type Pestana, type Retorno } from "./navegacion";

export function NavProvider({ inicial, children }: { inicial: Pestana; children: ReactNode }) {
  const [tab, setTab] = useState<Pestana>(inicial);
  const [subs, setSubs] = useState<Record<string, string>>({});
  const [ids, setIds] = useState<Record<string, string>>({});
  const [retorno, setRetorno] = useState<Retorno | null>(null);

  const ir = useCallback(
    (d: Destino) => {
      const subActual = subs[tab];
      const etiqueta = [NOMBRE_PESTANA[tab], subActual && NOMBRE_SUB[subActual]].filter(Boolean).join(", ");
      setRetorno({ tab, subs, ids, etiqueta });
      setTab(d.tab);
      const sub = d.sub ?? subs[d.tab];
      if (d.sub) setSubs((s) => ({ ...s, [d.tab]: d.sub! }));
      if (d.id) setIds((s) => ({ ...s, [claveId(d.tab, sub)]: d.id! }));
      window.scrollTo({ top: 0 });
    },
    [tab, subs, ids],
  );

  const volver = useCallback(() => {
    if (!retorno) return;
    setTab(retorno.tab);
    setSubs(retorno.subs);
    setIds(retorno.ids);
    setRetorno(null);
    window.scrollTo({ top: 0 });
  }, [retorno]);

  const valor = useMemo<Contexto>(
    () => ({
      tab,
      subs,
      retorno,
      ir,
      volver,
      cambiarTab: (t) => { setTab(t); setRetorno(null); },
      cambiarSub: (t, s) => { setSubs((x) => ({ ...x, [t]: s })); setRetorno(null); },
      seleccion: (clave) => ids[clave],
      elegir: (clave, id) => setIds((x) => ({ ...x, [clave]: id })),
    }),
    [tab, subs, ids, retorno, ir, volver],
  );

  return <Nav.Provider value={valor}>{children}</Nav.Provider>;
}
